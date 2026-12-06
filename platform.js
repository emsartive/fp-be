/* ===================== Cloudflare : plateforme ===================== */
/*
 * Ajouté à la fin du code métier (src/*.gs) par tools/build-cloudflare.js.
 * Le registre vit dans UN Durable Object Cloudflare doté d'une base SQLite :
 *  - une seule instance traite les requêtes l'une après l'autre : pas de concurrence ;
 *  - les tables sont gardées en mémoire tant que l'objet est actif (lectures instantanées)
 *    et écrites dans SQLite à chaque modification ;
 *  - une écriture se fait dans une transaction : en cas d'erreur, rien n'est enregistré.
 */

/** Tables du registre dans SQLite : une ligne = un objet JSON (même modèle que le tableur). */
function SqlStore_(db) {
  this.db = db;
  this.mem = {};
  this.version = 0;
  var self = this;
  Object.keys(SCHEMA).forEach(function (t) {
    self.db.exec('CREATE TABLE IF NOT EXISTS "t_' + t + '" (rid INTEGER PRIMARY KEY AUTOINCREMENT, data TEXT NOT NULL)');
  });
}
SqlStore_.prototype._load = function (table) {
  if (!SCHEMA[table]) fail_('INTERNAL', 'Table inconnue : ' + table);
  if (!this.mem[table]) {
    this.mem[table] = this.db.exec('SELECT rid, data FROM "t_' + table + '" ORDER BY rid').toArray().map(function (r) {
      return { rid: r.rid, row: JSON.parse(r.data) };
    });
  }
  return this.mem[table];
};
SqlStore_.prototype.readAll = function (table) {
  return this._load(table).map(function (e) { var o = {}; for (var k in e.row) o[k] = e.row[k]; return o; });
};
SqlStore_.prototype._insert = function (table, row) {
  this.db.exec('INSERT INTO "t_' + table + '" (data) VALUES (?)', JSON.stringify(row));
  return this.db.exec('SELECT last_insert_rowid() AS id').toArray()[0].id;
};
SqlStore_.prototype.append = function (table, rows) {
  var list = this._load(table);
  for (var i = 0; i < rows.length; i++) {
    var row = normalizeRow_(table, rows[i]);
    list.push({ rid: this._insert(table, row), row: row });
  }
  this.version++;
};
SqlStore_.prototype.updateWhere = function (table, keyField, key, patch) {
  var list = this._load(table);
  var n = 0;
  for (var i = 0; i < list.length; i++) {
    if (list[i].row[keyField] !== key) continue;
    var merged = {};
    for (var k in list[i].row) merged[k] = list[i].row[k];
    for (var p in patch) merged[p] = patch[p];
    var row = normalizeRow_(table, merged);
    this.db.exec('UPDATE "t_' + table + '" SET data = ? WHERE rid = ?', JSON.stringify(row), list[i].rid);
    list[i].row = row;
    n++;
  }
  if (n) this.version++;
  return n;
};
SqlStore_.prototype.deleteWhere = function (table, keyField, key) {
  var self = this;
  var list = this._load(table);
  this.mem[table] = list.filter(function (e) {
    if (e.row[keyField] !== key) return true;
    self.db.exec('DELETE FROM "t_' + table + '" WHERE rid = ?', e.rid);
    return false;
  });
  this.version++;
};
SqlStore_.prototype.writeAll = function (table, rows) {
  this._load(table);
  this.db.exec('DELETE FROM "t_' + table + '"');
  var self = this;
  this.mem[table] = rows.map(function (r) {
    var row = normalizeRow_(table, r);
    return { rid: self._insert(table, row), row: row };
  });
  this.version++;
};
SqlStore_.prototype.rowCount = function (table) { return this._load(table).length; };
SqlStore_.prototype.refresh = function () {};
SqlStore_.prototype.flush = function () {};
/** Après une transaction annulée : la mémoire est relue depuis SQLite. */
SqlStore_.prototype.reset = function () { this.mem = {}; this.version++; };

/**
 * Contexte d'exécution Cloudflare. io = { exec(sql, ...params) -> { toArray() }, transactionSync(fn), env }.
 * Le cache (sessions, verrouillage des PIN) est gardé en mémoire et dans SQLite, HORS des
 * transactions : un échec de connexion reste compté même si la requête échoue.
 */
function createCfContext_(io) {
  var db = { exec: io.exec };
  db.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, exp INTEGER NOT NULL)');
  db.exec('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)');
  var store = new SqlStore_(db);
  var mem = {};
  var pending = [];
  var inTx = 0;
  function flushKv() {
    var list = pending;
    pending = [];
    list.forEach(function (op) {
      if (op.put) db.exec('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)', op.k, op.v, op.exp);
      else db.exec('DELETE FROM kv WHERE k = ?', op.k);
    });
  }
  function kvOp(op) { pending.push(op); if (!inTx) flushKv(); }
  function metaGet(k) { var r = db.exec('SELECT v FROM meta WHERE k = ?', k).toArray(); return r.length ? r[0].v : null; }
  var pepper = metaGet('PIN_PEPPER');
  if (!pepper) {
    pepper = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(32)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    db.exec('INSERT OR REPLACE INTO meta (k, v) VALUES (?, ?)', 'PIN_PEPPER', pepper);
  }
  // Purge des entrées expirées (sessions anciennes) au démarrage de l'objet.
  db.exec('DELETE FROM kv WHERE exp <= ?', Date.now());
  var ctx = {
    env: 'cloudflare',
    store: store,
    lock: {
      withLock: function (fn) {
        inTx++;
        try {
          return io.transactionSync(fn);
        } catch (e) {
          store.reset();
          throw e;
        } finally {
          inTx--;
          if (!inTx) flushKv();
        }
      }
    },
    cache: {
      get: function (k) {
        var e = mem[k];
        if (e === undefined) {
          var r = db.exec('SELECT v, exp FROM kv WHERE k = ?', k).toArray();
          e = mem[k] = r.length ? { v: r[0].v, exp: r[0].exp } : null;
        }
        if (!e) return null;
        if (e.exp <= Date.now()) { mem[k] = null; kvOp({ k: k }); return null; }
        return JSON.parse(e.v);
      },
      put: function (k, v, ttlSec) {
        var e = { v: JSON.stringify(v), exp: Date.now() + Math.max(1, Math.min(21600, ttlSec)) * 1000 };
        mem[k] = e;
        kvOp({ put: true, k: k, v: e.v, exp: e.exp });
      },
      remove: function (k) { mem[k] = null; kvOp({ k: k }); }
    },
    hash: sha256Hex_,
    pepper: pepper,
    now: function () { return new Date(); },
    uuid: function () { return crypto.randomUUID(); },
    backup: null,
    cfEnv: io.env || {}
  };
  return ctx;
}

/** Vérifie le code d'installation (variable secrète SETUP_KEY du Worker). */
function cfCheckSetupKey_(ctx, key) {
  var expected = ctx.cfEnv.SETUP_KEY;
  if (!expected) fail_('NOT_INITIALIZED', "Le code d'installation n'est pas défini : ajoutez la variable secrète SETUP_KEY au Worker (voir LISEZMOI).");
  if (!safeEqual_(String(key || ''), String(expected))) fail_('AUTH_FAILED', "Code d'installation incorrect.");
}

function cfRegistryEmpty_(ctx) { return ctx.store.readAll('Users').length === 0; }

/** Installation d'une boutique neuve (premier lancement). */
function cfInstall_(ctx, p) {
  cfCheckSetupKey_(ctx, p.key);
  if (!cfRegistryEmpty_(ctx)) fail_('CONFLICT', 'Le registre est déjà installé.');
  var pins = {};
  SHOP_STAFF.forEach(function (m) { pins[m.display_name] = m.role === ROLES.ADMIN ? p.admin_pin : p.user_pin; });
  var res = installShop_(ctx, pins);
  return { installed: true, items: res.catalogue.items, recipes: res.catalogue.recipes };
}

/**
 * Reprise d'un registre Google Sheets : fichier exporté depuis Gérance → Maintenance →
 * « Exporter toutes les données (JSON) ». Les codes ne sont pas dans l'export : un nouveau
 * code est choisi pour chaque compte actif.
 */
function cfRestore_(ctx, p) {
  cfCheckSetupKey_(ctx, p.key);
  if (!cfRegistryEmpty_(ctx)) fail_('CONFLICT', 'Le registre contient déjà des données : la reprise est réservée à un registre vide.');
  var b = p.backup;
  if (!b || typeof b !== 'object' || !b.tables || !Array.isArray(b.tables.Users) || !b.tables.Users.length) {
    fail_('VALIDATION', "Fichier de sauvegarde invalide : utilisez l'export JSON de Gérance → Maintenance.");
  }
  var pins = p.pins || {};
  var users = b.tables.Users;
  var active = users.filter(function (u) { return u.active; });
  if (!active.some(function (u) { return u.role === ROLES.ADMIN; })) fail_('VALIDATION', 'La sauvegarde ne contient aucun gérant actif.');
  active.forEach(function (u) {
    if (!pins[u.user_id]) fail_('VALIDATION', 'Choisissez un code pour ' + u.display_name + '.');
    Auth.validatePin(pins[u.user_id]);
  });
  Object.keys(SCHEMA).forEach(function (t) {
    var rows = Array.isArray(b.tables[t]) ? b.tables[t] : [];
    if (t === 'Users') {
      rows = rows.map(function (u) {
        var o = {};
        for (var k in u) o[k] = u[k];
        o.pin_salt = ctx.uuid();
        o.pin_hash = u.active ? Auth.hashPin(ctx, String(pins[u.user_id]), o.pin_salt) : '';
        return o;
      });
    }
    ctx.store.writeAll(t, rows);
  });
  var relinked = cfRelinkImages_(ctx);
  // Réserve recalculée depuis le journal des mouvements (sûr, quel que soit l'état exporté).
  Stock.rebuild(ctx);
  Audit.log(ctx, active.filter(function (u) { return u.role === ROLES.ADMIN; })[0].user_id, 'admin.restore', 'Database', '',
    { from_version: b.app_version || '', exported_at: b.exported_at || '' });
  return { restored: true, users: active.length, images_relinked: relinked };
}

/**
 * Images UESP : tout article sans image (ou avec une image vide) reprend l'icône UESP du
 * catalogue de la boutique, retrouvée par son nom. Les images personnalisées sont conservées.
 */
function cfRelinkImages_(ctx) {
  var byName = {};
  (SHOP_CATALOGUE.items || []).forEach(function (it) {
    var img = it.image_key && SHOP_CATALOGUE.images[it.image_key];
    if (img) byName[String(it.name).toLowerCase()] = img;
  });
  var have = {};
  ctx.store.readAll('ItemImages').forEach(function (r) { if (r.image) have[r.item_id] = true; });
  var iso = isoNow_(ctx), n = 0;
  ctx.store.readAll('Items').forEach(function (it) {
    var img = byName[String(it.name).toLowerCase()];
    if (!img || have[it.item_id]) return;
    var data = {};
    Catalog.storeImage(ctx, it.item_id, data, img, iso, true);
    ctx.store.updateWhere('Items', 'item_id', it.item_id, { image: '', image_rev: data.image_rev });
    n++;
  });
  return n;
}

/** Point d'entrée des requêtes : { action, token, payload }. */
function cfHandle_(ctx, body) {
  var t0 = Date.now();
  var action = String(body && body.action || '');
  var payload = body && body.payload && typeof body.payload === 'object' ? body.payload : {};
  var res;
  if (action === 'app.install' || action === 'app.restore') {
    try {
      var fn = action === 'app.install' ? cfInstall_ : cfRestore_;
      res = { ok: true, data: ctx.lock.withLock(function () { return fn(ctx, payload); }) };
    } catch (e) {
      res = e && e.appCode
        ? { ok: false, error: { code: e.appCode, message: e.message } }
        : { ok: false, error: { code: 'INTERNAL', message: 'Installation impossible : ' + (e && e.message || e) } };
    }
  } else {
    res = handleApi_(ctx, action, body && body.token, payload);
    if (action === 'app.bootstrap' && res.ok) {
      res.data.needs_install = cfRegistryEmpty_(ctx);
    }
  }
  res.ms = Date.now() - t0;
  return res;
}
