/**
 * La Fiole Poilue — Registre 2.8.0 : code du registre pour Cloudflare.
 * FICHIER GÉNÉRÉ par tools/build-cloudflare.js à partir de src/*.gs et cloudflare/platform.js.
 */
/* ===================== 00_Config.gs ===================== */
/**
 * Registre de La Fiole Poilue — comptoir d'apothicaire (Bordeciel)
 * 00_Config.gs : schémas de données, énumérations et valeurs par défaut.
 *
 * Convention Apps Script : seules les fonctions globales SANS "_" final sont
 * appelables depuis le navigateur (google.script.run). Tout le reste est
 * regroupé dans des objets (non exposés) ou suffixé par "_".
 */

var APP_VERSION = '2.8.0';
var SCHEMA_VERSION = 1;

/**
 * Types de colonnes : s = texte, n = nombre, b = booléen, j = JSON.
 * L'ordre des colonnes est celui de la ligne d'en-tête de chaque feuille.
 */
var SCHEMA = {
  Users: [
    ['user_id', 's'], ['display_name', 's'], ['pin_hash', 's'], ['pin_salt', 's'],
    ['role', 's'], ['active', 'b'], ['created_at', 's'], ['last_login_at', 's']
  ],
  Items: [
    ['item_id', 's'], ['name', 's'], ['category', 's'], ['item_type', 's'], ['unit', 's'],
    ['allow_decimal', 'b'], ['purchase_price', 'n'], ['sale_price', 'n'],
    ['low_stock_threshold', 'n'], ['active', 'b'], ['description', 's'], ['icon', 's'],
    ['created_at', 's'], ['updated_at', 's'],
    ['image', 's'],   // ANCIEN emplacement des images (vide depuis 2.5 : voir ItemImages) — colonne conservée pour la compatibilité
    ['is_ingredient', 'b'], // ingrédient : acheté et tenu en réserve, jamais vendu ; seuils calculés d'après les recettes
    // Pas de centimes en Bordeciel : un prix peut s'entendre par lot (« 1 septime les 10 »).
    // purchase_price / sale_price restent des prix UNITAIRES ; prix × price_lot est toujours un entier.
    ['price_lot', 'n'],
    ['supplier_id', 's'], // fournisseur attitré (facultatif)
    ['image_rev', 's'], // révision de l'image (vide = pas d'image) ; l'image elle-même est dans ItemImages
    ['archived', 'b'] // supprimé du catalogue mais conservé pour l'historique (déjà utilisé dans des opérations)
  ],
  // Images des articles, à part : la feuille Items reste légère, donc rapide à lire.
  ItemImages: [
    ['item_id', 's'], ['image', 's'], ['updated_at', 's']
  ],
  // Fournisseurs (facultatifs) : regroupent la liste de courses.
  Suppliers: [
    ['supplier_id', 's'], ['name', 's'], ['location', 's'], ['note', 's'], ['active', 'b'], ['created_at', 's'], ['updated_at', 's']
  ],
  // Journal append-only : SOURCE DE VÉRITÉ des stocks.
  StockMovements: [
    ['movement_id', 's'], ['item_id', 's'], ['quantity_delta', 'n'], ['movement_type', 's'],
    ['source_type', 's'], ['source_id', 's'], ['rp_day', 'n'], ['rp_month', 'n'],
    ['actor_user_id', 's'], ['created_at', 's'], ['reason', 's']
  ],
  // Projection (cache reconstruisible) du stock courant.
  StockLevels: [
    ['item_id', 's'], ['quantity', 'n'], ['updated_at', 's']
  ],
  Transactions: [
    ['transaction_id', 's'], ['idempotency_key', 's'], ['rp_day', 'n'], ['rp_month', 'n'],
    ['rp_label', 's'], ['actor_user_id', 's'], ['counterparty', 's'], ['note', 's'],
    ['line_count', 'n'], ['purchase_total', 'n'], ['sale_total', 'n'], ['net_total', 'n'],
    ['status', 's'], ['created_at', 's']
  ],
  TransactionLines: [
    ['line_id', 's'], ['transaction_id', 's'], ['item_id', 's'], ['item_name', 's'], ['unit', 's'],
    ['operation_type', 's'], ['quantity', 'n'], ['unit_price', 'n'], ['catalog_price', 'n'],
    ['price_overridden', 'b'], ['line_total', 'n']
  ],
  Recipes: [
    ['recipe_id', 's'], ['name', 's'], ['output_item_id', 's'], ['output_quantity', 'n'],
    ['admin_only', 'b'], ['active', 'b'], ['description', 's'], ['icon', 's'], ['updated_at', 's'],
    ['archived', 'b'] // supprimée mais conservée pour l'historique des fabrications
  ],
  RecipeIngredients: [
    ['recipe_ingredient_id', 's'], ['recipe_id', 's'], ['ingredient_item_id', 's'],
    ['required_quantity', 'n']
  ],
  Craftings: [
    ['crafting_id', 's'], ['idempotency_key', 's'], ['recipe_id', 's'], ['recipe_name', 's'],
    ['recipe_snapshot', 'j'], ['craft_count', 'n'], ['output_item_id', 's'],
    ['output_quantity', 'n'], ['rp_day', 'n'], ['rp_month', 'n'], ['rp_label', 's'],
    ['actor_user_id', 's'], ['created_at', 's'], ['status', 's']
  ],
  // Ajustements manuels, stock initial et contre-passations (annulations).
  Adjustments: [
    ['adjustment_id', 's'], ['idempotency_key', 's'], ['kind', 's'], ['target_type', 's'],
    ['target_id', 's'], ['reason', 's'], ['rp_day', 'n'], ['rp_month', 'n'], ['rp_label', 's'],
    ['actor_user_id', 's'], ['created_at', 's'], ['status', 's']
  ],
  // Charges de la boutique : fixes (loyer, taxe…) et commissions (pourcentage d'une base).
  Charges: [
    ['charge_id', 's'], ['label', 's'], ['kind', 's'], ['amount', 'n'], ['rate', 'n'], ['base', 's'],
    ['user_id', 's'], ['active', 'b'], ['created_at', 's'], ['updated_at', 's']
  ],
  // Arrêtés des comptes : chaque clôture fige le bilan de la période écoulée depuis la précédente.
  Closings: [
    ['closing_id', 's'], ['idempotency_key', 's'], ['label', 's'], ['period_from', 's'], ['period_to', 's'],
    ['rp_from', 's'], ['rp_to', 's'], ['summary', 'j'], ['actor_user_id', 's'], ['created_at', 's'], ['status', 's'],
    ['rp_to_day', 'n'], ['rp_to_month', 'n'], ['weeks', 'n']
  ],
  Settings: [
    ['setting_key', 's'], ['setting_value', 's'], ['updated_at', 's'], ['updated_by', 's']
  ],
  AuditLog: [
    ['audit_id', 's'], ['actor_user_id', 's'], ['action', 's'], ['entity_type', 's'],
    ['entity_id', 's'], ['details', 'j'], ['created_at', 's']
  ]
};

var ROLES = { ADMIN: 'ADMIN', USER: 'USER' };

var OP = { PURCHASE: 'PURCHASE', SALE: 'SALE' };

var MOVE = {
  PURCHASE: 'PURCHASE',            // Achat
  SALE: 'SALE',                    // Vente
  CRAFT_CONSUME: 'CRAFT_CONSUME',  // Fabrication — consommation d'ingrédients
  CRAFT_PRODUCE: 'CRAFT_PRODUCE',  // Fabrication — création de produit
  ADJUSTMENT: 'ADJUSTMENT',        // Ajustement manuel / stock initial
  REVERSAL: 'REVERSAL'             // Correction / annulation
};

var SOURCE = { TRANSACTION: 'TRANSACTION', CRAFTING: 'CRAFTING', ADJUSTMENT: 'ADJUSTMENT' };

var ADJ_KIND = { ADJUSTMENT: 'ADJUSTMENT', INITIAL: 'INITIAL', REVERSAL: 'REVERSAL' };

var STATUS = { COMMITTED: 'COMMITTED' };

/** Charges : FIXED = montant par période ; COMMISSION = taux (%) appliqué à une base. */
var CHARGE_KIND = { FIXED: 'FIXED', COMMISSION: 'COMMISSION' };
var CHARGE_BASE = { SALES: 'SALES', CRAFTS: 'CRAFTS', PROFIT: 'PROFIT' };

var ITEM_TYPES = ['component', 'potion', 'poison', 'alcohol', 'food', 'raw_material', 'misc'];

/** Règles de sécurité. */
var SECURITY = {
  PIN_ITERATIONS: 200,
  MAX_FAILED_ATTEMPTS: 5,
  LOCKOUT_STEPS_SEC: [60, 300, 900, 3600],   // 1 min, 5 min, 15 min, 1 h
  LOCK_WAIT_MS: 20000
};

var LIMITS = {
  MAX_LINES: 60,
  MAX_QTY: 100000,
  MAX_PRICE: 1000000,
  MAX_CRAFT_COUNT: 500,
  MAX_TEXT: 200,
  PAGE_SIZE: 20,
  MAX_IMAGE_CHARS: 45000,  // une cellule Google Sheets accepte 50 000 caractères
  MAX_IMPORT_BATCH: 40,
  MAX_PAYLOAD_CHARS: 300000
};

/**
 * Calendrier par défaut : mois de Tamriel (noms français usuels), longueur
 * calquée sur le calendrier grégorien. Modifiable dans Gérance > Calendrier.
 */
var DEFAULT_CALENDAR = [
  { name: 'Primétoile', days: 31 }, { name: 'Clairciel', days: 28 },
  { name: 'Premières Semailles', days: 31 }, { name: 'Pluiedemain', days: 30 },
  { name: 'Secondes Semailles', days: 31 }, { name: "Mi-l'an", days: 30 },
  { name: 'Hautzénith', days: 31 }, { name: 'Vifazur', days: 31 },
  { name: 'Âtrefeu', days: 30 }, { name: 'Soufflegivre', days: 31 },
  { name: 'Sombreciel', days: 30 }, { name: 'Soirétoile', days: 31 }
];

/** Paramètres et leurs valeurs par défaut (feuille Settings). */
var DEFAULT_SETTINGS = {
  shop_name: 'La Fiole Poilue',
  calendar_months: JSON.stringify(DEFAULT_CALENDAR),
  rp_day: '1',
  rp_month: '1',
  allow_user_custom_price: 'false',   // Q3 : seul l'admin peut modifier un prix par défaut
  reversal_role: 'ADMIN',             // Q7 : annulation réservée aux admins par défaut
  user_history_scope: 'all',          // 'all' | 'own'
  session_idle_minutes: '30',
  session_max_hours: '8',
  projection_movement_rows: '0',
  target_margin_pct: '100',          // marge visée sur le coût des ingrédients (page Tarifs)
  schema_version: String(SCHEMA_VERSION)
};

/* ===================== 01_Util.gs ===================== */
/**
 * 01_Util.gs : erreurs applicatives, arrondis, validations et utilitaires.
 */

/** Erreur métier : code stable + message lisible en français + détails éventuels. */
function appError_(code, message, details) {
  var e = new Error(message);
  e.appCode = code;
  e.details = details === undefined ? null : details;
  return e;
}

function fail_(code, message, details) {
  throw appError_(code, message, details);
}

/** Arrondi monétaire (2 décimales). */
function round2_(x) {
  return Math.round(Number(x) * 100 + (x >= 0 ? 1e-9 : -1e-9)) / 100;
}

/** Montants : pas de centimes en Bordeciel, tout total s'arrondit au septime le plus proche. */
function roundS_(x) {
  return Math.round(Number(x) + (x >= 0 ? 1e-9 : -1e-9));
}

/** Prix unitaire (6 décimales) : assez précis pour « 1 septime les 3 ». */
function roundP_(x) {
  return Math.round(Number(x) * 1e6) / 1e6;
}

/** Arrondi des quantités (3 décimales) pour éviter la dérive des flottants. */
function roundQ_(x) {
  return Math.round(Number(x) * 1000 + (x >= 0 ? 1e-9 : -1e-9)) / 1000;
}

function isoNow_(ctx) {
  return ctx.now().toISOString();
}

/** Identifiant lisible et stable : PRÉFIXE-XXXXXXXXXX (40 bits d'aléa). */
function newId_(ctx, prefix) {
  return prefix + '-' + ctx.uuid().replace(/-/g, '').slice(0, 10).toUpperCase();
}

function str_(v, field, opts) {
  opts = opts || {};
  var max = opts.max || LIMITS.MAX_TEXT;
  if (v === undefined || v === null) v = '';
  if (typeof v !== 'string' && typeof v !== 'number') fail_('VALIDATION', 'Champ invalide : ' + field);
  v = String(v).trim();
  if (!opts.optional && v === '') fail_('VALIDATION', 'Champ obligatoire : ' + field);
  if (v.length > max) fail_('VALIDATION', 'Texte trop long (' + max + ' caractères max) : ' + field);
  return v;
}

function num_(v, field, opts) {
  opts = opts || {};
  if (v === '' || v === null || v === undefined) {
    if (opts.optional) return opts.dflt === undefined ? null : opts.dflt;
    fail_('VALIDATION', 'Nombre obligatoire : ' + field);
  }
  var n = Number(v);
  if (!isFinite(n)) fail_('VALIDATION', 'Nombre invalide : ' + field);
  if (opts.integer && Math.floor(n) !== n) fail_('VALIDATION', 'Nombre entier attendu : ' + field);
  if (opts.min !== undefined && n < opts.min) fail_('VALIDATION', field + ' doit être ≥ ' + opts.min);
  if (opts.minExclusive !== undefined && n <= opts.minExclusive) fail_('VALIDATION', field + ' doit être > ' + opts.minExclusive);
  if (opts.max !== undefined && n > opts.max) fail_('VALIDATION', field + ' doit être ≤ ' + opts.max);
  if (opts.decimals !== undefined) {
    var f = Math.pow(10, opts.decimals);
    if (Math.abs(Math.round(n * f) - n * f) > 1e-6) fail_('VALIDATION', field + ' : ' + opts.decimals + ' décimale(s) maximum');
  }
  return n;
}

function bool_(v) {
  return v === true || v === 'true' || v === 'TRUE' || v === 1 || v === '1';
}

function oneOf_(v, list, field) {
  if (list.indexOf(v) === -1) fail_('VALIDATION', 'Valeur invalide pour ' + field);
  return v;
}

/** Clé d'idempotence générée par le client (UUID). */
function idemKey_(v) {
  if (typeof v !== 'string' || !/^[A-Za-z0-9-]{8,64}$/.test(v)) {
    fail_('VALIDATION', "Clé d'idempotence manquante ou invalide.");
  }
  return v;
}

function indexBy_(rows, field) {
  var m = {};
  for (var i = 0; i < rows.length; i++) m[rows[i][field]] = rows[i];
  return m;
}

function groupBy_(rows, field) {
  var m = {};
  for (var i = 0; i < rows.length; i++) {
    var k = rows[i][field];
    (m[k] = m[k] || []).push(rows[i]);
  }
  return m;
}

/** Comparaison à temps constant de deux chaînes hexadécimales. */
function safeEqual_(a, b) {
  a = String(a || ''); b = String(b || '');
  var diff = a.length ^ b.length;
  var n = Math.max(a.length, b.length);
  for (var i = 0; i < n; i++) {
    diff |= (a.charCodeAt(i % (a.length || 1)) || 0) ^ (b.charCodeAt(i % (b.length || 1)) || 0);
  }
  return diff === 0;
}

function paginate_(rows, page, size) {
  size = size || LIMITS.PAGE_SIZE;
  var total = rows.length;
  var pages = Math.max(1, Math.ceil(total / size));
  page = Math.min(Math.max(1, Math.floor(Number(page) || 1)), pages);
  return { rows: rows.slice((page - 1) * size, page * size), page: page, pages: pages, total: total };
}

/** SHA-256 en JavaScript pur (utilisé hors Apps Script : tests Node et démo). */
function sha256Hex_(ascii) {
  function rightRotate(value, amount) { return (value >>> amount) | (value << (32 - amount)); }
  var utf8 = unescape(encodeURIComponent(ascii));
  var maxWord = Math.pow(2, 32);
  var result = '';
  var words = [];
  var asciiBitLength = utf8.length * 8;
  var hash = [], k = [];
  var primeCounter = 0;
  var isComposite = {};
  for (var candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (var i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  hash = hash.slice(0, 8);
  utf8 += '\x80';
  while (utf8.length % 64 - 56) utf8 += '\x00';
  for (i = 0; i < utf8.length; i++) {
    var j = utf8.charCodeAt(i);
    words[i >> 2] |= j << ((3 - i) % 4) * 8;
  }
  words[words.length] = ((asciiBitLength / maxWord) | 0);
  words[words.length] = (asciiBitLength);
  for (j = 0; j < words.length;) {
    var w = words.slice(j, j += 16);
    var oldHash = hash;
    hash = hash.slice(0, 8);
    for (i = 0; i < 64; i++) {
      var w15 = w[i - 15], w2 = w[i - 2];
      var a = hash[0], e = hash[4];
      var temp1 = hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
        (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
          w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
      var temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(temp1 + temp2) | 0].concat(hash);
      hash[4] = (hash[4] + temp1) | 0;
      hash.length = 8;
    }
    for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (i = 0; i < 8; i++) {
    for (j = 3; j + 1; j--) {
      var b = (hash[i] >> (j * 8)) & 255;
      result += ((b < 16) ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

/* ===================== 02_Store.gs ===================== */
/**
 * 02_Store.gs : couche d'accès aux données.
 *
 * Toute la logique métier passe par l'interface Store ci-dessous. Remplacer
 * Google Sheets par une vraie base de données revient à écrire un nouvel
 * adaptateur respectant ces 8 méthodes :
 *
 *   readAll(table)                        -> tableau d'objets (copies)
 *   version                               -> compteur incrémenté à chaque écriture
 *   append(table, rows)                   -> ajout en lot (append-only)
 *   updateWhere(table, keyField, key, patch)
 *   deleteWhere(table, keyField, key)     -> réservé aux tables de configuration
 *   writeAll(table, rows)                 -> réécriture complète (projection StockLevels)
 *   rowCount(table)
 *   refresh()                             -> vide le cache de lecture (à appeler sous verrou)
 *   flush()
 */

function encodeCell_(type, v) {
  if (type === 'b') return v ? 'TRUE' : 'FALSE';
  if (type === 'n') return (v === null || v === undefined || v === '') ? '' : String(Number(v));
  var s = type === 'j' ? (v === null || v === undefined ? '' : JSON.stringify(v)) : (v === null || v === undefined ? '' : String(v));
  // Neutralise l'injection de formules dans le tableur.
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function decodeCell_(type, v) {
  if (type === 'b') return v === true || String(v).toUpperCase() === 'TRUE';
  if (type === 'n') return (v === '' || v === null || v === undefined) ? 0 : Number(v);
  if (v === null || v === undefined) v = '';
  if (v instanceof Date) v = v.toISOString();
  v = String(v);
  if (v.charAt(0) === "'" && /^'[=+\-@]/.test(v)) v = v.slice(1);
  if (type === 'j') {
    if (v === '') return null;
    try { return JSON.parse(v); } catch (e) { return null; }
  }
  return v;
}

function normalizeRow_(table, row) {
  var cols = SCHEMA[table];
  var out = {};
  for (var i = 0; i < cols.length; i++) {
    out[cols[i][0]] = decodeCell_(cols[i][1], encodeCell_(cols[i][1], row[cols[i][0]]));
  }
  return out;
}

function clone_(o) { return JSON.parse(JSON.stringify(o)); }

/* ------------------------------------------------------------------ */
/* Adaptateur mémoire : tests automatisés et démo navigateur.          */
/* ------------------------------------------------------------------ */

function MemoryStore_() {
  this.version = 0;
  this.tables = {};
  this.failHook = null; // function(table, op) -> lance une erreur pour simuler une panne
  for (var t in SCHEMA) this.tables[t] = [];
}

MemoryStore_.prototype._check = function (table, op) {
  if (!SCHEMA[table]) fail_('INTERNAL', 'Table inconnue : ' + table);
  if (this.failHook) this.failHook(table, op);
  if (op !== 'read') this.version++;
};
MemoryStore_.prototype.readAll = function (table) {
  this._check(table, 'read');
  return clone_(this.tables[table]);
};
MemoryStore_.prototype.append = function (table, rows) {
  this._check(table, 'append');
  for (var i = 0; i < rows.length; i++) this.tables[table].push(normalizeRow_(table, rows[i]));
};
MemoryStore_.prototype.updateWhere = function (table, keyField, key, patch) {
  this._check(table, 'update');
  var n = 0;
  var rows = this.tables[table];
  for (var i = 0; i < rows.length; i++) {
    if (rows[i][keyField] === key) {
      var merged = clone_(rows[i]);
      for (var k in patch) merged[k] = patch[k];
      rows[i] = normalizeRow_(table, merged);
      n++;
    }
  }
  return n;
};
MemoryStore_.prototype.deleteWhere = function (table, keyField, key) {
  this._check(table, 'delete');
  this.tables[table] = this.tables[table].filter(function (r) { return r[keyField] !== key; });
};
MemoryStore_.prototype.writeAll = function (table, rows) {
  this._check(table, 'writeAll');
  this.tables[table] = rows.map(function (r) { return normalizeRow_(table, r); });
};
MemoryStore_.prototype.rowCount = function (table) { return this.tables[table].length; };
MemoryStore_.prototype.refresh = function () {};
MemoryStore_.prototype.flush = function () {};

/* ------------------------------------------------------------------ */
/* Adaptateur Google Sheets.                                           */
/* Toutes les cellules sont au format texte brut (@) ; les types sont   */
/* restaurés à la lecture d'après SCHEMA. Lectures/écritures groupées.  */
/* ------------------------------------------------------------------ */

/**
 * xcache (facultatif) : cache partagé entre les requêtes (CacheService). Chaque table a une
 * « génération » ; toute écriture la renouvelle, ce qui périme d'un coup les copies en cache.
 * Une lecture faite pendant une écriture concurrente range sa copie sous l'ancienne génération,
 * qui ne sera plus jamais lue : pas de donnée périmée servie. Sous verrou (refresh), les lectures
 * repartent toujours du tableur.
 *
 * spreadsheet peut être une fonction : le tableur n'est alors ouvert (opération lente) que si
 * une lecture ne trouve pas sa table dans le cache, ou pour écrire.
 */
function SheetStore_(spreadsheet, xcache) {
  this.ssSource = spreadsheet;
  this.ssObj = typeof spreadsheet === 'function' ? null : spreadsheet;
  this.xc = xcache || null;
  this.cache = {};
  this.counts = {};
  this.sheets = {};
  this.gens = null;
  this.fresh = false;
  this.version = 0;
}

function storeGen_() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }

/** Tables jamais recopiées dans le cache partagé (volumineuses et rarement lues). */
var XCACHE_SKIP = { AuditLog: 1 };
var XCACHE_CHUNK = 90000;      // caractères par entrée (limite CacheService : 100 Ko)
var XCACHE_MAX_CHUNKS = 24;    // au-delà, la table est lue directement dans le tableur
var XCACHE_TTL = 21600;        // 6 h (maximum CacheService)

SheetStore_.prototype._ss = function () {
  if (!this.ssObj) this.ssObj = this.ssSource();
  return this.ssObj;
};

SheetStore_.prototype._getAll = function (keys) {
  if (this.xc.getAll) return this.xc.getAll(keys) || {};
  var out = {};
  for (var i = 0; i < keys.length; i++) { var v = this.xc.get(keys[i]); if (v !== null && v !== undefined) out[keys[i]] = v; }
  return out;
};

SheetStore_.prototype._putAll = function (obj) {
  if (this.xc.putAll) { this.xc.putAll(obj, XCACHE_TTL); return; }
  for (var k in obj) this.xc.put(k, obj[k], XCACHE_TTL);
};

/** Générations de toutes les tables, en un seul appel au cache. */
SheetStore_.prototype._gen = function (table) {
  if (!this.gens) {
    var names = Object.keys(SCHEMA);
    var got = this._getAll(names.map(function (n) { return 'g:' + n; }));
    var gens = {}, missing = {};
    names.forEach(function (n) {
      var g = got['g:' + n];
      if (!g) { g = storeGen_(); missing['g:' + n] = g; }
      gens[n] = g;
    });
    if (Object.keys(missing).length) this._putAll(missing);
    this.gens = gens;
  }
  return this.gens[table];
};

SheetStore_.prototype._written = function (table) {
  delete this.cache[table];
  delete this.counts[table];
  this.version++;
  if (this.xc) {
    this._gen(table);
    var g = storeGen_();
    this.xc.put('g:' + table, g, XCACHE_TTL);
    this.gens[table] = g;
  }
};

/** Copie d'une table depuis le cache partagé (null si absente ou incomplète). */
SheetStore_.prototype._fromXcache = function (table) {
  var base = 'd:' + table + ':' + this._gen(table);
  var head = this.xc.get(base);
  if (!head) return null;
  var n = Number(head);
  if (!(n >= 1)) return null;
  var keys = [];
  for (var i = 0; i < n; i++) keys.push(base + ':' + i);
  var parts = this._getAll(keys);
  var json = '';
  for (var j = 0; j < n; j++) { if (typeof parts[keys[j]] !== 'string') return null; json += parts[keys[j]]; }
  try { return JSON.parse(json); } catch (e) { return null; }
};

SheetStore_.prototype._toXcache = function (table, rows) {
  var json = JSON.stringify(rows);
  var n = Math.max(1, Math.ceil(json.length / XCACHE_CHUNK));
  if (n > XCACHE_MAX_CHUNKS) return;
  var base = 'd:' + table + ':' + this._gen(table);
  var obj = {};
  for (var i = 0; i < n; i++) obj[base + ':' + i] = json.slice(i * XCACHE_CHUNK, (i + 1) * XCACHE_CHUNK);
  try {
    this._putAll(obj);
    this.xc.put(base, String(n), XCACHE_TTL); // en dernier : la copie n'est lisible qu'une fois complète
  } catch (e) { /* cache plein : ignoré */ }
};

SheetStore_.prototype._sheet = function (table) {
  if (!SCHEMA[table]) fail_('INTERNAL', 'Table inconnue : ' + table);
  if (!this.sheets[table]) {
    var ss = this._ss();
    var sh = ss.getSheetByName(table);
    if (!sh) {
      // Mise à jour du code : une table nouvelle est créée d'elle-même dans un registre installé.
      if (!ss.getSheetByName('Settings')) fail_('NOT_INITIALIZED', 'Feuille manquante : ' + table + '. Lancez setup().');
      sh = ss.insertSheet(table);
      sh.getRange(1, 1, 1, SCHEMA[table].length).setValues([SCHEMA[table].map(function (c) { return c[0]; })]).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
    this.sheets[table] = sh;
  }
  return this.sheets[table];
};

/** En-tête + données en une seule lecture. */
SheetStore_.prototype._values = function (table) {
  var sh = this._sheet(table);
  var cols = SCHEMA[table];
  var last = Math.max(1, sh.getLastRow());
  var all = sh.getRange(1, 1, last, cols.length).getValues();
  var header = all[0];
  // Colonnes ajoutées en fin de ligne par une mise à jour : l'en-tête est complété d'office.
  var firstMissing = -1;
  for (var m = 0; m < cols.length; m++) { if (String(header[m]) === '') { firstMissing = m; break; } }
  if (firstMissing > 0 && header.slice(firstMissing).every(function (h) { return String(h) === ''; })) {
    var add = cols.slice(firstMissing).map(function (col) { return col[0]; });
    sh.getRange(1, firstMissing + 1, 1, add.length).setValues([add]);
    for (var a2 = 0; a2 < add.length; a2++) header[firstMissing + a2] = add[a2];
  }
  for (var c = 0; c < cols.length; c++) {
    if (String(header[c]) !== cols[c][0]) {
      fail_('SCHEMA_MISMATCH', 'En-tête inattendu dans ' + table + ' (colonne ' + (c + 1) + '). Lancez migrateSchema().');
    }
  }
  this.counts[table] = all.length - 1;
  return all.slice(1);
};

SheetStore_.prototype.readAll = function (table) {
  if (!this.cache[table]) {
    var shared = this.xc && !XCACHE_SKIP[table];
    if (shared && !this.fresh) this.cache[table] = this._fromXcache(table);
    if (!this.cache[table]) {
      var cols = SCHEMA[table];
      var values = this._values(table);
      var rows = [];
      for (var r = 0; r < values.length; r++) {
        var o = {};
        var empty = true;
        for (var c = 0; c < cols.length; c++) {
          if (values[r][c] !== '') empty = false;
          o[cols[c][0]] = decodeCell_(cols[c][1], values[r][c]);
        }
        if (!empty) rows.push(o);
      }
      this.cache[table] = rows;
      if (shared) this._toXcache(table, rows);
    }
  }
  // Copie superficielle : les appelants peuvent modifier les objets ligne sans toucher au cache.
  return this.cache[table].map(function (row) {
    var o = {};
    for (var k in row) o[k] = row[k];
    return o;
  });
};

SheetStore_.prototype._encodeRows = function (table, rows) {
  var cols = SCHEMA[table];
  return rows.map(function (row) {
    return cols.map(function (c) { return encodeCell_(c[1], row[c[0]]); });
  });
};

SheetStore_.prototype.append = function (table, rows) {
  if (!rows.length) return;
  var sh = this._sheet(table);
  var cols = SCHEMA[table];
  var start = sh.getLastRow() + 1;
  var range = sh.getRange(start, 1, rows.length, cols.length);
  range.setNumberFormat('@');
  range.setValues(this._encodeRows(table, rows));
  this._written(table);
};

SheetStore_.prototype.updateWhere = function (table, keyField, key, patch) {
  var sh = this._sheet(table);
  var cols = SCHEMA[table];
  var keyIdx = -1;
  for (var c = 0; c < cols.length; c++) if (cols[c][0] === keyField) keyIdx = c;
  var values = this._values(table);
  var n = 0;
  for (var r = 0; r < values.length; r++) {
    if (decodeCell_(cols[keyIdx][1], values[r][keyIdx]) === key) {
      var obj = {};
      for (c = 0; c < cols.length; c++) obj[cols[c][0]] = decodeCell_(cols[c][1], values[r][c]);
      for (var k in patch) obj[k] = patch[k];
      sh.getRange(r + 2, 1, 1, cols.length).setValues(this._encodeRows(table, [obj]));
      n++;
    }
  }
  if (n) this._written(table);
  return n;
};

SheetStore_.prototype.deleteWhere = function (table, keyField, key) {
  var sh = this._sheet(table);
  var cols = SCHEMA[table];
  var keyIdx = -1;
  for (var c = 0; c < cols.length; c++) if (cols[c][0] === keyField) keyIdx = c;
  var values = this._values(table);
  for (var r = values.length - 1; r >= 0; r--) {
    if (String(values[r][keyIdx]) === key) sh.deleteRow(r + 2);
  }
  this._written(table);
};

SheetStore_.prototype.writeAll = function (table, rows) {
  var sh = this._sheet(table);
  var cols = SCHEMA[table];
  var last = sh.getLastRow();
  if (last >= 2) sh.getRange(2, 1, last - 1, cols.length).clearContent();
  if (rows.length) {
    var range = sh.getRange(2, 1, rows.length, cols.length);
    range.setNumberFormat('@');
    range.setValues(this._encodeRows(table, rows));
  }
  this._written(table);
};

SheetStore_.prototype.rowCount = function (table) {
  if (this.counts[table] === undefined) {
    var key = this.xc ? 'c:' + table + ':' + this._gen(table) : null;
    var hit = key && !this.fresh ? this.xc.get(key) : null;
    if (hit !== null && hit !== undefined && hit !== '') {
      this.counts[table] = Number(hit);
    } else {
      this.counts[table] = Math.max(0, this._sheet(table).getLastRow() - 1);
      if (key) this.xc.put(key, String(this.counts[table]), XCACHE_TTL);
    }
  }
  return this.counts[table];
};

/** Sous verrou : tout relire depuis le tableur pour la suite de la requête. */
SheetStore_.prototype.refresh = function () { this.cache = {}; this.counts = {}; this.gens = null; this.fresh = true; };

SheetStore_.prototype.flush = function () { SpreadsheetApp.flush(); };

/* ===================== 03_Platform.gs ===================== */
/**
 * 03_Platform.gs : contextes d'exécution.
 *
 * Un "ctx" regroupe toutes les dépendances de la logique métier :
 *   store  : couche de données (Store)
 *   lock   : { withLock(fn) } — exclusion mutuelle pour les opérations critiques
 *   cache  : { get, put, remove } — sessions et compteurs d'échecs de connexion
 *   hash   : SHA-256 hexadécimal
 *   pepper : secret serveur mélangé aux PIN (jamais stocké dans le tableur)
 *   now    : horloge ; uuid : générateur d'identifiants
 *   backup : copie de sauvegarde (Apps Script uniquement)
 */

function createGasContext_() {
  var props = PropertiesService.getScriptProperties();
  var ssId = props.getProperty('SPREADSHEET_ID');
  var pepper = props.getProperty('PIN_PEPPER');
  if (!ssId || !pepper) fail_('NOT_INITIALIZED', "L'application n'est pas initialisée. Exécutez setup() depuis l'éditeur.");
  var cache = CacheService.getScriptCache();
  return {
    env: 'gas',
    // Le tableur n'est ouvert qu'au besoin : une lecture servie par le cache n'y touche pas.
    store: new SheetStore_(function () { return SpreadsheetApp.openById(ssId); }, cache),
    lock: {
      withLock: function (fn) {
        var lock = LockService.getScriptLock();
        if (!lock.tryLock(SECURITY.LOCK_WAIT_MS)) {
          fail_('BUSY', 'Le registre est occupé par une autre écriture. Réessayez dans un instant.');
        }
        try {
          return fn();
        } finally {
          SpreadsheetApp.flush();
          lock.releaseLock();
        }
      }
    },
    cache: {
      get: function (k) { var v = cache.get(k); return v ? JSON.parse(v) : null; },
      put: function (k, v, ttlSec) { cache.put(k, JSON.stringify(v), Math.min(21600, Math.max(1, Math.floor(ttlSec)))); },
      remove: function (k) { cache.remove(k); }
    },
    hash: function (s) {
      var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8);
      var hex = '';
      for (var i = 0; i < bytes.length; i++) {
        var b = (bytes[i] + 256) % 256;
        hex += (b < 16 ? '0' : '') + b.toString(16);
      }
      return hex;
    },
    pepper: pepper,
    now: function () { return new Date(); },
    uuid: function () { return Utilities.getUuid(); },
    backup: function (label) {
      var file = DriveApp.getFileById(ssId);
      var copy = file.makeCopy(file.getName() + ' — sauvegarde ' + label);
      return { name: copy.getName(), id: copy.getId() };
    }
  };
}

/**
 * Contexte en mémoire (tests et démo). opts.clockStart permet de figer l'heure.
 * ctx.advance(ms) avance l'horloge (tests d'expiration de session et de blocage).
 */
function createMemoryContext_(opts) {
  opts = opts || {};
  var offset = 0;
  var base = opts.clockStart ? new Date(opts.clockStart).getTime() : null;
  var now = function () { return new Date((base === null ? Date.now() : base) + offset); };
  var entries = {};
  var counter = 0;
  var ctx = {
    env: 'memory',
    store: new MemoryStore_(),
    lock: {
      depth: 0,
      withLock: function (fn) {
        // JavaScript est mono-thread : le verrou sert ici à détecter les réentrances.
        this.depth++;
        try { return fn(); } finally { this.depth--; }
      }
    },
    cache: {
      get: function (k) {
        var e = entries[k];
        if (!e) return null;
        if (e.exp <= now().getTime()) { delete entries[k]; return null; }
        return JSON.parse(e.v);
      },
      put: function (k, v, ttlSec) { entries[k] = { v: JSON.stringify(v), exp: now().getTime() + Math.min(21600, ttlSec) * 1000 }; },
      remove: function (k) { delete entries[k]; }
    },
    hash: sha256Hex_,
    pepper: opts.pepper || 'memory-pepper',
    now: now,
    uuid: function () {
      counter++;
      var r = '';
      for (var i = 0; i < 32; i++) r += Math.floor(Math.random() * 16).toString(16);
      return r.slice(0, 8) + '-' + r.slice(8, 12) + '-' + r.slice(12, 16) + '-' + r.slice(16, 20) + '-' + (r.slice(20, 26) + ('000000' + counter.toString(16)).slice(-6));
    },
    backup: null,
    advance: function (ms) { offset += ms; }
  };
  return ctx;
}

/* ===================== 10_Settings.gs ===================== */
/**
 * 10_Settings.gs : paramètres, journal d'audit et calendrier de Tamriel.
 */

var Settings = {
  getAll: function (ctx) {
    var out = {};
    for (var k in DEFAULT_SETTINGS) out[k] = DEFAULT_SETTINGS[k];
    var rows = ctx.store.readAll('Settings');
    for (var i = 0; i < rows.length; i++) out[rows[i].setting_key] = rows[i].setting_value;
    return out;
  },

  get: function (ctx, key) {
    return Settings.getAll(ctx)[key];
  },

  set: function (ctx, key, value, actorId) {
    var row = { setting_key: key, setting_value: String(value), updated_at: isoNow_(ctx), updated_by: actorId || 'system' };
    var n = ctx.store.updateWhere('Settings', 'setting_key', key, row);
    if (!n) ctx.store.append('Settings', [row]);
  },

  /** Paramètres non sensibles transmis au navigateur. */
  publicView: function (ctx) {
    var s = Settings.getAll(ctx);
    return {
      shop_name: s.shop_name,
      allow_user_custom_price: bool_(s.allow_user_custom_price),
      reversal_role: s.reversal_role,
      user_history_scope: s.user_history_scope,
      session_idle_minutes: Number(s.session_idle_minutes),
      session_max_hours: Number(s.session_max_hours)
    };
  }
};

var Audit = {
  log: function (ctx, actorId, action, entityType, entityId, details) {
    ctx.store.append('AuditLog', [{
      audit_id: newId_(ctx, 'AU'),
      actor_user_id: actorId || 'system',
      action: action,
      entity_type: entityType || '',
      entity_id: entityId || '',
      details: details || null,
      created_at: isoNow_(ctx)
    }]);
  }
};

var Calendar = {
  months: function (ctx) {
    var raw = Settings.get(ctx, 'calendar_months');
    try {
      var m = JSON.parse(raw);
      if (Array.isArray(m) && m.length) return m;
    } catch (e) { /* valeur corrompue : retour au défaut */ }
    return DEFAULT_CALENDAR;
  },

  label: function (months, day, month) {
    var m = months[month - 1];
    return day + ' ' + (m ? m.name : 'Mois ' + month);
  },

  /** Date du jour (calendrier de Tamriel), copiée dans chaque opération au moment de la validation. */
  current: function (ctx) {
    var s = Settings.getAll(ctx);
    var months = Calendar.months(ctx);
    var day = Number(s.rp_day) || 1;
    var month = Number(s.rp_month) || 1;
    return { day: day, month: month, label: Calendar.label(months, day, month), months: months };
  },

  validateMonths: function (months) {
    if (!Array.isArray(months) || months.length < 1 || months.length > 24) {
      fail_('VALIDATION', 'Le calendrier doit contenir entre 1 et 24 mois.');
    }
    return months.map(function (m, i) {
      return {
        name: str_(m && m.name, 'nom du mois ' + (i + 1), { max: 40 }),
        days: num_(m && m.days, 'jours du mois ' + (i + 1), { integer: true, min: 1, max: 60 })
      };
    });
  },

  setDate: function (ctx, session, p) {
    var months = Calendar.months(ctx);
    var month = num_(p.month, 'mois', { integer: true, min: 1, max: months.length });
    var day = num_(p.day, 'jour', { integer: true, min: 1, max: months[month - 1].days });
    var before = Calendar.current(ctx);
    Settings.set(ctx, 'rp_day', day, session.user_id);
    Settings.set(ctx, 'rp_month', month, session.user_id);
    Audit.log(ctx, session.user_id, 'calendar.set_date', 'Settings', 'rp_date', { from: before.label, to: Calendar.label(months, day, month) });
    return Calendar.current(ctx);
  },

  advance: function (ctx, session, p) {
    var steps = num_(p && p.days, 'nombre de jours', { integer: true, min: 1, max: 400, optional: true, dflt: 1 });
    var cur = Calendar.current(ctx);
    var day = cur.day, month = cur.month;
    for (var i = 0; i < steps; i++) {
      day++;
      if (day > cur.months[month - 1].days) { day = 1; month = month % cur.months.length + 1; }
    }
    return Calendar.setDate(ctx, session, { day: day, month: month });
  },

  setMonths: function (ctx, session, p) {
    var months = Calendar.validateMonths(p.months);
    var month = num_(p.month, 'mois', { integer: true, min: 1, max: months.length });
    var day = num_(p.day, 'jour', { integer: true, min: 1, max: months[month - 1].days });
    Settings.set(ctx, 'calendar_months', JSON.stringify(months), session.user_id);
    Settings.set(ctx, 'rp_day', day, session.user_id);
    Settings.set(ctx, 'rp_month', month, session.user_id);
    Audit.log(ctx, session.user_id, 'calendar.set_months', 'Settings', 'calendar_months', { months: months, day: day, month: month });
    return Calendar.current(ctx);
  }
};

/* ===================== 11_Auth.gs ===================== */
/**
 * 11_Auth.gs : PIN, sessions, limitation des tentatives, gestion des utilisateurs.
 *
 * - Le PIN n'est jamais stocké en clair : hash SHA-256 itéré de (sel unique + PIN + poivre).
 * - Le "poivre" est un secret stocké dans les Propriétés du script, PAS dans le tableur :
 *   une fuite du tableur seul ne permet pas de retrouver les PIN par force brute.
 * - Sessions : jeton aléatoire en cache serveur, expiration d'inactivité + durée maximale.
 * - Blocage progressif après 5 échecs (1 min, 5 min, 15 min, 1 h).
 */

var Auth = {
  hashPin: function (ctx, pin, salt) {
    var h = salt + '|' + pin + '|' + ctx.pepper;
    for (var i = 0; i < SECURITY.PIN_ITERATIONS; i++) h = ctx.hash(h + '|' + salt);
    return h;
  },

  validatePin: function (pin) {
    if (typeof pin !== 'string' || !/^\d{4}$/.test(pin)) fail_('VALIDATION', 'Le code doit comporter exactement 4 chiffres.');
    return pin;
  },

  /** Liste des comptes actifs pour l'écran de connexion (nom uniquement). */
  loginList: function (ctx) {
    return ctx.store.readAll('Users')
      .filter(function (u) { return u.active; })
      .map(function (u) { return { user_id: u.user_id, display_name: u.display_name }; })
      .sort(function (a, b) { return a.display_name.localeCompare(b.display_name); });
  },

  login: function (ctx, p) {
    var userId = str_(p.user_id, 'compte', { max: 40 });
    var pin = Auth.validatePin(p.pin);
    var nowMs = ctx.now().getTime();
    var lockKey = 'pinlock:' + userId;
    var st = ctx.cache.get(lockKey) || { fails: 0, level: 0, until: 0 };

    if (st.until > nowMs) {
      var wait = Math.ceil((st.until - nowMs) / 1000);
      fail_('LOCKED', 'Trop de tentatives. Réessayez dans ' + Auth.formatWait(wait) + '.', { retry_after_sec: wait });
    }

    var user = ctx.store.readAll('Users').filter(function (u) { return u.user_id === userId && u.active; })[0];
    // Le hash est calculé même pour un compte inconnu : temps de réponse homogène.
    var computed = Auth.hashPin(ctx, pin, user ? user.pin_salt : 'no-user-salt');
    var ok = !!user && safeEqual_(computed, user.pin_hash);

    if (!ok) {
      st.fails++;
      var remaining = SECURITY.MAX_FAILED_ATTEMPTS - st.fails;
      if (st.fails >= SECURITY.MAX_FAILED_ATTEMPTS) {
        var steps = SECURITY.LOCKOUT_STEPS_SEC;
        var sec = steps[Math.min(st.level, steps.length - 1)];
        st.level++;
        st.fails = 0;
        st.until = nowMs + sec * 1000;
        ctx.cache.put(lockKey, st, 21600);
        fail_('LOCKED', 'Trop de tentatives. Compte bloqué pendant ' + Auth.formatWait(sec) + '.', { retry_after_sec: sec });
      }
      ctx.cache.put(lockKey, st, 21600);
      fail_('AUTH_FAILED', 'Code incorrect.', { remaining_attempts: remaining });
    }

    ctx.cache.remove(lockKey);
    var token = (ctx.uuid() + ctx.uuid()).replace(/-/g, '');
    var iso = isoNow_(ctx);
    var session = { token: token, user_id: user.user_id, created_ms: nowMs, last_ms: nowMs };
    var idle = Number(Settings.get(ctx, 'session_idle_minutes')) || 30;
    ctx.cache.put('sess:' + token, session, idle * 60);
    ctx.store.updateWhere('Users', 'user_id', user.user_id, { last_login_at: iso });
    return { token: token, user: Auth.publicUser(user) };
  },

  formatWait: function (sec) {
    if (sec < 60) return sec + ' s';
    var m = Math.ceil(sec / 60);
    return m + ' min';
  },

  publicUser: function (u) {
    return { user_id: u.user_id, display_name: u.display_name, role: u.role };
  },

  /** Vérifie le jeton, rafraîchit l'expiration et recharge le rôle courant. */
  resolveSession: function (ctx, token) {
    if (typeof token !== 'string' || token.length < 20 || token.length > 128) fail_('SESSION_EXPIRED', 'Vous vous êtes absenté trop longtemps. Identifiez-vous de nouveau.');
    var key = 'sess:' + token;
    var s = ctx.cache.get(key);
    if (!s) fail_('SESSION_EXPIRED', 'Vous vous êtes absenté trop longtemps. Identifiez-vous de nouveau.');
    var settings = Settings.getAll(ctx);
    var nowMs = ctx.now().getTime();
    var maxMs = (Number(settings.session_max_hours) || 8) * 3600000;
    if (nowMs - s.created_ms > maxMs) {
      ctx.cache.remove(key);
      fail_('SESSION_EXPIRED', 'Vous vous êtes absenté trop longtemps. Identifiez-vous de nouveau.');
    }
    var user = ctx.store.readAll('Users').filter(function (u) { return u.user_id === s.user_id; })[0];
    if (!user || !user.active) {
      ctx.cache.remove(key);
      fail_('SESSION_EXPIRED', 'Ce compte a été fermé par le gérant.');
    }
    s.last_ms = nowMs;
    ctx.cache.put(key, s, (Number(settings.session_idle_minutes) || 30) * 60);
    return { token: token, user_id: user.user_id, display_name: user.display_name, role: user.role };
  },

  logout: function (ctx, token) {
    if (typeof token === 'string') ctx.cache.remove('sess:' + token);
    return true;
  },

  changeOwnPin: function (ctx, session, p) {
    var user = ctx.store.readAll('Users').filter(function (u) { return u.user_id === session.user_id; })[0];
    var current = Auth.validatePin(p.current_pin);
    if (!safeEqual_(Auth.hashPin(ctx, current, user.pin_salt), user.pin_hash)) fail_('AUTH_FAILED', 'Code actuel incorrect.');
    var next = Auth.validatePin(p.new_pin);
    var salt = ctx.uuid();
    ctx.store.updateWhere('Users', 'user_id', user.user_id, { pin_salt: salt, pin_hash: Auth.hashPin(ctx, next, salt) });
    Audit.log(ctx, session.user_id, 'user.change_own_pin', 'User', user.user_id, null);
    return true;
  },

  /* ---------------- Administration des comptes ---------------- */

  listUsers: function (ctx) {
    return ctx.store.readAll('Users').map(function (u) {
      return { user_id: u.user_id, display_name: u.display_name, role: u.role, active: u.active, created_at: u.created_at, last_login_at: u.last_login_at };
    });
  },

  createUser: function (ctx, session, p) {
    var name = str_(p.display_name, 'nom', { max: 40 });
    var role = oneOf_(p.role, [ROLES.ADMIN, ROLES.USER], 'rôle');
    var pin = Auth.validatePin(p.pin);
    var users = ctx.store.readAll('Users');
    if (users.some(function (u) { return u.display_name.toLowerCase() === name.toLowerCase(); })) fail_('CONFLICT', 'Un compte porte déjà ce nom.');
    var salt = ctx.uuid();
    var user = {
      user_id: newId_(ctx, 'U'), display_name: name, pin_hash: Auth.hashPin(ctx, pin, salt), pin_salt: salt,
      role: role, active: true, created_at: isoNow_(ctx), last_login_at: ''
    };
    ctx.store.append('Users', [user]);
    Audit.log(ctx, session ? session.user_id : 'system', 'user.create', 'User', user.user_id, { display_name: name, role: role });
    return Auth.publicUser(user);
  },

  updateUser: function (ctx, session, p) {
    var users = ctx.store.readAll('Users');
    var user = users.filter(function (u) { return u.user_id === p.user_id; })[0];
    if (!user) fail_('NOT_FOUND', 'Compte introuvable.');
    var patch = {};
    if (p.display_name !== undefined) {
      var name = str_(p.display_name, 'nom', { max: 40 });
      if (users.some(function (u) { return u.user_id !== user.user_id && u.display_name.toLowerCase() === name.toLowerCase(); })) fail_('CONFLICT', 'Un compte porte déjà ce nom.');
      patch.display_name = name;
    }
    if (p.role !== undefined) patch.role = oneOf_(p.role, [ROLES.ADMIN, ROLES.USER], 'rôle');
    if (p.active !== undefined) patch.active = bool_(p.active);

    var demotes = (patch.role === ROLES.USER || patch.active === false) && user.role === ROLES.ADMIN && user.active;
    if (demotes) {
      var otherAdmins = users.filter(function (u) { return u.user_id !== user.user_id && u.role === ROLES.ADMIN && u.active; });
      if (!otherAdmins.length) fail_('FORBIDDEN', 'Impossible : la boutique doit garder au moins un gérant.');
    }
    if (user.user_id === session.user_id && patch.active === false) fail_('FORBIDDEN', 'Vous ne pouvez pas désactiver votre propre compte.');

    ctx.store.updateWhere('Users', 'user_id', user.user_id, patch);
    Audit.log(ctx, session.user_id, 'user.update', 'User', user.user_id, patch);
    return true;
  },

  resetPin: function (ctx, session, p) {
    var user = ctx.store.readAll('Users').filter(function (u) { return u.user_id === p.user_id; })[0];
    if (!user) fail_('NOT_FOUND', 'Compte introuvable.');
    var pin = Auth.validatePin(p.pin);
    var salt = ctx.uuid();
    ctx.store.updateWhere('Users', 'user_id', user.user_id, { pin_salt: salt, pin_hash: Auth.hashPin(ctx, pin, salt) });
    ctx.cache.remove('pinlock:' + user.user_id);
    Audit.log(ctx, session.user_id, 'user.reset_pin', 'User', user.user_id, null);
    return true;
  }
};

/* ===================== 12_Catalog.gs ===================== */
/**
 * 12_Catalog.gs : catalogue des articles (création, modification, désactivation).
 */

var Catalog = {
  stockStatus: function (qty, threshold) {
    if (qty <= 0) return 'out';
    if (qty <= threshold) return 'low';
    return 'ok';
  },

  /**
   * Besoins en ingrédients, d'après les recettes actives des produits vendus :
   * - min    : de quoi fabriquer le stock d'alerte de chaque produit (sous ce niveau : alerte) ;
   * - target : de quoi en fabriquer DEUX fois le stock d'alerte (niveau visé lors d'un achat).
   * Les besoins de plusieurs produits qui partagent un ingrédient s'additionnent.
   */
  supplyNeeds: function (ctx, itemsById) {
    var items = itemsById || indexBy_(ctx.store.readAll('Items'), 'item_id');
    var ingr = groupBy_(ctx.store.readAll('RecipeIngredients'), 'recipe_id');
    var needs = {};
    var produced = {};
    ctx.store.readAll('Recipes').forEach(function (r) {
      var out = items[r.output_item_id];
      if (!r.active || !out || !out.active) return;
      produced[out.item_id] = true;
      if (out.is_ingredient || !(out.low_stock_threshold > 0) || !(r.output_quantity > 0)) return;
      var c1 = Math.ceil(roundQ_(out.low_stock_threshold / r.output_quantity) - 1e-9);
      var c2 = Math.ceil(roundQ_(2 * out.low_stock_threshold / r.output_quantity) - 1e-9);
      (ingr[r.recipe_id] || []).forEach(function (g) {
        var n = needs[g.ingredient_item_id] || (needs[g.ingredient_item_id] = { min: 0, target: 0 });
        n.min = roundQ_(n.min + c1 * g.required_quantity);
        n.target = roundQ_(n.target + c2 * g.required_quantity);
      });
    });
    return { needs: needs, produced: produced };
  },

  /** Articles + stock courant (projection). */
  list: function (ctx, opts) {
    opts = opts || {};
    // Mémo de la requête : plusieurs écrans calculent la même liste ; invalidé à chaque écriture.
    var memoKey = (opts.includeInactive ? 'all:' : 'active:') + (ctx.store.version || 0);
    if (ctx._catalogMemo && ctx._catalogMemo.key === memoKey) return ctx._catalogMemo.list.slice();
    var result = Catalog.listUncached_(ctx, opts);
    ctx._catalogMemo = { key: memoKey, list: result };
    return result.slice();
  },

  listUncached_: function (ctx, opts) {
    var levels = Stock.levels(ctx);
    var all = ctx.store.readAll('Items');
    var sup = Catalog.supplyNeeds(ctx, indexBy_(all, 'item_id'));
    return all
      .filter(function (it) { return !it.archived && (opts.includeInactive || it.active); })
      .map(function (it) {
        var q = levels[it.item_id] || 0;
        var o = {
          item_id: it.item_id, name: it.name, category: it.category, item_type: it.item_type, unit: it.unit,
          allow_decimal: it.allow_decimal, purchase_price: it.purchase_price, sale_price: it.sale_price,
          low_stock_threshold: it.low_stock_threshold, active: it.active, description: it.description,
          icon: it.icon, quantity: q, is_ingredient: !!it.is_ingredient,
          price_lot: it.price_lot || 1, supplier_id: it.supplier_id || '',
          // Vendu au comptoir : tout sauf les ingrédients. Proposé à l'achat : ingrédients et articles
          // qui ne sortent d'aucune recette (les produits se fabriquent à l'alambic).
          sellable: !it.is_ingredient, buyable: !!it.is_ingredient || !sup.produced[it.item_id],
          // L'image n'est pas renvoyée ici (poids) : le client la demande via catalog.images
          // seulement si image_rev a changé.
          image_rev: it.image_rev || (it.image ? it.updated_at + ':' + it.image.length : '')
        };
        if (it.is_ingredient) {
          var n = sup.needs[it.item_id] || { min: 0, target: 0 };
          o.low_stock_threshold = n.min;
          o.restock_target = n.target;
          o.to_buy = roundQ_(Math.max(0, n.target - q));
          o.status = q <= 0 && n.target > 0 ? 'out' : q < n.min ? 'low' : 'ok';
        } else {
          o.status = Catalog.stockStatus(q, it.low_stock_threshold);
        }
        return o;
      })
      .sort(function (a, b) { return a.category.localeCompare(b.category) || a.name.localeCompare(b.name); });
  },

  /**
   * Liste de courses : ingrédients sous leur seuil, à compléter jusqu'au niveau visé (2 × alerte),
   * regroupés par fournisseur attitré (« Sans fournisseur » en dernier).
   */
  shoppingList: function (ctx) {
    var sup = indexBy_(ctx.store.readAll('Suppliers'), 'supplier_id');
    var lines = Catalog.list(ctx).filter(function (i) { return i.is_ingredient && (i.status === 'low' || i.status === 'out') && i.to_buy > 0; })
      .map(function (i) {
        var s = i.supplier_id && sup[i.supplier_id] && sup[i.supplier_id].active ? sup[i.supplier_id] : null;
        return { item_id: i.item_id, name: i.name, unit: i.unit, icon: i.icon, quantity: i.quantity, target: i.restock_target,
          to_buy: i.to_buy, unit_price: i.purchase_price, price_lot: i.price_lot, total: roundS_(i.to_buy * i.purchase_price),
          supplier_id: s ? s.supplier_id : '' };
      });
    var groups = {};
    lines.forEach(function (l) {
      var s = sup[l.supplier_id];
      var g = groups[l.supplier_id] || (groups[l.supplier_id] = {
        supplier_id: l.supplier_id, name: s ? s.name : '', location: s ? s.location : '', note: s ? s.note : '', lines: [], total: 0 });
      g.lines.push(l);
      g.total += l.total;
    });
    var list = Object.keys(groups).map(function (k) { return groups[k]; })
      .sort(function (a, b) { return (a.supplier_id ? 0 : 1) - (b.supplier_id ? 0 : 1) || a.name.localeCompare(b.name); });
    return { lines: lines, groups: list, total: lines.reduce(function (t, l) { return t + l.total; }, 0), rp_label: Calendar.current(ctx).label };
  },

  validate: function (p, existing) {
    var e = existing || {};
    function pick(k) { return p[k] !== undefined ? p[k] : e[k]; }
    // Prix : par lot de price_lot unités, toujours en septimes entiers (pas de centimes en Bordeciel).
    // Le client envoie *_lot_price (prix du lot) ; l'import et les anciens appels envoient le prix unitaire.
    var lot = num_(pick('price_lot') || 1, 'taille du lot', { integer: true, min: 1, max: 1000 }); // cellule vide (ancienne ligne) : 1
    function price(key, label) {
      var unit;
      if (p[key + '_lot'] !== undefined && p[key + '_lot'] !== '') {
        unit = num_(p[key + '_lot'], label, { integer: true, min: 0, max: LIMITS.MAX_PRICE }) / lot;
      } else {
        unit = num_(pick(key), label, { min: 0, max: LIMITS.MAX_PRICE });
      }
      var perLot = unit * lot;
      if (Math.abs(perLot - Math.round(perLot)) > 1e-4) {
        fail_('VALIDATION', 'Pas de centimes en Bordeciel : ' + label + ' doit faire un nombre entier de septimes' +
          (lot > 1 ? ' pour ' + lot + ' unités.' : '. Pour un article bon marché, vendez-le par lot (ex. 1 septime les 10).'));
      }
      return roundP_(Math.round(perLot) / lot);
    }
    return {
      price_lot: lot,
      supplier_id: str_(pick('supplier_id'), 'fournisseur', { optional: true, max: 40 }) || '',
      name: str_(pick('name'), 'nom', { max: 60 }),
      category: str_(pick('category'), 'catégorie', { max: 40 }),
      item_type: oneOf_(pick('item_type'), ITEM_TYPES, 'type'),
      unit: str_(pick('unit'), 'unité', { max: 20 }),
      allow_decimal: bool_(pick('allow_decimal')),
      purchase_price: price('purchase_price', "le prix d'achat"),
      sale_price: price('sale_price', 'le prix de vente'),
      low_stock_threshold: num_(pick('low_stock_threshold'), "seuil d'alerte", { min: 0, max: LIMITS.MAX_QTY, decimals: 3 }),
      active: pick('active') === undefined ? true : bool_(pick('active')),
      description: str_(pick('description'), 'description', { optional: true, max: 300 }),
      icon: str_(pick('icon'), 'icône', { optional: true, max: 8 }),
      image: p.image === undefined ? undefined : Catalog.validateImage(p.image),
      is_ingredient: bool_(pick('is_ingredient'))
    };
  },

  /** Image : vide, URL https, ou data URI d'image (png, jpeg, webp, gif, svg) de taille bornée. */
  validateImage: function (v) {
    if (v === undefined || v === null || v === '') return '';
    if (typeof v !== 'string') fail_('VALIDATION', 'Image invalide.');
    v = v.trim();
    if (/^\/img\/[A-Za-z0-9_.\-]+\.(webp|png|jpg|svg)$/.test(v)) return v; // image fournie avec l'application (version web)
    if (/^https:\/\/[^\s"'<>\\]+$/.test(v)) {
      if (v.length > 2000) fail_('VALIDATION', "Adresse d'image trop longue.");
      return v;
    }
    if (/^data:image\/(png|jpeg|webp|gif|svg\+xml)(;charset=utf-8)?(;base64)?,[A-Za-z0-9+\/=%._~!*'()\-]*$/.test(v)) {
      if (v.length > LIMITS.MAX_IMAGE_CHARS) fail_('VALIDATION', 'Image trop lourde : réduisez-la (≈ 30 Ko maximum).');
      return v;
    }
    fail_('VALIDATION', "Format d'image non accepté (adresse https:// ou image PNG, JPEG, WebP, GIF, SVG).");
  },

  /** Images des articles demandés (tous si ids absent). */
  images: function (ctx, p) {
    var want = p && Array.isArray(p.ids) ? p.ids.slice(0, 500) : null;
    var out = {};
    var revs = {};
    ctx.store.readAll('Items').forEach(function (it) {
      if (it.image_rev) revs[it.item_id] = it.image_rev;
      else if (it.image && (!want || want.indexOf(it.item_id) !== -1)) out[it.item_id] = { image: it.image, image_rev: it.updated_at + ':' + it.image.length }; // avant migration
    });
    ctx.store.readAll('ItemImages').forEach(function (r) {
      if (r.image && revs[r.item_id] && (!want || want.indexOf(r.item_id) !== -1)) out[r.item_id] = { image: r.image, image_rev: revs[r.item_id] };
    });
    return out;
  },

  /**
   * Range l'image d'un article dans ItemImages (data.image est vidé) et renseigne data.image_rev.
   * image === undefined : image inchangée.
   */
  storeImage: function (ctx, itemId, data, image, iso, exists) {
    data.image = '';
    if (image === undefined) return;
    if (exists) ctx.store.deleteWhere('ItemImages', 'item_id', itemId);
    if (image) {
      ctx.store.append('ItemImages', [{ item_id: itemId, image: image, updated_at: iso }]);
      data.image_rev = iso + ':' + image.length;
    } else {
      data.image_rev = '';
    }
  },

  /** Version allégée pour l'audit (les images ne sont pas recopiées dans le journal). */
  auditView: function (o) {
    var c = {};
    for (var k in o) c[k] = k === 'image' ? (o[k] ? '[image ' + String(o[k]).length + ' car.]' : '') : o[k];
    return c;
  },

  create: function (ctx, session, p) {
    var data = Catalog.validate(p, null);
    Suppliers.check(ctx, data.supplier_id);
    var items = ctx.store.readAll('Items');
    if (items.some(function (i) { return !i.archived && i.name.toLowerCase() === data.name.toLowerCase(); })) fail_('CONFLICT', 'Un article porte déjà ce nom.');
    data.item_id = newId_(ctx, 'IT');
    data.created_at = data.updated_at = isoNow_(ctx);
    var image = data.image || '';
    Catalog.storeImage(ctx, data.item_id, data, image, data.created_at, false);
    ctx.store.append('Items', [data]);
    var view = Catalog.auditView(data);
    view.image = image ? '[image ' + image.length + ' car.]' : '';
    Audit.log(ctx, session.user_id, 'item.create', 'Item', data.item_id, view);
    return data;
  },

  /**
   * Import d'un lot d'articles (catalogue fourni en fichier). Les articles déjà
   * présents (même nom) sont ignorés, ou mis à jour si mode = 'update'. Les erreurs
   * de validation sont rapportées article par article sans bloquer le lot.
   * Écritures groupées : un seul ajout pour les articles, un pour l'audit, et un
   * seul inventaire initial (une opération, plusieurs mouvements).
   */
  importBatch: function (ctx, session, p) {
    var list = p.items;
    if (!Array.isArray(list) || !list.length) fail_('VALIDATION', 'Lot vide.');
    if (list.length > LIMITS.MAX_IMPORT_BATCH) fail_('VALIDATION', 'Lot trop grand (' + LIMITS.MAX_IMPORT_BATCH + ' articles maximum).');
    var mode = p.mode === 'update' ? 'update' : 'skip';
    var existing = {};
    ctx.store.readAll('Items').forEach(function (i) { if (!i.archived) existing[i.name.toLowerCase()] = i; });
    var iso = isoNow_(ctx);
    var created = [], updated = 0, skipped = 0, errors = [], stock = [];
    list.forEach(function (raw) {
      raw = raw || {};
      var label = String(raw.name || '?').slice(0, 60);
      try {
        var prev = existing[String(raw.name || '').trim().toLowerCase()];
        if (prev && mode === 'skip') { skipped++; return; }
        if (raw.supplier && !raw.supplier_id) {
          var sp = ctx.store.readAll('Suppliers').filter(function (x) { return x.name.toLowerCase() === String(raw.supplier).toLowerCase(); })[0];
          if (sp) raw.supplier_id = sp.supplier_id;
        }
        var data = Catalog.validate(raw, prev || null);
        if (prev) {
          data.updated_at = iso;
          var img = data.image;
          if (img !== undefined || prev.image) Catalog.storeImage(ctx, prev.item_id, data, img !== undefined ? img : prev.image, iso, true);
          else delete data.image;
          ctx.store.updateWhere('Items', 'item_id', prev.item_id, data);
          updated++;
          return;
        }
        data.item_id = newId_(ctx, 'IT');
        data.created_at = data.updated_at = iso;
        Catalog.storeImage(ctx, data.item_id, data, data.image || '', iso, false);
        existing[data.name.toLowerCase()] = data;
        created.push(data);
        var q = raw.initial_quantity === undefined || raw.initial_quantity === '' || Number(raw.initial_quantity) === 0 ? 0 : Stock.validateQty(data, raw.initial_quantity, 'quantité initiale');
        if (q > 0) stock.push({ item_id: data.item_id, qty: q });
      } catch (e) {
        if (!e.appCode) throw e;
        errors.push({ name: label, message: e.message });
      }
    });
    if (created.length) ctx.store.append('Items', created);
    if (stock.length) {
      Stock.ensureProjection(ctx);
      var rp = Calendar.current(ctx);
      var id = newId_(ctx, 'AJ');
      Stock.writeOperation(ctx, {
        movements: stock.map(function (s) { return Stock.movement(ctx, rp, session, s.item_id, s.qty, MOVE.ADJUSTMENT, SOURCE.ADJUSTMENT, id, 'Inventaire initial'); }),
        headerTable: 'Adjustments',
        header: {
          adjustment_id: id, idempotency_key: 'import-' + id, kind: ADJ_KIND.INITIAL, target_type: 'IMPORT', target_id: '',
          reason: 'Inventaire initial (' + stock.length + ' articles)', rp_day: rp.day, rp_month: rp.month, rp_label: rp.label,
          actor_user_id: session.user_id, created_at: iso, status: STATUS.COMMITTED
        }
      });
    }
    if (created.length || updated) {
      Audit.log(ctx, session.user_id, 'catalog.import', 'Item', '', { created: created.length, updated: updated, skipped: skipped, errors: errors.length, names: created.map(function (c) { return c.name; }).slice(0, 60) });
    }
    return { created: created.length, updated: updated, skipped: skipped, errors: errors };
  },

  update: function (ctx, session, p) {
    var items = ctx.store.readAll('Items');
    var it = items.filter(function (i) { return i.item_id === p.item_id; })[0];
    if (!it) fail_('NOT_FOUND', 'Article introuvable.');
    var data = Catalog.validate(p, it);
    Suppliers.check(ctx, data.supplier_id);
    if (items.some(function (i) { return !i.archived && i.item_id !== it.item_id && i.name.toLowerCase() === data.name.toLowerCase(); })) fail_('CONFLICT', 'Un article porte déjà ce nom.');
    // Passer une unité en "entiers seulement" alors que le stock est fractionnaire serait incohérent.
    if (it.allow_decimal && !data.allow_decimal) {
      var q = Stock.levels(ctx)[it.item_id] || 0;
      if (Math.floor(q) !== q) fail_('CONFLICT', 'Le stock actuel est fractionnaire (' + q + ') : ajustez-le avant d\'interdire les décimales.');
    }
    var diff = {};
    var image = data.image;
    delete data.image;
    for (var k in data) {
      if (data[k] === it[k]) continue;
      diff[k] = { from: it[k], to: data[k] };
    }
    if (image !== undefined) diff.image = { changed: true, size: image.length };
    data.updated_at = isoNow_(ctx);
    // Image : inchangée si absente de la requête ; sinon rangée dans ItemImages.
    if (image !== undefined || it.image) Catalog.storeImage(ctx, it.item_id, data, image !== undefined ? image : it.image, data.updated_at, true);
    ctx.store.updateWhere('Items', 'item_id', it.item_id, data);
    Audit.log(ctx, session.user_id, 'item.update', 'Item', it.item_id, diff);
    return true;
  }
};


/** Fournisseurs (facultatifs) : un ingrédient peut avoir un fournisseur attitré. */
var Suppliers = {
  check: function (ctx, id) {
    if (id && !ctx.store.readAll('Suppliers').some(function (x) { return x.supplier_id === id; })) fail_('VALIDATION', 'Fournisseur inconnu.');
  },
  list: function (ctx) {
    var count = {};
    ctx.store.readAll('Items').forEach(function (it) { if (it.active && it.supplier_id) count[it.supplier_id] = (count[it.supplier_id] || 0) + 1; });
    return ctx.store.readAll('Suppliers').map(function (s) {
      return { supplier_id: s.supplier_id, name: s.name, location: s.location, note: s.note, active: s.active, items: count[s.supplier_id] || 0 };
    }).sort(function (a, b) { return (b.active ? 1 : 0) - (a.active ? 1 : 0) || a.name.localeCompare(b.name); });
  },
  validate: function (ctx, p, e) {
    e = e || {};
    function pick(k) { return p[k] !== undefined ? p[k] : e[k]; }
    var d = {
      name: str_(pick('name'), 'nom', { max: 60 }),
      location: str_(pick('location'), 'lieu', { optional: true, max: 60 }) || '',
      note: str_(pick('note'), 'note', { optional: true, max: 200 }) || '',
      active: pick('active') === undefined ? true : bool_(pick('active'))
    };
    var dup = ctx.store.readAll('Suppliers').filter(function (x) { return x.name.toLowerCase() === d.name.toLowerCase() && x.supplier_id !== e.supplier_id; })[0];
    if (dup) fail_('CONFLICT', 'Un fournisseur porte déjà ce nom.');
    return d;
  },
  create: function (ctx, session, p) {
    var d = Suppliers.validate(ctx, p, null);
    d.supplier_id = newId_(ctx, 'FO');
    d.created_at = d.updated_at = isoNow_(ctx);
    ctx.store.append('Suppliers', [d]);
    Audit.log(ctx, session.user_id, 'supplier.create', 'Supplier', d.supplier_id, d);
    return d;
  },
  update: function (ctx, session, p) {
    var e = ctx.store.readAll('Suppliers').filter(function (x) { return x.supplier_id === p.supplier_id; })[0];
    if (!e) fail_('NOT_FOUND', 'Fournisseur introuvable.');
    var d = Suppliers.validate(ctx, p, e);
    d.updated_at = isoNow_(ctx);
    ctx.store.updateWhere('Suppliers', 'supplier_id', e.supplier_id, d);
    Audit.log(ctx, session.user_id, 'supplier.update', 'Supplier', e.supplier_id, d);
    return true;
  }
};

/* ===================== 13_Stock.gs ===================== */
/**
 * 13_Stock.gs : journal des mouvements, projection du stock, écriture atomique,
 * ajustements et contre-passations.
 *
 * SOURCE DE VÉRITÉ : StockMovements, restreint aux mouvements dont l'opération
 * d'origine (Transactions / Craftings / Adjustments) est enregistrée avec le
 * statut COMMITTED.
 *
 * ORDRE D'ÉCRITURE d'une opération (toujours sous verrou) :
 *   1. mouvements  2. lignes de détail  3. en-tête COMMITTED (= point de validation)
 *   4. projection StockLevels  5. compteur projection_movement_rows
 * Si l'exécution s'interrompt avant l'étape 3, les lignes écrites sont "orphelines"
 * et ignorées. Si elle s'interrompt après, l'opération est valide. Dans les deux
 * cas, le compteur de l'étape 5 ne correspond plus au nombre de mouvements et la
 * projection est reconstruite au prochain accès sous verrou (réconciliation).
 */

var Stock = {
  validateQty: function (item, q, field) {
    var n = num_(q, field || 'quantité', { minExclusive: 0, max: LIMITS.MAX_QTY, decimals: item.allow_decimal ? 3 : 0 });
    return roundQ_(n);
  },

  committedSources: function (ctx) {
    var set = {};
    ['Transactions', 'Craftings', 'Adjustments'].forEach(function (t) {
      var idField = t === 'Transactions' ? 'transaction_id' : t === 'Craftings' ? 'crafting_id' : 'adjustment_id';
      ctx.store.readAll(t).forEach(function (r) { if (r.status === STATUS.COMMITTED) set[r[idField]] = true; });
    });
    return set;
  },

  committedMovements: function (ctx) {
    var sources = Stock.committedSources(ctx);
    return ctx.store.readAll('StockMovements').filter(function (m) { return sources[m.source_id]; });
  },

  /** Recalcule le stock depuis le journal (sans écrire). */
  computeFromJournal: function (ctx) {
    var sources = Stock.committedSources(ctx);
    var levels = {};
    var orphans = [];
    ctx.store.readAll('StockMovements').forEach(function (m) {
      if (!sources[m.source_id]) { orphans.push(m.movement_id); return; }
      levels[m.item_id] = roundQ_((levels[m.item_id] || 0) + m.quantity_delta);
    });
    return { levels: levels, orphans: orphans };
  },

  projectionIsFresh: function (ctx) {
    return ctx.store.rowCount('StockMovements') === Number(Settings.get(ctx, 'projection_movement_rows'));
  },

  /** Stock courant. Si la projection est périmée, recalcul à la volée (lecture seule). */
  levels: function (ctx) {
    if (!Stock.projectionIsFresh(ctx)) return Stock.computeFromJournal(ctx).levels;
    var out = {};
    ctx.store.readAll('StockLevels').forEach(function (r) { out[r.item_id] = r.quantity; });
    return out;
  },

  /** À appeler sous verrou avant toute validation de stock. */
  ensureProjection: function (ctx) {
    if (!Stock.projectionIsFresh(ctx)) return Stock.rebuild(ctx);
    return null;
  },

  rebuild: function (ctx) {
    var r = Stock.computeFromJournal(ctx);
    Stock.writeProjection(ctx, r.levels);
    return { orphans: r.orphans.length, items: Object.keys(r.levels).length };
  },

  writeProjection: function (ctx, levels) {
    var iso = isoNow_(ctx);
    var rows = Object.keys(levels).sort().map(function (id) { return { item_id: id, quantity: levels[id], updated_at: iso }; });
    ctx.store.writeAll('StockLevels', rows);
    Settings.set(ctx, 'projection_movement_rows', ctx.store.rowCount('StockMovements'), 'system');
  },

  /**
   * Vérifie qu'aucun stock ne devient négatif. deltas = { item_id: delta }.
   * Lance INSUFFICIENT_STOCK avec le détail des quantités manquantes.
   */
  assertNonNegative: function (ctx, levels, deltas, itemsById, label) {
    var missing = [];
    Object.keys(deltas).forEach(function (id) {
      var avail = levels[id] || 0;
      var after = roundQ_(avail + deltas[id]);
      if (after < 0) {
        var it = itemsById[id] || { name: id, unit: '' };
        missing.push({ item_id: id, name: it.name, unit: it.unit, available: avail, required: roundQ_(-deltas[id]), missing: roundQ_(-after) });
      }
    });
    if (missing.length) {
      var txt = missing.map(function (m) { return m.name + ' (manque ' + m.missing + ' ' + m.unit + ')'; }).join(', ');
      fail_('INSUFFICIENT_STOCK', (label || 'Stock insuffisant') + ' : ' + txt + '.', { missing: missing });
    }
  },

  /** Écriture d'une opération complète (voir ordre en tête de fichier). */
  writeOperation: function (ctx, op) {
    if (op.movements.length) ctx.store.append('StockMovements', op.movements);
    (op.details || []).forEach(function (d) { if (d[1].length) ctx.store.append(d[0], d[1]); });
    ctx.store.append(op.headerTable, [op.header]); // POINT DE VALIDATION
    try {
      var levels = {};
      ctx.store.readAll('StockLevels').forEach(function (r) { levels[r.item_id] = r.quantity; });
      op.movements.forEach(function (m) { levels[m.item_id] = roundQ_((levels[m.item_id] || 0) + m.quantity_delta); });
      Stock.writeProjection(ctx, levels);
    } catch (e) {
      // L'opération est validée ; la projection sera reconstruite au prochain accès.
      if (typeof console !== 'undefined') console.error('Projection non mise à jour : ' + e.message);
    }
  },

  findByIdem: function (ctx, table, key) {
    return ctx.store.readAll(table).filter(function (r) { return r.idempotency_key === key && r.status === STATUS.COMMITTED; })[0] || null;
  },

  movement: function (ctx, rp, session, itemId, delta, type, sourceType, sourceId, reason) {
    return {
      movement_id: newId_(ctx, 'MV'), item_id: itemId, quantity_delta: roundQ_(delta), movement_type: type,
      source_type: sourceType, source_id: sourceId, rp_day: rp.day, rp_month: rp.month,
      actor_user_id: session.user_id, created_at: isoNow_(ctx), reason: reason || ''
    };
  },

  /* ---------------- Ajustement manuel (admin) ---------------- */

  adjust: function (ctx, session, p) {
    var key = idemKey_(p.idempotency_key);
    var prev = Stock.findByIdem(ctx, 'Adjustments', key);
    if (prev) return { adjustment_id: prev.adjustment_id, replayed: true };
    Stock.ensureProjection(ctx);

    var reason = str_(p.reason, 'motif', { max: 200 });
    var items = indexBy_(ctx.store.readAll('Items'), 'item_id');
    var item = items[p.item_id];
    if (!item) fail_('NOT_FOUND', 'Article introuvable.');
    var mode = oneOf_(p.mode || 'delta', ['delta', 'set'], 'mode');
    var levels = Stock.levels(ctx);
    var current = levels[item.item_id] || 0;
    var delta;
    if (mode === 'set') {
      var target = num_(p.value, 'quantité cible', { min: 0, max: LIMITS.MAX_QTY, decimals: item.allow_decimal ? 3 : 0 });
      delta = roundQ_(target - current);
    } else {
      delta = num_(p.value, 'variation', { min: -LIMITS.MAX_QTY, max: LIMITS.MAX_QTY, decimals: item.allow_decimal ? 3 : 0 });
      delta = roundQ_(delta);
    }
    if (delta === 0) fail_('VALIDATION', 'Aucune variation : le stock est déjà à cette valeur.');
    var deltas = {}; deltas[item.item_id] = delta;
    Stock.assertNonNegative(ctx, levels, deltas, items, 'Ajustement impossible');

    var rp = Calendar.current(ctx);
    var id = newId_(ctx, 'AJ');
    var kind = p.kind === ADJ_KIND.INITIAL ? ADJ_KIND.INITIAL : ADJ_KIND.ADJUSTMENT;
    Stock.writeOperation(ctx, {
      movements: [Stock.movement(ctx, rp, session, item.item_id, delta, MOVE.ADJUSTMENT, SOURCE.ADJUSTMENT, id, reason)],
      headerTable: 'Adjustments',
      header: {
        adjustment_id: id, idempotency_key: key, kind: kind, target_type: 'ITEM', target_id: item.item_id,
        reason: reason, rp_day: rp.day, rp_month: rp.month, rp_label: rp.label, actor_user_id: session.user_id,
        created_at: isoNow_(ctx), status: STATUS.COMMITTED
      }
    });
    Audit.log(ctx, session.user_id, 'stock.adjust', 'Item', item.item_id, { adjustment_id: id, from: current, delta: delta, to: roundQ_(current + delta), reason: reason });
    return { adjustment_id: id, item_id: item.item_id, from: current, delta: delta, quantity: roundQ_(current + delta) };
  },

  /* ---------------- Contre-passation (annulation) ---------------- */

  reverse: function (ctx, session, p) {
    var key = idemKey_(p.idempotency_key);
    var prev = Stock.findByIdem(ctx, 'Adjustments', key);
    if (prev) return { adjustment_id: prev.adjustment_id, replayed: true };
    Stock.ensureProjection(ctx);

    var reason = str_(p.reason, 'motif', { max: 200 });
    var targetType = oneOf_(p.target_type, [SOURCE.TRANSACTION, SOURCE.CRAFTING], "type d'opération");
    var table = targetType === SOURCE.TRANSACTION ? 'Transactions' : 'Craftings';
    var idField = targetType === SOURCE.TRANSACTION ? 'transaction_id' : 'crafting_id';
    var target = ctx.store.readAll(table).filter(function (r) { return r[idField] === p.target_id && r.status === STATUS.COMMITTED; })[0];
    if (!target) fail_('NOT_FOUND', 'Opération introuvable.');
    var already = ctx.store.readAll('Adjustments').filter(function (a) { return a.kind === ADJ_KIND.REVERSAL && a.target_id === target[idField] && a.status === STATUS.COMMITTED; })[0];
    if (already) fail_('CONFLICT', 'Cette opération a déjà été annulée (' + already.adjustment_id + ').');

    var original = ctx.store.readAll('StockMovements').filter(function (m) { return m.source_id === target[idField]; });
    var deltas = {};
    original.forEach(function (m) { deltas[m.item_id] = roundQ_((deltas[m.item_id] || 0) - m.quantity_delta); });
    var items = indexBy_(ctx.store.readAll('Items'), 'item_id');
    Stock.assertNonNegative(ctx, Stock.levels(ctx), deltas, items, 'Annulation impossible, le stock deviendrait négatif');

    var rp = Calendar.current(ctx);
    var id = newId_(ctx, 'AN');
    var movements = original.map(function (m) {
      return Stock.movement(ctx, rp, session, m.item_id, -m.quantity_delta, MOVE.REVERSAL, SOURCE.ADJUSTMENT, id, 'Annulation de ' + target[idField] + ' : ' + reason);
    });
    Stock.writeOperation(ctx, {
      movements: movements,
      headerTable: 'Adjustments',
      header: {
        adjustment_id: id, idempotency_key: key, kind: ADJ_KIND.REVERSAL, target_type: targetType, target_id: target[idField],
        reason: reason, rp_day: rp.day, rp_month: rp.month, rp_label: rp.label, actor_user_id: session.user_id,
        created_at: isoNow_(ctx), status: STATUS.COMMITTED
      }
    });
    Audit.log(ctx, session.user_id, 'operation.reverse', targetType, target[idField], { adjustment_id: id, reason: reason });
    return { adjustment_id: id, target_id: target[idField] };
  },

  /* ---------------- Consultation ---------------- */

  itemMovements: function (ctx, session, p) {
    var item = ctx.store.readAll('Items').filter(function (i) { return i.item_id === p.item_id; })[0];
    if (!item) fail_('NOT_FOUND', 'Article introuvable.');
    var users = indexBy_(ctx.store.readAll('Users'), 'user_id');
    var labels = History.sourceLabels(ctx);
    var rows = Stock.committedMovements(ctx)
      .filter(function (m) { return m.item_id === item.item_id; })
      .reverse() // journal append-only : ordre d'insertion = ordre chronologique
      .map(function (m) {
        return {
          movement_id: m.movement_id, quantity_delta: m.quantity_delta, movement_type: m.movement_type,
          source_type: m.source_type, source_id: m.source_id, rp_label: labels[m.source_id] || (m.rp_day + '/' + m.rp_month),
          actor: users[m.actor_user_id] ? users[m.actor_user_id].display_name : m.actor_user_id, reason: m.reason
        };
      });
    var page = paginate_(rows, p.page, LIMITS.PAGE_SIZE);
    return { item_id: item.item_id, movements: page.rows, page: page.page, pages: page.pages, total: page.total };
  }
};

/* ===================== 14_Transactions.gs ===================== */
/**
 * 14_Transactions.gs : transactions mixtes achat/vente.
 *
 * Règles :
 * - Montants calculés côté serveur ; prix copié dans la ligne (snapshot).
 * - Quantités strictement positives ; le sens du mouvement dépend du type de ligne.
 * - Tout ou rien : si un seul article passe en stock négatif, rien n'est écrit.
 * - HYPOTHÈSE : le contrôle porte sur le stock FINAL de chaque article ; un article
 *   acheté dans la même transaction peut donc être revendu dans cette transaction.
 * - Idempotence : une même clé ne produit qu'une seule transaction.
 */

var Transactions = {
  /** Aperçu des totaux (aucune écriture) — sert aussi aux tests de calcul. */
  computeLines: function (ctx, session, lines) {
    if (!Array.isArray(lines) || !lines.length) fail_('VALIDATION', 'La transaction ne contient aucune ligne.');
    if (lines.length > LIMITS.MAX_LINES) fail_('VALIDATION', 'Trop de lignes (' + LIMITS.MAX_LINES + ' maximum).');
    var items = indexBy_(ctx.store.readAll('Items'), 'item_id');
    var allowCustom = session.role === ROLES.ADMIN || bool_(Settings.get(ctx, 'allow_user_custom_price'));
    var purchase = 0, sale = 0;
    var deltas = {};
    var out = lines.map(function (l, i) {
      var n = i + 1;
      l = l || {};
      var item = items[l.item_id];
      if (!item) fail_('VALIDATION', 'Ligne ' + n + ' : article inconnu.');
      if (!item.active) fail_('VALIDATION', 'Ligne ' + n + ' : « ' + item.name + ' » est désactivé.');
      var type = oneOf_(l.operation_type, [OP.PURCHASE, OP.SALE], 'type de la ligne ' + n);
      if (type === OP.SALE && item.is_ingredient) fail_('VALIDATION', 'Ligne ' + n + ' : « ' + item.name + ' » est un ingrédient de l\'alambic, il ne se vend pas.');
      var qty = Stock.validateQty(item, l.quantity, 'quantité (ligne ' + n + ')');
      var catalogPrice = type === OP.PURCHASE ? item.purchase_price : item.sale_price;
      var price = catalogPrice;
      var overridden = false;
      if (l.unit_price !== undefined && l.unit_price !== null && l.unit_price !== '') {
        var asked = roundP_(num_(l.unit_price, 'prix (ligne ' + n + ')', { min: 0, max: LIMITS.MAX_PRICE }));
        if (asked !== roundP_(catalogPrice)) {
          if (!allowCustom) fail_('FORBIDDEN', 'Ligne ' + n + ' : vous ne pouvez pas modifier le prix.');
          price = asked;
          overridden = true;
        }
      }
      var total = roundS_(qty * price); // septimes entiers : chaque ligne s'arrondit au septime le plus proche
      if (type === OP.PURCHASE) purchase += total; else sale += total;
      deltas[item.item_id] = roundQ_((deltas[item.item_id] || 0) + (type === OP.PURCHASE ? qty : -qty));
      return {
        item_id: item.item_id, item_name: item.name, unit: item.unit, operation_type: type, quantity: qty,
        unit_price: price, catalog_price: catalogPrice, price_overridden: overridden, line_total: total
      };
    });
    return { lines: out, purchase_total: purchase, sale_total: sale, net_total: sale - purchase, deltas: deltas, items: items };
  },

  commit: function (ctx, session, p) {
    var key = idemKey_(p.idempotency_key);
    var prev = Stock.findByIdem(ctx, 'Transactions', key);
    if (prev) return Transactions.result(ctx, prev, true);

    Stock.ensureProjection(ctx);
    var counterparty = str_(p.counterparty, 'client / fournisseur', { optional: true, max: 60 });
    var note = str_(p.note, 'note', { optional: true, max: 200 });
    var c = Transactions.computeLines(ctx, session, p.lines);
    var levels = Stock.levels(ctx); // relu sous verrou
    Stock.assertNonNegative(ctx, levels, c.deltas, c.items, 'Stock insuffisant, transaction refusée');

    var rp = Calendar.current(ctx);
    var id = newId_(ctx, 'TX');
    var iso = isoNow_(ctx);
    var lineRows = c.lines.map(function (l) {
      var r = { line_id: newId_(ctx, 'TL'), transaction_id: id };
      for (var k in l) r[k] = l[k];
      return r;
    });
    var movements = c.lines.map(function (l) {
      return Stock.movement(ctx, rp, session, l.item_id, l.operation_type === OP.PURCHASE ? l.quantity : -l.quantity,
        l.operation_type === OP.PURCHASE ? MOVE.PURCHASE : MOVE.SALE, SOURCE.TRANSACTION, id, '');
    });
    var header = {
      transaction_id: id, idempotency_key: key, rp_day: rp.day, rp_month: rp.month, rp_label: rp.label,
      actor_user_id: session.user_id, counterparty: counterparty, note: note, line_count: lineRows.length,
      purchase_total: c.purchase_total, sale_total: c.sale_total, net_total: c.net_total,
      status: STATUS.COMMITTED, created_at: iso
    };
    Stock.writeOperation(ctx, { movements: movements, details: [['TransactionLines', lineRows]], headerTable: 'Transactions', header: header });

    var overrides = lineRows.filter(function (l) { return l.price_overridden; });
    if (overrides.length) {
      Audit.log(ctx, session.user_id, 'transaction.custom_price', 'Transaction', id, overrides.map(function (l) {
        return { item_id: l.item_id, operation_type: l.operation_type, catalog_price: l.catalog_price, unit_price: l.unit_price };
      }));
    }
    return Transactions.result(ctx, header, false);
  },

  result: function (ctx, header, replayed) {
    var lines = ctx.store.readAll('TransactionLines').filter(function (l) { return l.transaction_id === header.transaction_id; });
    var levels = Stock.levels(ctx);
    var after = {};
    lines.forEach(function (l) { after[l.item_id] = levels[l.item_id] || 0; });
    return {
      transaction_id: header.transaction_id, rp_label: header.rp_label, purchase_total: header.purchase_total,
      sale_total: header.sale_total, net_total: header.net_total, line_count: header.line_count,
      lines: lines, stock_after: after, replayed: replayed
    };
  }
};

/* ===================== 15_Alchemy.gs ===================== */
/**
 * 15_Alchemy.gs : recettes et fabrication atomique.
 * Une fabrication consomme tous les ingrédients ET crée le produit fini dans une
 * seule opération (un seul en-tête Craftings). La recette utilisée est figée dans
 * recipe_snapshot pour que l'historique reste exact si la recette change ensuite.
 */

var Alchemy = {
  canUse: function (session, recipe) {
    return !recipe.admin_only || session.role === ROLES.ADMIN;
  },

  list: function (ctx, session, opts) {
    opts = opts || {};
    var items = indexBy_(ctx.store.readAll('Items'), 'item_id');
    var ingr = groupBy_(ctx.store.readAll('RecipeIngredients'), 'recipe_id');
    var levels = Stock.levels(ctx);
    return ctx.store.readAll('Recipes')
      .filter(function (r) { return !r.archived && (opts.includeInactive || (r.active && Alchemy.canUse(session, r))); })
      .map(function (r) {
        var list = (ingr[r.recipe_id] || []).map(function (g) {
          var it = items[g.ingredient_item_id] || { name: '?', unit: '', icon: '' };
          return {
            item_id: g.ingredient_item_id, name: it.name, unit: it.unit, icon: it.icon,
            required_quantity: g.required_quantity, available: levels[g.ingredient_item_id] || 0
          };
        });
        var max = list.length ? Infinity : 0;
        list.forEach(function (g) { max = Math.min(max, Math.floor(roundQ_(g.available / g.required_quantity) + 1e-9)); });
        var out = items[r.output_item_id] || { name: '?', unit: '', icon: '', sale_price: 0 };
        // Coût des ingrédients (prix d'achat) d'UNE unité produite, à comparer au prix de vente.
        var cost = list.reduce(function (t, g) { return t + g.required_quantity * ((items[g.item_id] || {}).purchase_price || 0); }, 0);
        return {
          recipe_id: r.recipe_id, name: r.name, description: r.description, icon: r.icon || out.icon,
          active: r.active, admin_only: r.admin_only,
          output_item_id: r.output_item_id, output_name: out.name, output_unit: out.unit, output_icon: out.icon,
          output_quantity: r.output_quantity, output_stock: levels[r.output_item_id] || 0,
          ingredients: list, max_craftable: Math.max(0, max),
          craft_cost: roundS_(cost), unit_cost: r.output_quantity > 0 ? roundP_(roundS_(cost) / r.output_quantity) : 0,
          sale_price: out.sale_price || 0, price_lot: out.price_lot || 1
        };
      })
      .sort(function (a, b) { return a.name.localeCompare(b.name); });
  },

  craft: function (ctx, session, p) {
    var key = idemKey_(p.idempotency_key);
    var prev = Stock.findByIdem(ctx, 'Craftings', key);
    if (prev) return Alchemy.result(ctx, prev, true);
    Stock.ensureProjection(ctx);

    var recipe = ctx.store.readAll('Recipes').filter(function (r) { return r.recipe_id === p.recipe_id; })[0];
    if (!recipe || !recipe.active) fail_('NOT_FOUND', 'Recette introuvable ou inactive.');
    if (!Alchemy.canUse(session, recipe)) fail_('FORBIDDEN', 'Cette recette est réservée au gérant.');
    var count = num_(p.craft_count, 'nombre de fabrications', { integer: true, min: 1, max: LIMITS.MAX_CRAFT_COUNT });
    var items = indexBy_(ctx.store.readAll('Items'), 'item_id');
    var output = items[recipe.output_item_id];
    if (!output) fail_('CONFLICT', 'Le produit de cette recette n\'existe plus dans le catalogue.');
    var ingredients = ctx.store.readAll('RecipeIngredients').filter(function (g) { return g.recipe_id === recipe.recipe_id; });
    if (!ingredients.length) fail_('CONFLICT', 'Cette recette ne contient aucun ingrédient.');

    var deltas = {};
    ingredients.forEach(function (g) {
      deltas[g.ingredient_item_id] = roundQ_((deltas[g.ingredient_item_id] || 0) - g.required_quantity * count);
    });
    var produced = roundQ_(recipe.output_quantity * count);
    var levels = Stock.levels(ctx); // relu sous verrou
    // Contrôle sur les ingrédients seuls : le produit fabriqué ne peut pas servir d'ingrédient à lui-même.
    Stock.assertNonNegative(ctx, levels, deltas, items, 'Ingrédients insuffisants');

    var rp = Calendar.current(ctx);
    var id = newId_(ctx, 'FA');
    var movements = ingredients.map(function (g) {
      return Stock.movement(ctx, rp, session, g.ingredient_item_id, -g.required_quantity * count, MOVE.CRAFT_CONSUME, SOURCE.CRAFTING, id, recipe.name);
    });
    movements.push(Stock.movement(ctx, rp, session, output.item_id, produced, MOVE.CRAFT_PRODUCE, SOURCE.CRAFTING, id, recipe.name));

    var snapshot = {
      name: recipe.name, output_item_id: output.item_id, output_name: output.name, output_quantity: recipe.output_quantity,
      ingredients: ingredients.map(function (g) {
        var it = items[g.ingredient_item_id] || {};
        return { item_id: g.ingredient_item_id, name: it.name, unit: it.unit, required_quantity: g.required_quantity };
      })
    };
    var header = {
      crafting_id: id, idempotency_key: key, recipe_id: recipe.recipe_id, recipe_name: recipe.name,
      recipe_snapshot: snapshot, craft_count: count, output_item_id: output.item_id, output_quantity: produced,
      rp_day: rp.day, rp_month: rp.month, rp_label: rp.label, actor_user_id: session.user_id,
      created_at: isoNow_(ctx), status: STATUS.COMMITTED
    };
    Stock.writeOperation(ctx, { movements: movements, headerTable: 'Craftings', header: header });
    return Alchemy.result(ctx, header, false);
  },

  result: function (ctx, header, replayed) {
    var levels = Stock.levels(ctx);
    var snap = header.recipe_snapshot || { ingredients: [] };
    return {
      crafting_id: header.crafting_id, recipe_name: header.recipe_name, craft_count: header.craft_count,
      output_item_id: header.output_item_id, output_name: snap.output_name, output_quantity: header.output_quantity,
      output_stock: levels[header.output_item_id] || 0, rp_label: header.rp_label,
      consumed: snap.ingredients.map(function (g) {
        return { item_id: g.item_id, name: g.name, unit: g.unit, quantity: roundQ_(g.required_quantity * header.craft_count), stock_after: levels[g.item_id] || 0 };
      }),
      replayed: replayed
    };
  },

  /* ---------------- Administration des recettes ---------------- */

  validate: function (ctx, p, existing) {
    var e = existing || {};
    function pick(k) { return p[k] !== undefined ? p[k] : e[k]; }
    var items = indexBy_(ctx.store.readAll('Items'), 'item_id');
    var output = items[pick('output_item_id')];
    if (!output || output.archived) fail_('VALIDATION', 'Produit résultant invalide.');
    var data = {
      name: str_(pick('name'), 'nom', { max: 60 }),
      output_item_id: output.item_id,
      output_quantity: Stock.validateQty(output, pick('output_quantity'), 'quantité produite'),
      admin_only: bool_(pick('admin_only')),
      active: pick('active') === undefined ? true : bool_(pick('active')),
      description: str_(pick('description'), 'description', { optional: true, max: 300 }),
      icon: str_(pick('icon'), 'icône', { optional: true, max: 8 })
    };
    var ing = p.ingredients;
    if (!Array.isArray(ing) || !ing.length) fail_('VALIDATION', 'Ajoutez au moins un ingrédient.');
    if (ing.length > 20) fail_('VALIDATION', '20 ingrédients maximum.');
    var seen = {};
    var ingredients = ing.map(function (g, i) {
      var it = items[g && g.item_id];
      if (!it || it.archived) fail_('VALIDATION', 'Ingrédient ' + (i + 1) + ' invalide.');
      if (it.item_id === output.item_id) fail_('VALIDATION', 'Le produit ne peut pas être son propre ingrédient.');
      if (seen[it.item_id]) fail_('VALIDATION', 'Ingrédient en double : ' + it.name);
      seen[it.item_id] = true;
      return { item_id: it.item_id, required_quantity: Stock.validateQty(it, g.required_quantity, 'quantité de ' + it.name) };
    });
    return { data: data, ingredients: ingredients };
  },

  saveIngredients: function (ctx, recipeId, ingredients) {
    ctx.store.deleteWhere('RecipeIngredients', 'recipe_id', recipeId);
    ctx.store.append('RecipeIngredients', ingredients.map(function (g) {
      return { recipe_ingredient_id: newId_(ctx, 'RI'), recipe_id: recipeId, ingredient_item_id: g.item_id, required_quantity: g.required_quantity };
    }));
  },

  /**
   * Import de recettes décrites par noms d'articles :
   * { name, output, output_quantity, ingredients: [{ name, quantity }], description, admin_only }.
   * Les recettes dont le nom existe déjà sont ignorées.
   */
  importBatch: function (ctx, session, p) {
    var list = p.recipes;
    if (!Array.isArray(list) || !list.length) fail_('VALIDATION', 'Lot vide.');
    if (list.length > LIMITS.MAX_IMPORT_BATCH) fail_('VALIDATION', 'Lot trop grand.');
    var byName = {};
    ctx.store.readAll('Items').forEach(function (i) { if (!i.archived) byName[i.name.toLowerCase()] = i; });
    var existing = {};
    ctx.store.readAll('Recipes').forEach(function (r) { if (!r.archived) existing[r.name.toLowerCase()] = true; });
    var created = 0, skipped = 0, errors = [];
    list.forEach(function (r) {
      r = r || {};
      var label = String(r.name || '?').slice(0, 60);
      try {
        if (existing[String(r.name || '').trim().toLowerCase()]) { skipped++; return; }
        var out = byName[String(r.output || '').toLowerCase()];
        if (!out) fail_('VALIDATION', 'Produit inconnu : ' + r.output);
        var ings = (r.ingredients || []).map(function (g) {
          var it = byName[String(g && g.name || '').toLowerCase()];
          if (!it) fail_('VALIDATION', 'Ingrédient inconnu : ' + (g && g.name));
          return { item_id: it.item_id, required_quantity: g.quantity };
        });
        Alchemy.create(ctx, session, {
          name: r.name, output_item_id: out.item_id, output_quantity: r.output_quantity || 1, ingredients: ings,
          description: r.description || '', admin_only: !!r.admin_only, active: true
        });
        existing[String(r.name).trim().toLowerCase()] = true;
        created++;
      } catch (e) {
        if (!e.appCode) throw e;
        errors.push({ name: label, message: e.message });
      }
    });
    return { created: created, skipped: skipped, errors: errors };
  },

  create: function (ctx, session, p) {
    var v = Alchemy.validate(ctx, p, null);
    if (ctx.store.readAll('Recipes').some(function (r) { return !r.archived && r.name.toLowerCase() === v.data.name.toLowerCase(); })) fail_('CONFLICT', 'Une recette porte déjà ce nom.');
    v.data.recipe_id = newId_(ctx, 'RC');
    v.data.updated_at = isoNow_(ctx);
    ctx.store.append('Recipes', [v.data]);
    Alchemy.saveIngredients(ctx, v.data.recipe_id, v.ingredients);
    Audit.log(ctx, session.user_id, 'recipe.create', 'Recipe', v.data.recipe_id, { recipe: v.data, ingredients: v.ingredients });
    return { recipe_id: v.data.recipe_id };
  },

  update: function (ctx, session, p) {
    var recipes = ctx.store.readAll('Recipes');
    var r = recipes.filter(function (x) { return x.recipe_id === p.recipe_id; })[0];
    if (!r) fail_('NOT_FOUND', 'Recette introuvable.');
    var v = Alchemy.validate(ctx, p, r);
    if (recipes.some(function (x) { return !x.archived && x.recipe_id !== r.recipe_id && x.name.toLowerCase() === v.data.name.toLowerCase(); })) fail_('CONFLICT', 'Une recette porte déjà ce nom.');
    v.data.updated_at = isoNow_(ctx);
    ctx.store.updateWhere('Recipes', 'recipe_id', r.recipe_id, v.data);
    Alchemy.saveIngredients(ctx, r.recipe_id, v.ingredients);
    Audit.log(ctx, session.user_id, 'recipe.update', 'Recipe', r.recipe_id, { recipe: v.data, ingredients: v.ingredients });
    return true;
  }
};

/* ===================== 16_History.gs ===================== */
/**
 * 16_History.gs : historique unifié (transactions, fabrications, ajustements,
 * annulations), détail d'une opération et tableau de bord.
 */

var History = {
  sourceLabels: function (ctx) {
    var out = {};
    ctx.store.readAll('Transactions').forEach(function (r) { out[r.transaction_id] = r.rp_label; });
    ctx.store.readAll('Craftings').forEach(function (r) { out[r.crafting_id] = r.rp_label; });
    ctx.store.readAll('Adjustments').forEach(function (r) { out[r.adjustment_id] = r.rp_label; });
    return out;
  },

  reversals: function (ctx) {
    var out = {};
    ctx.store.readAll('Adjustments').forEach(function (a) {
      if (a.kind === ADJ_KIND.REVERSAL && a.status === STATUS.COMMITTED) out[a.target_id] = a.adjustment_id;
    });
    return out;
  },

  /** Toutes les opérations validées, normalisées, de la plus récente à la plus ancienne. */
  allOperations: function (ctx) {
    var users = indexBy_(ctx.store.readAll('Users'), 'user_id');
    var items = indexBy_(ctx.store.readAll('Items'), 'item_id');
    var rev = History.reversals(ctx);
    var linesByTx = groupBy_(ctx.store.readAll('TransactionLines'), 'transaction_id');
    function actor(id) { return users[id] ? users[id].display_name : id; }
    var ops = [];
    var seq = 0;

    ctx.store.readAll('Transactions').forEach(function (t) {
      if (t.status !== STATUS.COMMITTED) return;
      var lines = linesByTx[t.transaction_id] || [];
      var first = lines[0];
      var title = first ? (first.operation_type === OP.PURCHASE ? 'Achat' : 'Vente') + ' · ' + first.item_name + ' ×' + first.quantity : 'Transaction';
      if (lines.length > 1) title += ' + ' + (lines.length - 1) + ' ligne' + (lines.length > 2 ? 's' : '');
      ops.push({
        kind: 'transaction', id: t.transaction_id, title: title, rp_day: t.rp_day, rp_month: t.rp_month, rp_label: t.rp_label,
        created_at: t.created_at, actor_id: t.actor_user_id, actor: actor(t.actor_user_id), counterparty: t.counterparty,
        purchase_total: t.purchase_total, sale_total: t.sale_total, net_total: t.net_total, line_count: t.line_count,
        reversed_by: rev[t.transaction_id] || null, _seq: seq++
      });
    });
    ctx.store.readAll('Craftings').forEach(function (c) {
      if (c.status !== STATUS.COMMITTED) return;
      var out = items[c.output_item_id];
      ops.push({
        kind: 'crafting', id: c.crafting_id, title: 'Alchimie · ' + c.recipe_name + ' ×' + c.craft_count,
        subtitle: '+' + c.output_quantity + ' ' + (out ? out.name : ''),
        rp_day: c.rp_day, rp_month: c.rp_month, rp_label: c.rp_label, created_at: c.created_at,
        actor_id: c.actor_user_id, actor: actor(c.actor_user_id), reversed_by: rev[c.crafting_id] || null, _seq: seq++
      });
    });
    ctx.store.readAll('Adjustments').forEach(function (a) {
      if (a.status !== STATUS.COMMITTED) return;
      var kind = a.kind === ADJ_KIND.REVERSAL ? 'reversal' : 'adjustment';
      var title;
      if (a.kind === ADJ_KIND.REVERSAL) title = 'Annulation · ' + a.target_id;
      else if (a.target_type === 'IMPORT') title = a.reason || 'Inventaire initial';
      else {
        var it = items[a.target_id];
        title = (a.kind === ADJ_KIND.INITIAL ? 'Stock initial · ' : 'Ajustement · ') + (it ? it.name : a.target_id);
      }
      ops.push({
        kind: kind, id: a.adjustment_id, title: title, subtitle: a.reason, target_id: a.target_id,
        rp_day: a.rp_day, rp_month: a.rp_month, rp_label: a.rp_label, created_at: a.created_at,
        actor_id: a.actor_user_id, actor: actor(a.actor_user_id), _seq: seq++
      });
    });
    ops.sort(function (x, y) {
      if (x.created_at !== y.created_at) return x.created_at < y.created_at ? 1 : -1;
      return y._seq - x._seq;
    });
    return ops;
  },

  scopeFor: function (ctx, session) {
    return session.role !== ROLES.ADMIN && Settings.get(ctx, 'user_history_scope') === 'own' ? 'own' : 'all';
  },

  list: function (ctx, session, f) {
    f = f || {};
    var ops = History.allOperations(ctx);
    if (History.scopeFor(ctx, session) === 'own') ops = ops.filter(function (o) { return o.actor_id === session.user_id; });
    if (f.type) ops = ops.filter(function (o) { return o.kind === f.type; });
    if (f.rp_month) ops = ops.filter(function (o) { return o.rp_month === Number(f.rp_month); });
    if (f.rp_day) ops = ops.filter(function (o) { return o.rp_day === Number(f.rp_day); });
    if (f.user_id) ops = ops.filter(function (o) { return o.actor_id === f.user_id; });
    if (f.item_id || f.category) {
      var items = indexBy_(ctx.store.readAll('Items'), 'item_id');
      var bySource = {};
      ctx.store.readAll('StockMovements').forEach(function (m) {
        var ok = (!f.item_id || m.item_id === f.item_id) && (!f.category || (items[m.item_id] && items[m.item_id].category === f.category));
        if (ok) bySource[m.source_id] = true;
      });
      ops = ops.filter(function (o) { return bySource[o.id]; });
    }
    if (f.q) {
      var q = String(f.q).trim().toUpperCase();
      ops = ops.filter(function (o) {
        return o.id.toUpperCase().indexOf(q) !== -1 || (o.counterparty && o.counterparty.toUpperCase().indexOf(q) !== -1) ||
          (o.target_id && o.target_id.toUpperCase().indexOf(q) !== -1);
      });
    }
    var purchase = 0, sale = 0;
    ops.forEach(function (o) {
      if (o.kind === 'transaction' && !o.reversed_by) { purchase = round2_(purchase + o.purchase_total); sale = round2_(sale + o.sale_total); }
    });
    var page = paginate_(ops, f.page, LIMITS.PAGE_SIZE);
    page.rows.forEach(function (o) { delete o._seq; });
    return {
      operations: page.rows, page: page.page, pages: page.pages, total: page.total,
      totals: { purchase_total: purchase, sale_total: sale, net_total: round2_(sale - purchase) }
    };
  },

  get: function (ctx, session, p) {
    var id = str_(p.id, 'identifiant', { max: 40 });
    var op = History.allOperations(ctx).filter(function (o) { return o.id === id; })[0];
    if (!op) fail_('NOT_FOUND', 'Opération introuvable.');
    if (History.scopeFor(ctx, session) === 'own' && op.actor_id !== session.user_id) fail_('FORBIDDEN', 'Accès refusé.');
    delete op._seq;
    var items = indexBy_(ctx.store.readAll('Items'), 'item_id');
    op.movements = ctx.store.readAll('StockMovements')
      .filter(function (m) { return m.source_id === id; })
      .map(function (m) {
        var it = items[m.item_id] || {};
        return { item_id: m.item_id, name: it.name || m.item_id, unit: it.unit || '', icon: it.icon || '', quantity_delta: m.quantity_delta, movement_type: m.movement_type };
      });
    if (op.kind === 'transaction') {
      op.lines = ctx.store.readAll('TransactionLines').filter(function (l) { return l.transaction_id === id; })
        .map(function (l) { l.icon = items[l.item_id] ? items[l.item_id].icon : ''; return l; });
      var t = ctx.store.readAll('Transactions').filter(function (x) { return x.transaction_id === id; })[0];
      op.note = t.note;
    }
    if (op.kind === 'crafting') {
      op.recipe_snapshot = ctx.store.readAll('Craftings').filter(function (c) { return c.crafting_id === id; })[0].recipe_snapshot;
    }
    var rr = Settings.get(ctx, 'reversal_role');
    op.can_reverse = (op.kind === 'transaction' || op.kind === 'crafting') && !op.reversed_by &&
      (session.role === ROLES.ADMIN || rr === ROLES.USER);
    return op;
  },

  dashboard: function (ctx, session) {
    var rp = Calendar.current(ctx);
    var ops = History.allOperations(ctx);
    var day = { purchase_total: 0, sale_total: 0, net_total: 0, count: 0 };
    var all = { purchase_total: 0, sale_total: 0, net_total: 0, count: 0 };
    ops.forEach(function (o) {
      if (o.kind !== 'transaction' || o.reversed_by) return;
      [all].concat(o.rp_day === rp.day && o.rp_month === rp.month ? [day] : []).forEach(function (acc) {
        acc.purchase_total = round2_(acc.purchase_total + o.purchase_total);
        acc.sale_total = round2_(acc.sale_total + o.sale_total);
        acc.count++;
      });
    });
    day.net_total = round2_(day.sale_total - day.purchase_total);
    all.net_total = round2_(all.sale_total - all.purchase_total);
    var alerts = Catalog.list(ctx).filter(function (i) { return i.status === 'low' || i.status === 'out'; })
      .sort(function (a, b) { return (a.status === 'out' ? 0 : 1) - (b.status === 'out' ? 0 : 1) || a.name.localeCompare(b.name); });
    var visible = History.scopeFor(ctx, session) === 'own' ? ops.filter(function (o) { return o.actor_id === session.user_id; }) : ops;
    var recent = visible.slice(0, 6).map(function (o) { delete o._seq; return o; });
    return { rp: { day: rp.day, month: rp.month, label: rp.label }, today: day, overall: all, alerts: alerts, recent: recent };
  }
};

/* ===================== 17_Admin.gs ===================== */
/**
 * 17_Admin.gs : paramètres, diagnostic, réconciliation, export, sauvegarde, audit.
 */

var Admin = {
  updateSettings: function (ctx, session, p) {
    var changes = {};
    if (p.shop_name !== undefined) changes.shop_name = str_(p.shop_name, "nom de l'établissement", { max: 60 });
    if (p.allow_user_custom_price !== undefined) changes.allow_user_custom_price = bool_(p.allow_user_custom_price) ? 'true' : 'false';
    if (p.reversal_role !== undefined) changes.reversal_role = oneOf_(p.reversal_role, [ROLES.ADMIN, ROLES.USER], "rôle d'annulation");
    if (p.user_history_scope !== undefined) changes.user_history_scope = oneOf_(p.user_history_scope, ['all', 'own'], "portée de l'historique");
    if (p.session_idle_minutes !== undefined) changes.session_idle_minutes = String(num_(p.session_idle_minutes, "délai d'inactivité", { integer: true, min: 5, max: 360 }));
    if (p.session_max_hours !== undefined) changes.session_max_hours = String(num_(p.session_max_hours, 'durée maximale de session', { integer: true, min: 1, max: 24 }));
    var before = Settings.getAll(ctx);
    var diff = {};
    Object.keys(changes).forEach(function (k) {
      if (before[k] !== changes[k]) { Settings.set(ctx, k, changes[k], session.user_id); diff[k] = { from: before[k], to: changes[k] }; }
    });
    if (Object.keys(diff).length) Audit.log(ctx, session.user_id, 'settings.update', 'Settings', 'general', diff);
    return Settings.publicView(ctx);
  },

  diagnostics: function (ctx) {
    var fresh = Stock.projectionIsFresh(ctx);
    var journal = Stock.computeFromJournal(ctx);
    var projection = {};
    ctx.store.readAll('StockLevels').forEach(function (r) { projection[r.item_id] = r.quantity; });
    var items = indexBy_(ctx.store.readAll('Items'), 'item_id');
    var ids = {};
    Object.keys(journal.levels).concat(Object.keys(projection)).forEach(function (id) { ids[id] = true; });
    var diffs = [];
    var negatives = [];
    Object.keys(ids).forEach(function (id) {
      var j = journal.levels[id] || 0, pr = projection[id] || 0;
      if (j !== pr) diffs.push({ item_id: id, name: items[id] ? items[id].name : id, journal: j, projection: pr });
      if (j < 0) negatives.push({ item_id: id, name: items[id] ? items[id].name : id, quantity: j });
    });
    var unknown = Object.keys(journal.levels).filter(function (id) { return !items[id]; });
    return {
      app_version: APP_VERSION, schema_version: Settings.get(ctx, 'schema_version'), env: ctx.env,
      projection_fresh: fresh, projection_diffs: diffs, orphan_movements: journal.orphans.length,
      negative_stocks: negatives, unknown_items_in_journal: unknown,
      counts: {
        items: Object.keys(items).length, movements: ctx.store.rowCount('StockMovements'),
        transactions: ctx.store.rowCount('Transactions'), craftings: ctx.store.rowCount('Craftings'),
        adjustments: ctx.store.rowCount('Adjustments'), audit: ctx.store.rowCount('AuditLog')
      },
      healthy: diffs.length === 0 && negatives.length === 0 && unknown.length === 0
    };
  },

  rebuild: function (ctx, session) {
    var r = Stock.rebuild(ctx);
    Audit.log(ctx, session.user_id, 'stock.rebuild_projection', 'StockLevels', '', r);
    return r;
  },

  exportAll: function (ctx, session) {
    var out = { exported_at: isoNow_(ctx), app_version: APP_VERSION, tables: {} };
    Object.keys(SCHEMA).forEach(function (t) {
      var rows = ctx.store.readAll(t);
      if (t === 'Users') rows = rows.map(function (u) { delete u.pin_hash; delete u.pin_salt; return u; });
      out.tables[t] = rows;
    });
    Audit.log(ctx, session.user_id, 'admin.export', 'Database', '', null);
    return out;
  },

  backup: function (ctx, session) {
    if (!ctx.backup) fail_('UNSUPPORTED', 'Sauvegarde Drive indisponible dans ce mode.');
    var rp = Calendar.current(ctx);
    var r = ctx.backup(isoNow_(ctx).slice(0, 16).replace('T', ' ') + ' (' + rp.label + ')');
    Audit.log(ctx, session.user_id, 'admin.backup', 'Database', r.id, { name: r.name });
    return { name: r.name };
  },

  auditList: function (ctx, session, p) {
    var users = indexBy_(ctx.store.readAll('Users'), 'user_id');
    var rows = ctx.store.readAll('AuditLog').reverse().map(function (a) {
      a.actor = users[a.actor_user_id] ? users[a.actor_user_id].display_name : a.actor_user_id;
      return a;
    });
    var page = paginate_(rows, p.page, LIMITS.PAGE_SIZE);
    return { entries: page.rows, page: page.page, pages: page.pages, total: page.total };
  }
};

/* ===================== 18_Accounts.gs ===================== */
/**
 * 18_Accounts.gs : comptes de la boutique — charges fixes, commissions, arrêtés.
 *
 * Bilan à la SEMAINE : tout ce qui a été validé depuis le bilan précédent. Le gérant
 * « clôture la semaine » (7 jours du calendrier de Tamriel) : le bilan est figé dans
 * Closings et une nouvelle semaine commence. Les charges fixes sont des montants par
 * semaine ; si la clôture couvre plusieurs semaines (oubli), elles sont comptées
 * autant de fois (nombre de semaines calculé sur le calendrier, modifiable).
 * Tous les montants sont en septimes entiers (pas de centimes en Bordeciel).
 *
 * Calcul du bilan d'une période (opérations annulées exclues) :
 *   Ventes, Achats                     : totaux des transactions
 *   Créations                          : valeur au prix de vente des produits fabriqués
 *   Charges fixes                      : montant hebdomadaire × nombre de semaines
 *   Commissions sur ventes / créations : taux × ventes (ou créations) de la personne désignée
 *                                        (de toute la boutique si personne n'est désigné)
 *   Plus-value générale                = Ventes − Achats − Charges fixes − Commissions sur ventes/créations
 *   Commissions sur la plus-value      : taux × plus-value (rien si la plus-value est négative)
 *   Résultat de la boutique            = Plus-value générale − Commissions sur la plus-value
 */

var Accounts = {
  validateCharge: function (ctx, p, existing) {
    var e = existing || {};
    function pick(k) { return p[k] !== undefined ? p[k] : e[k]; }
    var kind = oneOf_(pick('kind'), [CHARGE_KIND.FIXED, CHARGE_KIND.COMMISSION], 'type de charge');
    var data = {
      label: str_(pick('label'), 'libellé', { max: 60 }),
      kind: kind,
      amount: 0, rate: 0, base: '', user_id: '',
      active: pick('active') === undefined ? true : bool_(pick('active'))
    };
    if (kind === CHARGE_KIND.FIXED) {
      data.amount = num_(pick('amount'), 'montant par semaine', { integer: true, min: 0, max: LIMITS.MAX_PRICE });
    } else {
      data.rate = num_(pick('rate'), 'taux', { min: 0, max: 100, decimals: 2 });
      data.base = oneOf_(pick('base'), [CHARGE_BASE.SALES, CHARGE_BASE.CRAFTS, CHARGE_BASE.PROFIT], 'base de la commission');
      var uid = pick('user_id') || '';
      if (uid) {
        var u = ctx.store.readAll('Users').filter(function (x) { return x.user_id === uid; })[0];
        if (!u) fail_('VALIDATION', 'Bénéficiaire inconnu.');
        data.user_id = uid;
      }
    }
    return data;
  },

  listCharges: function (ctx) {
    var users = indexBy_(ctx.store.readAll('Users'), 'user_id');
    return ctx.store.readAll('Charges').map(function (c) {
      var o = {};
      for (var k in c) o[k] = c[k];
      o.user_name = c.user_id && users[c.user_id] ? users[c.user_id].display_name : '';
      return o;
    }).sort(function (a, b) {
      return (a.kind === b.kind ? 0 : a.kind === CHARGE_KIND.FIXED ? -1 : 1) || a.label.localeCompare(b.label);
    });
  },

  createCharge: function (ctx, session, p) {
    var data = Accounts.validateCharge(ctx, p, null);
    data.charge_id = newId_(ctx, 'CH');
    data.created_at = data.updated_at = isoNow_(ctx);
    ctx.store.append('Charges', [data]);
    Audit.log(ctx, session.user_id, 'charge.create', 'Charge', data.charge_id, data);
    return data;
  },

  updateCharge: function (ctx, session, p) {
    var c = ctx.store.readAll('Charges').filter(function (x) { return x.charge_id === p.charge_id; })[0];
    if (!c) fail_('NOT_FOUND', 'Charge introuvable.');
    var data = Accounts.validateCharge(ctx, p, c);
    var diff = {};
    for (var k in data) if (data[k] !== c[k]) diff[k] = { from: c[k], to: data[k] };
    data.updated_at = isoNow_(ctx);
    ctx.store.updateWhere('Charges', 'charge_id', c.charge_id, data);
    Audit.log(ctx, session.user_id, 'charge.update', 'Charge', c.charge_id, diff);
    return true;
  },

  closings: function (ctx) {
    return ctx.store.readAll('Closings').filter(function (c) { return c.status === STATUS.COMMITTED; })
      .sort(function (a, b) { return a.period_to < b.period_to ? 1 : a.period_to > b.period_to ? -1 : 0; });
  },

  /** Début de la période ouverte : fin du dernier bilan (exclue), avec sa date de Tamriel. */
  openFrom: function (ctx) {
    var last = Accounts.closings(ctx)[0];
    return last ? { iso: last.period_to, rp: last.rp_to, day: last.rp_to_day, month: last.rp_to_month } : { iso: '', rp: '' };
  },

  /** Jours de Tamriel écoulés depuis le dernier bilan, et semaines correspondantes (au moins 1). */
  span: function (ctx, from) {
    var cur = Calendar.current(ctx);
    var months = cur.months;
    var year = months.reduce(function (t, m) { return t + m.days; }, 0);
    function ord(d, m) { var o = d; for (var i = 0; i < m - 1; i++) o += months[i].days; return o; }
    var start = null, days = null;
    if (from.day && from.month && from.month <= months.length) {
      days = ((ord(cur.day, cur.month) - ord(from.day, from.month)) % year + year) % year;
      var d = from.day + 1, m = from.month;
      if (d > months[m - 1].days) { d = 1; m = m % months.length + 1; }
      start = Calendar.label(months, d, m);
    }
    return { days: days, weeks: days === null ? 1 : Math.max(1, Math.ceil(days / 7)), start_label: start, end_label: cur.label, cur: cur };
  },

  /** Bilan des opérations validées entre from (exclu) et to (inclus), dates ISO ; charges fixes × semaines. */
  summarize: function (ctx, fromIso, toIso, weeks) {
    weeks = weeks || 1;
    var rev = History.reversals(ctx);
    var users = indexBy_(ctx.store.readAll('Users'), 'user_id');
    var items = indexBy_(ctx.store.readAll('Items'), 'item_id');
    function inPeriod(r) { return r.status === STATUS.COMMITTED && !rev[r.transaction_id || r.crafting_id] && r.created_at > fromIso && r.created_at <= toIso; }
    var sales = 0, purchases = 0, crafts = 0, txCount = 0, craftCount = 0;
    var salesBy = {}, craftsBy = {};
    ctx.store.readAll('Transactions').filter(inPeriod).forEach(function (t) {
      sales += roundS_(t.sale_total);
      purchases += roundS_(t.purchase_total);
      salesBy[t.actor_user_id] = (salesBy[t.actor_user_id] || 0) + roundS_(t.sale_total);
      txCount++;
    });
    ctx.store.readAll('Craftings').filter(inPeriod).forEach(function (c) {
      var out = items[c.output_item_id];
      var value = roundS_(c.output_quantity * (out ? out.sale_price : 0));
      crafts += value;
      craftsBy[c.actor_user_id] = (craftsBy[c.actor_user_id] || 0) + value;
      craftCount++;
    });

    var charges = ctx.store.readAll('Charges').filter(function (c) { return c.active; });
    var lines = [];
    function line(c, base, amount) {
      var a = roundS_(amount);
      lines.push({
        charge_id: c.charge_id, label: c.label, kind: c.kind, base: c.base, rate: c.rate, user_id: c.user_id,
        user_name: c.user_id && users[c.user_id] ? users[c.user_id].display_name : '',
        base_amount: base, amount: a, weekly: c.kind === CHARGE_KIND.FIXED ? c.amount : null
      });
      return a;
    }
    var fixed = 0, commissions = 0, profitShares = 0;
    charges.filter(function (c) { return c.kind === CHARGE_KIND.FIXED; }).forEach(function (c) {
      fixed += line(c, null, c.amount * weeks);
    });
    charges.filter(function (c) { return c.kind === CHARGE_KIND.COMMISSION && c.base !== CHARGE_BASE.PROFIT; }).forEach(function (c) {
      var by = c.base === CHARGE_BASE.SALES ? salesBy : craftsBy;
      var base = c.user_id ? (by[c.user_id] || 0) : (c.base === CHARGE_BASE.SALES ? sales : crafts);
      commissions += line(c, base, base * c.rate / 100);
    });
    var profit = sales - purchases - fixed - commissions;
    charges.filter(function (c) { return c.kind === CHARGE_KIND.COMMISSION && c.base === CHARGE_BASE.PROFIT; }).forEach(function (c) {
      profitShares += line(c, profit, Math.max(0, profit) * c.rate / 100);
    });
    return {
      weeks: weeks, sales: sales, purchases: purchases, crafts_value: crafts, transactions: txCount, craftings: craftCount,
      fixed_total: fixed, commissions_total: commissions, profit: profit, profit_shares_total: profitShares,
      result: profit - profitShares, lines: lines
    };
  },

  /** Semaine en cours + charges + bilans précédents (gérance). */
  overview: function (ctx) {
    var from = Accounts.openFrom(ctx);
    var sp = Accounts.span(ctx, from);
    return {
      period: { from_iso: from.iso, from_label: from.rp, start_label: sp.start_label, to_label: sp.end_label, days: sp.days, weeks: sp.weeks },
      summary: Accounts.summarize(ctx, from.iso, isoNow_(ctx), sp.weeks),
      charges: Accounts.listCharges(ctx),
      closings: Accounts.closings(ctx).slice(0, 52).map(function (c) {
        return { closing_id: c.closing_id, label: c.label, rp_from: c.rp_from, rp_to: c.rp_to, weeks: c.weeks || 1, summary: c.summary, created_at: c.created_at };
      })
    };
  },

  /** Résumé pour l'accueil. */
  brief: function (ctx) {
    var from = Accounts.openFrom(ctx);
    var sp = Accounts.span(ctx, from);
    return { from: from, span: sp, summary: Accounts.summarize(ctx, from.iso, isoNow_(ctx), sp.weeks) };
  },

  /** Part revenant à la personne connectée sur la semaine en cours (commissions à son nom). */
  mine: function (ctx, session) {
    var b = Accounts.brief(ctx);
    var lines = b.summary.lines.filter(function (l) { return l.kind === CHARGE_KIND.COMMISSION && l.user_id === session.user_id; });
    return {
      from_label: b.from.rp, start_label: b.span.start_label, lines: lines,
      total: lines.reduce(function (t, l) { return t + l.amount; }, 0)
    };
  },

  /** Clôture de la semaine : fige le bilan de la période ouverte et en commence une nouvelle. */
  close: function (ctx, session, p) {
    var key = idemKey_(p.idempotency_key);
    var prev = ctx.store.readAll('Closings').filter(function (c) { return c.idempotency_key === key; })[0];
    if (prev) return { closing_id: prev.closing_id, summary: prev.summary, replayed: true };
    var from = Accounts.openFrom(ctx);
    var sp = Accounts.span(ctx, from);
    var weeks = num_(p.weeks, 'nombre de semaines', { integer: true, min: 1, max: 52, optional: true, dflt: sp.weeks });
    var to = isoNow_(ctx);
    var summary = Accounts.summarize(ctx, from.iso, to, weeks);
    if (!summary.transactions && !summary.craftings && !p.allow_empty) fail_('CONFLICT', 'Aucune opération depuis le dernier bilan.');
    var dflt = sp.start_label ? 'Semaine du ' + sp.start_label + ' au ' + sp.end_label : 'Semaine jusqu\'au ' + sp.end_label;
    var label = str_(p.label, 'intitulé', { optional: true, max: 60 }) || dflt;
    var row = {
      closing_id: newId_(ctx, 'BI'), idempotency_key: key, label: label, period_from: from.iso, period_to: to,
      rp_from: sp.start_label || '', rp_to: sp.end_label, summary: summary, actor_user_id: session.user_id, created_at: to,
      status: STATUS.COMMITTED, rp_to_day: sp.cur.day, rp_to_month: sp.cur.month, weeks: weeks
    };
    ctx.store.append('Closings', [row]);
    Audit.log(ctx, session.user_id, 'accounts.close', 'Closing', row.closing_id, { label: label, weeks: weeks, result: summary.result, profit: summary.profit });
    return { closing_id: row.closing_id, summary: summary, replayed: false };
  }
};

/* ===================== 19_Pricing.gs ===================== */
/**
 * 19_Pricing.gs : tarifs et marges.
 *
 * Une seule vue pour régler tous les prix : créations (prix de vente, stock d'alerte) et
 * ingrédients (prix d'achat, taille du lot). Pour chaque création, le coût des ingrédients
 * d'une unité produite est calculé d'après sa recette et les prix d'achat :
 *
 *   coût      = Σ (quantité de la recette × prix d'achat unitaire) / quantité produite
 *   marge     = prix de vente − coût
 *   taux      = marge / coût  (en %)
 *   prix conseillé pour une marge visée t % = arrondi au septime supérieur de coût × (1 + t / 100)
 *
 * Les modifications passent par Catalog.update (validation, journal d'audit, cache).
 */

var Pricing = {
  /** Coût des ingrédients d'une unité de chaque création (item_id -> { cost, recipe }). */
  costs: function (ctx, itemsById) {
    var items = itemsById || indexBy_(ctx.store.readAll('Items'), 'item_id');
    var ingr = groupBy_(ctx.store.readAll('RecipeIngredients'), 'recipe_id');
    var out = {};
    ctx.store.readAll('Recipes').forEach(function (r) {
      if (!r.active || !(r.output_quantity > 0) || out[r.output_item_id]) return;
      var lines = (ingr[r.recipe_id] || []).map(function (g) {
        var it = items[g.ingredient_item_id] || {};
        return { item_id: g.ingredient_item_id, name: it.name || '?', quantity: g.required_quantity, unit_price: it.purchase_price || 0 };
      });
      var craft = lines.reduce(function (t, l) { return t + l.quantity * l.unit_price; }, 0);
      out[r.output_item_id] = { cost: roundP_(craft / r.output_quantity), output_quantity: r.output_quantity, ingredients: lines };
    });
    return out;
  },

  suggested: function (cost, pct) {
    return cost > 0 ? Math.ceil(roundP_(cost * (1 + pct / 100)) - 1e-9) : 0;
  },

  /** Vue complète de la page Tarifs. */
  view: function (ctx) {
    var all = ctx.store.readAll('Items').filter(function (i) { return i.active; });
    var byId = indexBy_(all, 'item_id');
    var costs = Pricing.costs(ctx, byId);
    var pct = Number(Settings.get(ctx, 'target_margin_pct')) || 0;
    var products = [], ingredients = [];
    all.forEach(function (it) {
      var lot = it.price_lot || 1;
      var base = { item_id: it.item_id, name: it.name, category: it.category, icon: it.icon, unit: it.unit, image_rev: it.image_rev || '', price_lot: lot };
      if (it.is_ingredient) {
        base.purchase_lot_price = Math.round(it.purchase_price * lot);
        base.purchase_price = it.purchase_price;
        ingredients.push(base);
      } else {
        var c = costs[it.item_id] || null;
        base.sale_lot_price = Math.round(it.sale_price * lot);
        base.sale_price = it.sale_price;
        base.low_stock_threshold = it.low_stock_threshold;
        base.cost = c ? c.cost : null;
        base.recipe = c ? { output_quantity: c.output_quantity, ingredients: c.ingredients.map(function (l) { return { item_id: l.item_id, name: l.name, quantity: l.quantity }; }) } : null;
        base.margin = c ? roundP_(it.sale_price - c.cost) : null;
        base.margin_pct = c && c.cost > 0 ? Math.round((it.sale_price - c.cost) / c.cost * 100) : null;
        base.suggested_price = c ? Pricing.suggested(c.cost, pct) : null;
        products.push(base);
      }
    });
    var byName = function (a, b) { return a.category.localeCompare(b.category) || a.name.localeCompare(b.name); };
    return { target_margin_pct: pct, products: products.sort(byName), ingredients: ingredients.sort(byName) };
  },

  /**
   * Enregistre un lot de changements :
   *   changes = [{ item_id, sale_price_lot?, purchase_price_lot?, price_lot?, low_stock_threshold? }]
   *   target_margin_pct (facultatif)
   * Tout est validé avant la première écriture : une erreur n'enregistre rien.
   */
  update: function (ctx, session, p) {
    var changes = Array.isArray(p.changes) ? p.changes : [];
    if (changes.length > 300) fail_('VALIDATION', 'Trop de changements d\'un coup (300 au plus).');
    var items = indexBy_(ctx.store.readAll('Items'), 'item_id');
    var allowed = ['sale_price_lot', 'purchase_price_lot', 'price_lot', 'low_stock_threshold'];
    var patches = changes.map(function (c, i) {
      var it = c && items[c.item_id];
      if (!it) fail_('VALIDATION', 'Ligne ' + (i + 1) + ' : article introuvable.');
      var patch = { item_id: it.item_id };
      allowed.forEach(function (k) { if (c[k] !== undefined && c[k] !== '') patch[k] = c[k]; });
      // Un nouveau lot sans nouveau prix garde le prix du lot actuel.
      var lot = Number(patch.price_lot || it.price_lot || 1);
      if (patch.sale_price_lot === undefined) patch.sale_price_lot = Math.round(it.sale_price * (it.price_lot || 1));
      if (patch.purchase_price_lot === undefined) patch.purchase_price_lot = Math.round(it.purchase_price * (it.price_lot || 1));
      try { Catalog.validate(patch, it); } catch (e) { if (e.appCode) fail_(e.appCode, '« ' + it.name + ' » : ' + e.message); throw e; }
      patch.price_lot = lot;
      return patch;
    });
    var pct;
    if (p.target_margin_pct !== undefined && p.target_margin_pct !== '') {
      pct = num_(p.target_margin_pct, 'marge visée', { integer: true, min: 0, max: 1000 });
    }
    var n = 0;
    patches.forEach(function (patch) { Catalog.update(ctx, session, patch); n++; });
    if (pct !== undefined && String(pct) !== String(Settings.get(ctx, 'target_margin_pct'))) {
      Settings.set(ctx, 'target_margin_pct', pct, session.user_id);
      Audit.log(ctx, session.user_id, 'pricing.target', 'Setting', 'target_margin_pct', { to: pct });
    }
    return { updated: n, view: Pricing.view(ctx) };
  }
};

/* ===================== 20_Api.gs ===================== */
/**
 * 20_Api.gs : point d'entrée Web App et routeur d'API.
 *
 * Le navigateur n'appelle qu'UNE fonction serveur : api(action, token, payload).
 * Pour chaque action, le routeur vérifie la session, le rôle, puis exécute la
 * logique métier. Les actions d'écriture s'exécutent sous verrou global
 * (LockService) avec relecture complète des données.
 * Réponse : { ok: true, data } ou { ok: false, error: { code, message, details } }.
 */

// Littéral 'ADMIN' (= ROLES.ADMIN) : ROUTES est construit au chargement du fichier,
// et Apps Script ne garantit pas que 00_Config.gs soit chargé avant celui-ci.
function admin_(fn) { return { auth: true, role: 'ADMIN', fn: fn }; }
function adminW_(fn) { return { auth: true, role: 'ADMIN', write: true, fn: fn }; }

/** Accueil, recettes et première page du registre : de quoi afficher chaque écran sans attendre. */
function syncData_(ctx, s) {
  return {
    dashboard: ROUTES['dashboard.get'].fn(ctx, s),
    recipes: Alchemy.list(ctx, s),
    history: History.list(ctx, s, { page: 1 }),
    calendar: Calendar.current(ctx)
  };
}

/** Images dont le téléphone n'a pas la bonne révision. */
function missingImages_(ctx, have) {
  have = have && typeof have === 'object' ? have : {};
  var want = Catalog.list(ctx).filter(function (i) { return i.image_rev && have[i.item_id] !== i.image_rev; }).map(function (i) { return i.item_id; });
  return want.length ? Catalog.images(ctx, { ids: want }) : {};
}

/** Joint la réserve à jour à la réponse d'une écriture : le téléphone n'a pas à la redemander. */
function withCatalog_(ctx, result) {
  if (result && typeof result === 'object' && !Array.isArray(result)) result.catalog = Catalog.list(ctx);
  return result;
}

var ROUTES = {
  // --- Public ---
  'app.bootstrap': { auth: false, fn: function (ctx) {
    var s = Settings.getAll(ctx);
    return { shop_name: s.shop_name, users: Auth.loginList(ctx), rp_label: Calendar.current(ctx).label, app_version: APP_VERSION };
  } },
  'auth.login': { auth: false, write: true, fn: function (ctx, _s, p) { return Auth.login(ctx, p); } },

  // --- Session ---
  'auth.logout': { auth: false, fn: function (ctx, _s, _p, token) { return Auth.logout(ctx, token); } },
  'session.bootstrap': { auth: true, fn: function (ctx, s, p) {
    var cal = Calendar.current(ctx);
    return {
      user: { user_id: s.user_id, display_name: s.display_name, role: s.role },
      settings: Settings.publicView(ctx), calendar: cal, catalog: Catalog.list(ctx), item_types: ITEM_TYPES,
      users: s.role === ROLES.ADMIN || Settings.get(ctx, 'user_history_scope') === 'all' ? Auth.loginList(ctx) : [],
      // Tout ce qu'il faut pour naviguer sans attendre : accueil, recettes, première page du registre,
      // et les images que le téléphone n'a pas déjà (img_revs : révisions qu'il possède).
      sync: syncData_(ctx, s),
      images: missingImages_(ctx, p && p.img_revs)
    };
  } },
  // Synchronisation en un seul aller-retour (au démarrage, puis en tâche de fond).
  'app.sync': { auth: true, fn: function (ctx, s) { var d = syncData_(ctx, s); d.catalog = Catalog.list(ctx); return d; } },
  'app.ping': { auth: true, fn: function () { return { pong: true }; } },
  'auth.changePin': { auth: true, write: true, fn: function (ctx, s, p) { return Auth.changeOwnPin(ctx, s, p); } },

  // --- Utilisateur ---
  'dashboard.get': { auth: true, fn: function (ctx, s) {
    var d = History.dashboard(ctx, s);
    if (s.role === ROLES.ADMIN) {
      var b = Accounts.brief(ctx);
      d.accounts = { from_label: b.from.rp, start_label: b.span.start_label, weeks: b.span.weeks, profit: b.summary.profit, result: b.summary.result, fixed_total: b.summary.fixed_total };
    } else {
      d.mine = Accounts.mine(ctx, s);
    }
    d.shopping = Catalog.shoppingList(ctx);
    return d;
  } },
  'stock.shopping': { auth: true, fn: function (ctx) { return Catalog.shoppingList(ctx); } },
  'suppliers.list': { auth: true, fn: function (ctx) { return Suppliers.list(ctx); } },
  'admin.suppliers.create': adminW_(function (ctx, s, p) { return Suppliers.create(ctx, s, p); }),
  'admin.suppliers.update': adminW_(function (ctx, s, p) { return Suppliers.update(ctx, s, p); }),
  'catalog.list': { auth: true, fn: function (ctx) { return Catalog.list(ctx); } },
  'catalog.images': { auth: true, fn: function (ctx, s, p) { return Catalog.images(ctx, p); } },
  'tx.preview': { auth: true, fn: function (ctx, s, p) {
    var c = Transactions.computeLines(ctx, s, p.lines);
    var warnings = [];
    try { Stock.assertNonNegative(ctx, Stock.levels(ctx), c.deltas, c.items); } catch (e) { if (e.appCode === 'INSUFFICIENT_STOCK') warnings = e.details.missing; else throw e; }
    return { lines: c.lines, purchase_total: c.purchase_total, sale_total: c.sale_total, net_total: c.net_total, missing: warnings };
  } },
  'tx.commit': { auth: true, write: true, fn: function (ctx, s, p) { return withCatalog_(ctx, Transactions.commit(ctx, s, p)); } },
  'stock.movements': { auth: true, fn: function (ctx, s, p) { return Stock.itemMovements(ctx, s, p); } },
  'alchemy.list': { auth: true, fn: function (ctx, s) { return Alchemy.list(ctx, s); } },
  'alchemy.craft': { auth: true, write: true, fn: function (ctx, s, p) { var r = withCatalog_(ctx, Alchemy.craft(ctx, s, p)); r.recipes = Alchemy.list(ctx, s); return r; } },
  'history.list': { auth: true, fn: function (ctx, s, p) { return History.list(ctx, s, p); } },
  'history.get': { auth: true, fn: function (ctx, s, p) { return History.get(ctx, s, p); } },
  'ops.reverse': { auth: true, write: true, role: 'reversal', fn: function (ctx, s, p) { return withCatalog_(ctx, Stock.reverse(ctx, s, p)); } },

  // --- Administration ---
  'stock.adjust': adminW_(function (ctx, s, p) { return withCatalog_(ctx, Stock.adjust(ctx, s, p)); }),
  'admin.users.list': admin_(function (ctx) { return Auth.listUsers(ctx); }),
  'admin.users.create': adminW_(function (ctx, s, p) { return Auth.createUser(ctx, s, p); }),
  'admin.users.update': adminW_(function (ctx, s, p) { return Auth.updateUser(ctx, s, p); }),
  'admin.users.resetPin': adminW_(function (ctx, s, p) { return Auth.resetPin(ctx, s, p); }),
  'admin.items.list': admin_(function (ctx) { return Catalog.list(ctx, { includeInactive: true }); }),
  'admin.items.create': adminW_(function (ctx, s, p) { return Catalog.create(ctx, s, p); }),
  'admin.items.update': adminW_(function (ctx, s, p) { return Catalog.update(ctx, s, p); }),
  'admin.items.delete': adminW_(function (ctx, s, p) { return withCatalog_(ctx, Deletion.item(ctx, s, p)); }),
  'admin.recipes.delete': adminW_(function (ctx, s, p) { return Deletion.recipe(ctx, s, p); }),
  'admin.suppliers.delete': adminW_(function (ctx, s, p) { return Deletion.supplier(ctx, s, p); }),
  'admin.charges.delete': adminW_(function (ctx, s, p) { return Deletion.charge(ctx, s, p); }),
  'admin.items.import': adminW_(function (ctx, s, p) { return Catalog.importBatch(ctx, s, p); }),
  'admin.recipes.list': admin_(function (ctx, s) { return Alchemy.list(ctx, s, { includeInactive: true }); }),
  'admin.recipes.create': adminW_(function (ctx, s, p) { return Alchemy.create(ctx, s, p); }),
  'admin.recipes.update': adminW_(function (ctx, s, p) { return Alchemy.update(ctx, s, p); }),
  'admin.recipes.import': adminW_(function (ctx, s, p) { return Alchemy.importBatch(ctx, s, p); }),
  'admin.prices.get': admin_(function (ctx) { return Pricing.view(ctx); }),
  'admin.prices.update': adminW_(function (ctx, s, p) { return Pricing.update(ctx, s, p); }),
  'admin.accounts.get': admin_(function (ctx) { return Accounts.overview(ctx); }),
  'admin.accounts.close': adminW_(function (ctx, s, p) { return Accounts.close(ctx, s, p); }),
  'admin.charges.create': adminW_(function (ctx, s, p) { return Accounts.createCharge(ctx, s, p); }),
  'admin.charges.update': adminW_(function (ctx, s, p) { return Accounts.updateCharge(ctx, s, p); }),
  'admin.calendar.setDate': adminW_(function (ctx, s, p) { return Calendar.setDate(ctx, s, p); }),
  'admin.calendar.advance': adminW_(function (ctx, s, p) { return Calendar.advance(ctx, s, p); }),
  'admin.calendar.setMonths': adminW_(function (ctx, s, p) { return Calendar.setMonths(ctx, s, p); }),
  'admin.settings.get': admin_(function (ctx) { return Settings.publicView(ctx); }),
  'admin.settings.update': adminW_(function (ctx, s, p) { return Admin.updateSettings(ctx, s, p); }),
  'admin.diagnostics': admin_(function (ctx) { return Admin.diagnostics(ctx); }),
  'admin.rebuild': adminW_(function (ctx, s) { return Admin.rebuild(ctx, s); }),
  'admin.export': admin_(function (ctx, s) { return Admin.exportAll(ctx, s); }),
  'admin.backup': adminW_(function (ctx, s) { return Admin.backup(ctx, s); }),
  'admin.audit.list': admin_(function (ctx, s, p) { return Admin.auditList(ctx, s, p); })
};

/** Exécute une action avec un contexte donné (Apps Script, tests ou démo). */
function handleApi_(ctx, action, token, payload) {
  try {
    var route = Object.prototype.hasOwnProperty.call(ROUTES, action) ? ROUTES[action] : null;
    if (!route) fail_('NOT_FOUND', 'Action inconnue.');
    if (payload === undefined || payload === null) payload = {};
    if (typeof payload !== 'object' || Array.isArray(payload)) fail_('VALIDATION', 'Requête invalide.');
    if (JSON.stringify(payload).length > LIMITS.MAX_PAYLOAD_CHARS) fail_('VALIDATION', 'Requête trop volumineuse.');

    var run = function () {
      var session = null;
      if (route.auth) {
        session = Auth.resolveSession(ctx, token);
        if (route.role === ROLES.ADMIN && session.role !== ROLES.ADMIN) fail_('FORBIDDEN', 'Réservé au gérant.');
        if (route.role === 'reversal' && session.role !== ROLES.ADMIN && Settings.get(ctx, 'reversal_role') !== ROLES.USER) {
          fail_('FORBIDDEN', 'Seul le gérant peut annuler une opération.');
        }
      }
      return route.fn(ctx, session, payload, token);
    };

    var data = route.write
      ? ctx.lock.withLock(function () { ctx.store.refresh(); return run(); })
      : run();
    return { ok: true, data: data };
  } catch (e) {
    if (e && e.appCode) return { ok: false, error: { code: e.appCode, message: e.message, details: e.details || null } };
    if (typeof console !== 'undefined') console.error('Erreur interne [' + action + '] : ' + (e && e.stack || e));
    return { ok: false, error: { code: 'INTERNAL', message: 'Le registre ne répond pas. Réessayez ; si cela persiste, prévenez le gérant.' } };
  }
}

/* ======================= Fonctions exposées ======================= */

/** Web App : sert l'interface. */
function doGet() {
  var t = HtmlService.createTemplateFromFile('Index');
  return t.evaluate()
    .setTitle('La Fiole Poilue — Registre')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

/** Seule fonction métier appelable depuis le navigateur. */
function api(action, token, payload) {
  var t0 = Date.now();
  var ctx;
  try {
    ctx = createGasContext_();
  } catch (e) {
    return { ok: false, error: { code: e.appCode || 'INTERNAL', message: e.message } };
  }
  var res = handleApi_(ctx, String(action || ''), token, payload);
  res.ms = Date.now() - t0; // temps passé sur le serveur (diagnostic de vitesse)
  return res;
}

/** Inclusion de fichiers HTML dans le gabarit (scriptlets). */
function include_(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/* ===================== 21_SheetMenu.gs ===================== */
/**
 * 21_SheetMenu.gs : gestion depuis le tableur (Google Sheets).
 *
 * Menu « La Fiole Poilue » (ajouté à l'ouverture du tableur) :
 *   Préparer la feuille Tarifs -> (re)crée la feuille « Tarifs » à partir du registre
 *   Appliquer les tarifs       -> enregistre dans le registre les prix modifiés dans la feuille
 *
 * La feuille « Tarifs » est une feuille de travail : on y modifie les colonnes en jaune
 * (prix de vente, prix d'achat, lot, stock d'alerte, marge visée) ; le coût des ingrédients,
 * la marge et le prix conseillé se recalculent aussitôt (formules). Rien n'est pris en compte
 * par l'application tant que « Appliquer les tarifs » n'a pas été lancé : l'enregistrement
 * passe par les mêmes contrôles que l'application (septimes entiers, journal d'audit).
 *
 * Les formules sont écrites en syntaxe anglaise (virgules), comme Apps Script l'exige ; le
 * tableur les affiche ensuite dans sa langue.
 *
 * onEdit : une modification faite à la main dans une feuille de données périme aussitôt la
 * copie gardée en cache, pour que l'application relise le tableur.
 */

var PRICE_SHEET = 'Tarifs';
var PRICE_HEADER_ROW = 3;
var PRICE_COLS = ['Article', 'Type', 'Prix de vente', "Prix d'achat", 'Pour (unités)', "Stock d'alerte",
  'Coût des ingrédients', 'Marge', 'Taux de marge', 'Prix conseillé', 'Identifiant'];

function onOpen() {
  try {
    SpreadsheetApp.getUi().createMenu('La Fiole Poilue')
      .addItem('Préparer la feuille Tarifs', 'preparePriceSheet')
      .addItem('Appliquer les tarifs', 'applyPriceSheet')
      .addToUi();
  } catch (e) { /* script non lié à un tableur : fonctions disponibles depuis l'éditeur */ }
}

function onEdit(e) {
  try {
    var name = e && e.range && e.range.getSheet().getName();
    if (name && SCHEMA[name]) CacheService.getScriptCache().remove('g:' + name);
  } catch (err) { /* sans effet sur la modification elle-même */ }
}

function priceSheetSpreadsheet_() {
  var id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Registre non initialisé : lancez setup() d\'abord.');
  return SpreadsheetApp.openById(id);
}

function priceSheetNotify_(msg) {
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert('La Fiole Poilue', msg, SpreadsheetApp.getUi().ButtonSet.OK); } catch (e) { /* depuis l'éditeur */ }
}

/** Lignes de la feuille Tarifs (données + formules), à partir de la vue Pricing. */
function priceSheetRows_(view) {
  var rows = [];
  var first = PRICE_HEADER_ROW + 1;
  var rowOf = {};
  var order = view.products.concat(view.ingredients);
  order.forEach(function (it, i) { rowOf[it.item_id] = first + i; });
  order.forEach(function (it, i) {
    var r = first + i;
    if (it.sale_lot_price !== undefined) {
      var cost = '';
      if (it.recipe && it.recipe.ingredients.length) {
        var parts = it.recipe.ingredients.filter(function (g) { return rowOf[g.item_id]; }).map(function (g) {
          var rr = rowOf[g.item_id];
          return g.quantity + '*D' + rr + '/E' + rr;
        });
        cost = parts.length ? '=(' + parts.join('+') + ')/' + (it.recipe.output_quantity || 1) : '';
      }
      rows.push([it.name, 'Création', it.sale_lot_price, '', it.price_lot, it.low_stock_threshold,
        cost,
        cost ? '=C' + r + '/E' + r + '-G' + r : '',
        cost ? '=IF(G' + r + '=0,"",H' + r + '/G' + r + ')' : '',
        cost ? '=ROUNDUP(G' + r + '*(1+$B$1),0)*E' + r : '',
        it.item_id]);
    } else {
      rows.push([it.name, 'Ingrédient', '', it.purchase_lot_price, it.price_lot, '', '', '', '', '', it.item_id]);
    }
  });
  return rows;
}

/** (Re)crée la feuille Tarifs à partir du registre. */
function preparePriceSheet() {
  var ctx = createGasContext_();
  var view = Pricing.view(ctx);
  var ss = priceSheetSpreadsheet_();
  var sh = ss.getSheetByName(PRICE_SHEET);
  if (sh) sh.clear(); else sh = ss.insertSheet(PRICE_SHEET, 0);
  var rows = priceSheetRows_(view);
  sh.getRange(1, 1, 1, 3).setValues([['Marge visée', view.target_margin_pct / 100, 'Prix conseillé = coût des ingrédients + ce pourcentage du coût']]);
  sh.getRange(1, 2).setNumberFormat('0%').setBackground('#fff2cc');
  sh.getRange(2, 1).setValue('Modifiez les cases jaunes (septimes entiers ; « Pour (unités) » = taille du lot), puis menu La Fiole Poilue > Appliquer les tarifs.');
  sh.getRange(PRICE_HEADER_ROW, 1, 1, PRICE_COLS.length).setValues([PRICE_COLS]).setFontWeight('bold').setBackground('#2b2118').setFontColor('#e8d9b5');
  if (rows.length) {
    var data = sh.getRange(PRICE_HEADER_ROW + 1, 1, rows.length, PRICE_COLS.length);
    data.setValues(rows);
    var nProducts = view.products.length;
    if (nProducts) {
      sh.getRange(PRICE_HEADER_ROW + 1, 3, nProducts, 1).setBackground('#fff2cc');
      sh.getRange(PRICE_HEADER_ROW + 1, 6, nProducts, 1).setBackground('#fff2cc');
    }
    if (view.ingredients.length) {
      sh.getRange(PRICE_HEADER_ROW + 1 + nProducts, 4, view.ingredients.length, 2).setBackground('#fff2cc');
    }
    sh.getRange(PRICE_HEADER_ROW + 1, 7, rows.length, 2).setNumberFormat('0.##');
    sh.getRange(PRICE_HEADER_ROW + 1, 9, rows.length, 1).setNumberFormat('0%');
    sh.getRange(PRICE_HEADER_ROW + 1, 10, rows.length, 1).setNumberFormat('0');
  }
  sh.setFrozenRows(PRICE_HEADER_ROW);
  sh.hideColumns(PRICE_COLS.length);
  sh.autoResizeColumns(1, PRICE_COLS.length - 1);
  ss.setActiveSheet(sh);
  priceSheetNotify_('Feuille « Tarifs » prête : ' + view.products.length + ' créations, ' + view.ingredients.length + ' ingrédients.');
}

/** Enregistre dans le registre les prix modifiés dans la feuille Tarifs. */
function applyPriceSheet() {
  var ss = priceSheetSpreadsheet_();
  var sh = ss.getSheetByName(PRICE_SHEET);
  if (!sh) { priceSheetNotify_('La feuille « Tarifs » n\'existe pas : menu La Fiole Poilue > Préparer la feuille Tarifs.'); return; }
  var last = sh.getLastRow();
  var values = last > PRICE_HEADER_ROW ? sh.getRange(PRICE_HEADER_ROW + 1, 1, last - PRICE_HEADER_ROW, PRICE_COLS.length).getValues() : [];
  var pct = Math.round(Number(sh.getRange(1, 2).getValue()) * 100);
  var ctx = createGasContext_();
  var result = ctx.lock.withLock(function () {
    ctx.store.refresh();
    var admin = ctx.store.readAll('Users').filter(function (u) { return u.role === ROLES.ADMIN && u.active; })[0];
    if (!admin) fail_('NOT_INITIALIZED', 'Aucun gérant actif.');
    var changes = priceSheetChanges_(Pricing.view(ctx), values);
    return Pricing.update(ctx, { user_id: admin.user_id, role: ROLES.ADMIN }, { changes: changes, target_margin_pct: isFinite(pct) ? pct : undefined });
  });
  preparePriceSheet();
  priceSheetNotify_(result.updated ? result.updated + ' article(s) mis à jour dans le registre.' : 'Aucun prix modifié.');
}

/** Compare la feuille au registre : uniquement les valeurs réellement changées. */
function priceSheetChanges_(view, values) {
  var byId = {};
  view.products.concat(view.ingredients).forEach(function (it) { byId[it.item_id] = it; });
  var changes = [];
  values.forEach(function (row, i) {
    var it = byId[String(row[10] || '')];
    if (!it) return;
    var line = 'Ligne ' + (PRICE_HEADER_ROW + 1 + i) + ' (' + it.name + ')';
    function n(v, label) {
      if (v === '' || v === null) fail_('VALIDATION', line + ' : ' + label + ' manquant.');
      var x = Number(v);
      if (!isFinite(x)) fail_('VALIDATION', line + ' : ' + label + ' n\'est pas un nombre.');
      return x;
    }
    var c = { item_id: it.item_id };
    var lot = n(row[4], 'Pour (unités)');
    if (lot !== it.price_lot) c.price_lot = lot;
    if (it.sale_lot_price !== undefined) {
      var sale = n(row[2], 'Prix de vente');
      if (sale !== it.sale_lot_price || c.price_lot !== undefined) c.sale_price_lot = sale;
      var alert = n(row[5], "Stock d'alerte");
      if (alert !== it.low_stock_threshold) c.low_stock_threshold = alert;
    } else {
      var buy = n(row[3], "Prix d'achat");
      if (buy !== it.purchase_lot_price || c.price_lot !== undefined) c.purchase_price_lot = buy;
    }
    if (Object.keys(c).length > 1) changes.push(c);
  });
  return changes;
}

/* ===================== 22_Delete.gs ===================== */
/**
 * 22_Delete.gs : suppressions (gérant).
 *
 * Article ou recette :
 *   - jamais utilisé dans une opération -> effacé du registre ;
 *   - déjà utilisé -> « archivé » : il disparaît du comptoir, de la réserve, du catalogue et des
 *     listes, mais reste lisible dans l'historique (ventes, fabrications, mouvements passés).
 *   Son nom redevient libre dans les deux cas.
 * Article : refusé tant qu'il reste de la réserve ou qu'une recette l'utilise.
 * Fournisseur : effacé ; ses ingrédients n'ont plus de fournisseur attitré.
 * Charge : effacée ; les bilans déjà clôturés la conservent.
 */

var Deletion = {
  item: function (ctx, session, p) {
    var it = ctx.store.readAll('Items').filter(function (x) { return x.item_id === p.item_id && !x.archived; })[0];
    if (!it) fail_('NOT_FOUND', 'Article introuvable.');
    var ingr = groupBy_(ctx.store.readAll('RecipeIngredients'), 'recipe_id');
    var users = ctx.store.readAll('Recipes').filter(function (r) {
      return !r.archived && (r.output_item_id === it.item_id || (ingr[r.recipe_id] || []).some(function (g) { return g.ingredient_item_id === it.item_id; }));
    });
    if (users.length) {
      fail_('CONFLICT', '« ' + it.name + ' » est utilisé par ' + (users.length > 1 ? 'les recettes ' : 'la recette ') +
        users.map(function (r) { return '« ' + r.name + ' »'; }).join(', ') + ' : supprimez ou modifiez d\'abord ' + (users.length > 1 ? 'ces recettes.' : 'cette recette.'));
    }
    var q = Stock.levels(ctx)[it.item_id] || 0;
    if (q !== 0) fail_('CONFLICT', 'Il reste ' + q + ' ' + it.unit + ' de « ' + it.name + ' » en réserve : ramenez la réserve à 0 (Réserve → Ajustement) avant de le supprimer.');
    var used = ctx.store.readAll('StockMovements').some(function (m) { return m.item_id === it.item_id; });
    var mode;
    if (used) {
      ctx.store.updateWhere('Items', 'item_id', it.item_id, { active: false, archived: true, supplier_id: '', updated_at: isoNow_(ctx) });
      mode = 'archived';
    } else {
      ctx.store.deleteWhere('ItemImages', 'item_id', it.item_id);
      ctx.store.deleteWhere('StockLevels', 'item_id', it.item_id);
      ctx.store.deleteWhere('Items', 'item_id', it.item_id);
      mode = 'deleted';
    }
    Audit.log(ctx, session.user_id, 'item.delete', 'Item', it.item_id, { name: it.name, mode: mode });
    return { mode: mode, name: it.name };
  },

  recipe: function (ctx, session, p) {
    var r = ctx.store.readAll('Recipes').filter(function (x) { return x.recipe_id === p.recipe_id && !x.archived; })[0];
    if (!r) fail_('NOT_FOUND', 'Recette introuvable.');
    var used = ctx.store.readAll('Craftings').some(function (c) { return c.recipe_id === r.recipe_id; });
    var mode;
    if (used) {
      ctx.store.updateWhere('Recipes', 'recipe_id', r.recipe_id, { active: false, archived: true, updated_at: isoNow_(ctx) });
      mode = 'archived';
    } else {
      ctx.store.deleteWhere('RecipeIngredients', 'recipe_id', r.recipe_id);
      ctx.store.deleteWhere('Recipes', 'recipe_id', r.recipe_id);
      mode = 'deleted';
    }
    Audit.log(ctx, session.user_id, 'recipe.delete', 'Recipe', r.recipe_id, { name: r.name, mode: mode });
    return { mode: mode, name: r.name };
  },

  supplier: function (ctx, session, p) {
    var f = ctx.store.readAll('Suppliers').filter(function (x) { return x.supplier_id === p.supplier_id; })[0];
    if (!f) fail_('NOT_FOUND', 'Fournisseur introuvable.');
    var n = 0;
    ctx.store.readAll('Items').forEach(function (it) {
      if (it.supplier_id === f.supplier_id) { ctx.store.updateWhere('Items', 'item_id', it.item_id, { supplier_id: '' }); n++; }
    });
    ctx.store.deleteWhere('Suppliers', 'supplier_id', f.supplier_id);
    Audit.log(ctx, session.user_id, 'supplier.delete', 'Supplier', f.supplier_id, { name: f.name, items_detached: n });
    return { mode: 'deleted', name: f.name, items_detached: n };
  },

  charge: function (ctx, session, p) {
    var c = ctx.store.readAll('Charges').filter(function (x) { return x.charge_id === p.charge_id; })[0];
    if (!c) fail_('NOT_FOUND', 'Charge introuvable.');
    ctx.store.deleteWhere('Charges', 'charge_id', c.charge_id);
    Audit.log(ctx, session.user_id, 'charge.delete', 'Charge', c.charge_id, { label: c.label });
    return { mode: 'deleted', name: c.label };
  }
};

/* ===================== 30_Setup.gs ===================== */
/**
 * 30_Setup.gs : installation du registre et fonctions de secours.
 *
 * Fonctions à lancer DEPUIS L'ÉDITEUR Apps Script (menu Exécuter) :
 *   setup()                   -> crée le tableur et installe la boutique : paramètres, comptes du gérant
 *                                et de l'apprenti, charges, catalogue de La Fiole Poilue (potions,
 *                                ingrédients avec leur réserve, recettes ; voir 40_Catalogue.gs)
 *   importShopCatalogue()     -> ajoute au registre les articles et recettes du catalogue qui manquent
 *   migrateSchema()           -> ajoute les colonnes manquantes après une mise à jour du code
 *   emergencyResetAdminPin()  -> nouveau PIN aléatoire pour le premier gérant actif
 * Les PIN générés s'affichent dans le Journal d'exécution, jamais dans l'interface.
 */

var SHOP_STAFF = [
  { display_name: "Jo'aaj-Dar", role: 'ADMIN' },    // gérant
  { display_name: 'Aldren Varro', role: 'USER' }    // apprenti alchimiste
];

/** Seule la personne propriétaire du script, depuis l'éditeur, peut lancer ces fonctions. */
function assertOwner_() {
  var active = '', effective = '';
  try { active = Session.getActiveUser().getEmail(); } catch (e) { /* inaccessible */ }
  try { effective = Session.getEffectiveUser().getEmail(); } catch (e) { /* inaccessible */ }
  if (!active || active !== effective) throw new Error('Fonction réservée au propriétaire du script, depuis l\'éditeur Apps Script.');
}

function randomPin_() {
  return ('000' + Math.floor(Math.random() * 10000)).slice(-4);
}

function setup() {
  assertOwner_();
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('SPREADSHEET_ID')) {
    throw new Error('Déjà initialisé (SPREADSHEET_ID présent). Pour repartir de zéro, supprimez les propriétés du script et utilisez un nouveau tableur.');
  }
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    ss = SpreadsheetApp.create('La Fiole Poilue — Registre');
    Logger.log('Tableur créé : ' + ss.getUrl());
  }
  Object.keys(SCHEMA).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sh.getLastRow() > 0) throw new Error('La feuille ' + name + ' n\'est pas vide : utilisez un tableur vierge.');
    var cols = SCHEMA[name].map(function (c) { return c[0]; });
    sh.getRange(1, 1, sh.getMaxRows(), cols.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold').setBackground('#2b2118').setFontColor('#e8d9b5');
    sh.setFrozenRows(1);
    // Protection : modification réservée au propriétaire (avertissement pour les éditeurs).
    sh.protect().setWarningOnly(true).setDescription('Données gérées par l\'application — ne pas modifier à la main.');
  });
  ['Sheet1', 'Feuille 1', 'Feuille1'].forEach(function (n) {
    var s = ss.getSheetByName(n);
    if (s && ss.getSheets().length > 1) ss.deleteSheet(s);
  });

  props.setProperty('SPREADSHEET_ID', ss.getId());
  props.setProperty('PIN_PEPPER', Utilities.getUuid() + Utilities.getUuid());

  var ctx = createGasContext_();
  var pins = {};
  SHOP_STAFF.forEach(function (m) { pins[m.display_name] = randomPin_(); });
  var res = installShop_(ctx, pins);
  SHOP_STAFF.forEach(function (m) {
    Logger.log('Compte « ' + m.display_name + ' » (' + (m.role === 'ADMIN' ? 'gérant' : 'apprenti') + ') — PIN provisoire : ' + pins[m.display_name]);
  });
  Logger.log('Catalogue : ' + res.catalogue.items + ' articles, ' + res.catalogue.recipes + ' recettes, réserve de départ enregistrée.');
  SpreadsheetApp.flush();
  Logger.log('✅ Registre de La Fiole Poilue prêt. Déployez l\'application web, puis changez les PIN à la première connexion.');
}

/**
 * Installe la boutique dans un registre vierge (tableur ou mémoire) : paramètres,
 * personnel (PIN fournis), charges de départ et catalogue SHOP_CATALOGUE.
 */
function installShop_(ctx, pins) {
  Seed.settings(ctx);
  var staff = {};
  SHOP_STAFF.forEach(function (m) {
    staff[m.role] = Auth.createUser(ctx, null, { display_name: m.display_name, role: m.role, pin: pins[m.display_name] });
  });
  var session = { user_id: staff.ADMIN.user_id, role: ROLES.ADMIN };
  Seed.charges(ctx, session, staff.ADMIN.user_id, staff.USER.user_id);
  var cat = Seed.catalogue(ctx, session);
  return { staff: staff, session: session, catalogue: cat };
}

/** Ajoute les articles et recettes du catalogue absents du registre (rien n'est écrasé). */
function importShopCatalogue() {
  assertOwner_();
  var ctx = createGasContext_();
  var admin = ctx.store.readAll('Users').filter(function (u) { return u.role === ROLES.ADMIN && u.active; })[0];
  if (!admin) throw new Error('Aucun gérant actif : lancez setup() d\'abord.');
  var r = Seed.catalogue(ctx, { user_id: admin.user_id, role: ROLES.ADMIN });
  SpreadsheetApp.flush();
  Logger.log('Catalogue : ' + r.items + ' articles ajoutés, ' + r.skipped + ' déjà présents ; ' + r.recipes + ' recettes ajoutées.' +
    (r.errors.length ? ' Erreurs : ' + r.errors.map(function (e) { return e.name + ' (' + e.message + ')'; }).join(' ; ') : ''));
}

/**
 * Mise à jour du schéma : ajoute en fin de feuille les colonnes que la nouvelle
 * version du code attend (ex. Items.image en 1.1), sans toucher aux données.
 */
function migrateSchema() {
  assertOwner_();
  var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID'));
  Object.keys(SCHEMA).forEach(function (name) {
    var sh = ss.getSheetByName(name);
    var cols = SCHEMA[name].map(function (c) { return c[0]; });
    if (!sh) {
      sh = ss.insertSheet(name);
      sh.getRange(1, 1, sh.getMaxRows(), cols.length).setNumberFormat('@');
      sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
      sh.setFrozenRows(1);
      Logger.log('Feuille créée : ' + name);
      return;
    }
    var width = Math.max(1, sh.getLastColumn());
    var header = sh.getRange(1, 1, 1, width).getValues()[0].map(String);
    for (var i = 0; i < cols.length; i++) {
      if (i < header.length && header[i] !== '') {
        if (header[i] !== cols[i]) throw new Error(name + ' : colonne ' + (i + 1) + ' = « ' + header[i] + ' », attendu « ' + cols[i] + ' ». Migration manuelle nécessaire.');
      } else {
        if (sh.getMaxColumns() < i + 1) sh.insertColumnAfter(sh.getMaxColumns());
        sh.getRange(1, i + 1, sh.getMaxRows(), 1).setNumberFormat('@');
        sh.getRange(1, i + 1).setValue(cols[i]).setFontWeight('bold');
        Logger.log(name + ' : colonne ajoutée « ' + cols[i] + ' »');
      }
    }
  });
  SpreadsheetApp.flush();
  var moved = moveImagesOut_(createGasContext_());
  if (moved) Logger.log('Images déplacées vers la feuille ItemImages : ' + moved);
  Logger.log('✅ Schéma à jour (version ' + APP_VERSION + ').');
}

/** 2.5 : sort les images de la feuille Items (lecture plus rapide) vers ItemImages. */
function moveImagesOut_(ctx) {
  ctx.store.refresh();
  var n = 0;
  ctx.store.readAll('Items').forEach(function (it) {
    if (!it.image) return;
    var data = {};
    Catalog.storeImage(ctx, it.item_id, data, it.image, it.updated_at || isoNow_(ctx), true);
    ctx.store.updateWhere('Items', 'item_id', it.item_id, data);
    n++;
  });
  return n;
}

function emergencyResetAdminPin() {
  assertOwner_();
  var ctx = createGasContext_();
  var admin = ctx.store.readAll('Users').filter(function (u) { return u.role === ROLES.ADMIN && u.active; })[0];
  if (!admin) throw new Error('Aucun administrateur actif.');
  var pin = randomPin_();
  ctx.lock.withLock(function () {
    Auth.resetPin(ctx, { user_id: 'owner-console' }, { user_id: admin.user_id, pin: pin });
  });
  Logger.log('PIN de « ' + admin.display_name + ' » réinitialisé : ' + pin);
}

/** Données d'initialisation de la boutique. */
var Seed = {
  settings: function (ctx) {
    Object.keys(DEFAULT_SETTINGS).forEach(function (k) { Settings.set(ctx, k, DEFAULT_SETTINGS[k], 'system'); });
  },

  /**
   * Charges de départ (montants et taux à ajuster dans Gérance > Comptes) :
   * loyer et taxe du Jarl par semaine ; commissions de l'apprenti sur ses ventes et
   * ses créations ; commission du gérant sur la plus-value générale.
   */
  charges: function (ctx, session, bossId, apprenticeId) {
    [
      { label: 'Loyer de la boutique', kind: CHARGE_KIND.FIXED, amount: 75 },
      { label: 'Taxe du Jarl', kind: CHARGE_KIND.FIXED, amount: 25 },
      { label: 'Commission de l\'apprenti — ventes', kind: CHARGE_KIND.COMMISSION, rate: 10, base: CHARGE_BASE.SALES, user_id: apprenticeId },
      { label: 'Commission de l\'apprenti — créations', kind: CHARGE_KIND.COMMISSION, rate: 5, base: CHARGE_BASE.CRAFTS, user_id: apprenticeId },
      { label: 'Commission du gérant — plus-value', kind: CHARGE_KIND.COMMISSION, rate: 20, base: CHARGE_BASE.PROFIT, user_id: bossId }
    ].forEach(function (c) { Accounts.createCharge(ctx, session, c); });
  },

  /**
   * Catalogue de La Fiole Poilue (SHOP_CATALOGUE, 40_Catalogue.gs) : articles avec image et
   * réserve de départ (« Inventaire initial »), puis recettes. Les articles déjà présents
   * (même nom) sont laissés tels quels.
   */
  catalogue: function (ctx, session) {
    var c = SHOP_CATALOGUE;
    var items = c.items.map(function (it) {
      var o = {};
      for (var k in it) if (k !== 'image_key') o[k] = it[k];
      o.image = it.image_key ? c.images[it.image_key] || '' : '';
      return o;
    });
    var out = { items: 0, skipped: 0, recipes: 0, errors: [] };
    for (var i = 0; i < items.length; i += LIMITS.MAX_IMPORT_BATCH) {
      var r = Catalog.importBatch(ctx, session, { items: items.slice(i, i + LIMITS.MAX_IMPORT_BATCH) });
      out.items += r.created; out.skipped += r.skipped; out.errors = out.errors.concat(r.errors);
    }
    for (var j = 0; j < c.recipes.length; j += LIMITS.MAX_IMPORT_BATCH) {
      var rr = Alchemy.importBatch(ctx, session, { recipes: c.recipes.slice(j, j + LIMITS.MAX_IMPORT_BATCH) });
      out.recipes += rr.created; out.errors = out.errors.concat(rr.errors);
    }
    return out;
  }
};

/* ===================== 40_Catalogue.gs ===================== */
var SHOP_CATALOGUE = {"format":"fiole-poilue-catalogue","version":3,"source":"Alambic de La Fiole Poilue (captures en jeu) ; icônes et valeurs UESP","images":{"misc-Flagon":"/img/misc-Flagon.webp","food-Wine1":"/img/food-Wine1.webp","food-Ale":"/img/food-Ale.webp","potion-Skill":"/img/potion-Skill.webp","potion-HealingPlentiful":"/img/potion-HealingPlentiful.webp","potion-HealingExtreme":"/img/potion-HealingExtreme.webp","potion-StrengthSolution":"/img/potion-StrengthSolution.webp","potion-RegenerationSolution":"/img/potion-RegenerationSolution.webp","potion-VigorSolution":"/img/potion-VigorSolution.webp","potion-EnhancedStaminaSolution":"/img/potion-EnhancedStaminaSolution.webp","ingredient-Fly_Amanita":"/img/ingredient-Fly_Amanita.webp","ingredient-Nordic_Barnacle":"/img/ingredient-Nordic_Barnacle.webp","ingredient-Wheat":"/img/ingredient-Wheat.webp","ingredient-Mudcrab_Chitin":"/img/ingredient-Mudcrab_Chitin.webp","ingredient-Grass_Pod":"/img/ingredient-Grass_Pod.webp","ingredient-Sabre_Cat_Tooth":"/img/ingredient-Sabre_Cat_Tooth.webp","ingredient-Juniper_Berries":"/img/ingredient-Juniper_Berries.webp","ingredient-Snowberries":"/img/ingredient-Snowberries.webp","ingredient-Troll_Fat":"/img/ingredient-Troll_Fat.webp","ingredient-Large_Antlers":"/img/ingredient-Large_Antlers.webp","ingredient-Bear_Claws":"/img/ingredient-Bear_Claws.webp","ingredient-Frost_Mirriam":"/img/ingredient-Frost_Mirriam.webp","ingredient-Dragons_Tongue":"/img/ingredient-Dragons_Tongue.webp","ingredient-Lavender":"/img/ingredient-Lavender.webp","ingredient-Blue_Mountain_Flower":"/img/ingredient-Blue_Mountain_Flower.webp","ingredient-Yellow_Mountain_Flower":"/img/ingredient-Yellow_Mountain_Flower.webp","ingredient-Mora_Tapinella":"/img/ingredient-Mora_Tapinella.webp","ingredient-Rock_Warbler_Egg":"/img/ingredient-Rock_Warbler_Egg.webp","ingredient-Slaughterfish_Egg":"/img/ingredient-Slaughterfish_Egg.webp","ingredient-Chaurus_Eggs":"/img/ingredient-Chaurus_Eggs.webp","ingredient-Scaly_Pholiota":"/img/ingredient-Scaly_Pholiota.webp","ingredient-Imp_Stool":"/img/ingredient-Imp_Stool.webp","ingredient-Creep_Cluster":"/img/ingredient-Creep_Cluster.webp","ingredient-River_Betty":"/img/ingredient-River_Betty.webp","ingredient-Canis_Root":"/img/ingredient-Canis_Root.webp","ingredient-Jazbay_Grapes":"/img/ingredient-Jazbay_Grapes.webp","ingredient-Steel-Blue_Entoloma":"/img/ingredient-Steel-Blue_Entoloma.webp","ingredient-Namira_27s_Rot":"/img/ingredient-Namira_27s_Rot.webp"},"items":[{"name":"Nord Mead","category":"Boissons","item_type":"alcohol","unit":"bouteille","allow_decimal":false,"purchase_price":0,"sale_price":5,"low_stock_threshold":2,"icon":"🍺","image_key":"misc-Flagon","description":"Restaure 5 points de vigueur. La vigueur se régénère 30 % plus lentement pendant 30 secondes. La capacité de port augmente de 10 pendant 180 secondes. Résistance aux dégâts de glace de 2 % pendant 180 secondes.","is_ingredient":false},{"name":"Wine","category":"Boissons","item_type":"alcohol","unit":"bouteille","allow_decimal":false,"purchase_price":0,"sale_price":7,"low_stock_threshold":2,"icon":"🍺","image_key":"food-Wine1","description":"Restaure 15 points de vigueur. La vigueur se régénère 30 % plus lentement pendant 30 secondes. Résistance aux dégâts de glace de 5 % pendant 60 secondes.","is_ingredient":false},{"name":"Ale","category":"Boissons","item_type":"alcohol","unit":"bouteille","allow_decimal":false,"purchase_price":0,"sale_price":5,"low_stock_threshold":2,"icon":"🍺","image_key":"food-Ale","description":"Restaure 10 points de vigueur. La vigueur se régénère 30 % plus lentement pendant 30 secondes. Augmente les compétences Armure lourde et Armure légère de 5 points pendant 30 secondes.","is_ingredient":false},{"name":"Antidote","category":"Potions","item_type":"potion","unit":"fiole","allow_decimal":false,"purchase_price":0,"sale_price":31,"low_stock_threshold":2,"icon":"⚗️","image_key":"potion-Skill","description":"Stoppe les effets de poison permanents.","is_ingredient":false},{"name":"Potion de soin profus","category":"Santé","item_type":"potion","unit":"fiole","allow_decimal":false,"purchase_price":0,"sale_price":57,"low_stock_threshold":2,"icon":"🧪","image_key":"potion-HealingPlentiful","description":"Restaure 75 points de santé.","is_ingredient":false},{"name":"Potion of Revival","category":"Santé","item_type":"potion","unit":"fiole","allow_decimal":false,"purchase_price":0,"sale_price":123,"low_stock_threshold":2,"icon":"🧪","image_key":"potion-HealingExtreme","description":"Restaure 150 points de santé.","is_ingredient":false},{"name":"Philtre du berserker","category":"Potions","item_type":"potion","unit":"fiole","allow_decimal":false,"purchase_price":0,"sale_price":207,"low_stock_threshold":2,"icon":"⚗️","image_key":"potion-Skill","description":"Les armes à deux mains infligent 40 % de dégâts supplémentaires pendant 60 secondes.","is_ingredient":false},{"name":"Philtre du guerrier","category":"Potions","item_type":"potion","unit":"fiole","allow_decimal":false,"purchase_price":0,"sale_price":207,"low_stock_threshold":2,"icon":"⚗️","image_key":"potion-Skill","description":"Les armes à une main infligent 40 % de dégâts supplémentaires pendant 60 secondes.","is_ingredient":false},{"name":"Solution de force","category":"Potions","item_type":"potion","unit":"fiole","allow_decimal":false,"purchase_price":0,"sale_price":365,"low_stock_threshold":2,"icon":"⚗️","image_key":"potion-StrengthSolution","description":"La capacité de port augmente de 40 pendant 300 secondes.","is_ingredient":false},{"name":"Solution de régénération","category":"Santé","item_type":"potion","unit":"fiole","allow_decimal":false,"purchase_price":0,"sale_price":451,"low_stock_threshold":2,"icon":"🧪","image_key":"potion-RegenerationSolution","description":"La santé se régénère 70 % plus vite pendant 300 secondes.","is_ingredient":false},{"name":"Solution de récupération","category":"Vigueur","item_type":"potion","unit":"fiole","allow_decimal":false,"purchase_price":0,"sale_price":451,"low_stock_threshold":2,"icon":"💚","image_key":"potion-VigorSolution","description":"La vigueur se régénère 70 % plus vite pendant 300 secondes.","is_ingredient":false},{"name":"Solution de vigueur améliorée","category":"Vigueur","item_type":"potion","unit":"fiole","allow_decimal":false,"purchase_price":0,"sale_price":1142,"low_stock_threshold":2,"icon":"💚","image_key":"potion-EnhancedStaminaSolution","description":"La vigueur augmente de 60 points pendant 300 secondes.","is_ingredient":false},{"name":"Amanite tue-mouches","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":2,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Fly_Amanita","description":"","is_ingredient":true,"initial_quantity":256},{"name":"Bernache nordique","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":5,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Nordic_Barnacle","description":"","is_ingredient":true,"initial_quantity":44},{"name":"Blé","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":5,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Wheat","description":"","is_ingredient":true,"initial_quantity":4},{"name":"Chitine de vasard","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":2,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Mudcrab_Chitin","description":"","is_ingredient":true,"initial_quantity":291},{"name":"Cosse","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":1,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Grass_Pod","description":"","is_ingredient":true,"initial_quantity":216},{"name":"Dent de smilodon","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":2,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Sabre_Cat_Tooth","description":"","is_ingredient":true,"initial_quantity":32},{"name":"Genièvres","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":1,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Juniper_Berries","description":"","is_ingredient":true,"initial_quantity":5},{"name":"Givreboises","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":4,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Snowberries","description":"","is_ingredient":true,"initial_quantity":1694},{"name":"Graisse de troll","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":15,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Troll_Fat","description":"","is_ingredient":true,"initial_quantity":135},{"name":"Grande ramure","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":2,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Large_Antlers","description":"","is_ingredient":true,"initial_quantity":1},{"name":"Green Stain Cup","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":1,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"","description":"Prix estimé, à confirmer.","is_ingredient":true,"initial_quantity":11},{"name":"Griffes d'ours","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":2,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Bear_Claws","description":"","is_ingredient":true,"initial_quantity":60},{"name":"Hivernelle","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":1,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Frost_Mirriam","description":"","is_ingredient":true,"initial_quantity":3},{"name":"Honey","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":2,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🍯","image_key":"","description":"","is_ingredient":true,"initial_quantity":28},{"name":"Langue de dragon","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":5,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Dragons_Tongue","description":"","is_ingredient":true,"initial_quantity":553},{"name":"Lavande","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":1,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Lavender","description":"","is_ingredient":true,"initial_quantity":1371},{"name":"Lys des cimes bleu","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":2,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Blue_Mountain_Flower","description":"","is_ingredient":true,"initial_quantity":5269},{"name":"Lys des cimes jaune","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":2,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Yellow_Mountain_Flower","description":"","is_ingredient":true,"initial_quantity":1},{"name":"Mora Tapinella","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":4,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Mora_Tapinella","description":"","is_ingredient":true,"initial_quantity":180},{"name":"Motherwort Sprig","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":2,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"","description":"Prix estimé, à confirmer.","is_ingredient":true,"initial_quantity":195},{"name":"Oeuf de fauvette","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":2,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Rock_Warbler_Egg","description":"","is_ingredient":true,"initial_quantity":1},{"name":"Oeuf de poisson carnassier","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":3,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Slaughterfish_Egg","description":"","is_ingredient":true,"initial_quantity":176},{"name":"Oeufs de chaurus","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":10,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Chaurus_Eggs","description":"","is_ingredient":true,"initial_quantity":159},{"name":"Pholiote à écailles","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":4,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Scaly_Pholiota","description":"","is_ingredient":true,"initial_quantity":144},{"name":"Pied-de-lutin","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":0.1,"price_lot":10,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Imp_Stool","description":"","is_ingredient":true,"initial_quantity":1640},{"name":"Plantes grimpantes","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":1,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Creep_Cluster","description":"","is_ingredient":true,"initial_quantity":368},{"name":"Poisson de rivière","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":15,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-River_Betty","description":"","is_ingredient":true,"initial_quantity":4},{"name":"Racine de canis","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":5,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Canis_Root","description":"","is_ingredient":true,"initial_quantity":36},{"name":"Raisin jazbay","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":1,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Jazbay_Grapes","description":"","is_ingredient":true,"initial_quantity":1031},{"name":"Steel-Blue Entoloma","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":1,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Steel-Blue_Entoloma","description":"","is_ingredient":true,"initial_quantity":22},{"name":"Truffe de Namira","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":0.1,"price_lot":10,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"ingredient-Namira_27s_Rot","description":"","is_ingredient":true,"initial_quantity":116},{"name":"Yellow Amanita","category":"Ingrédients","item_type":"component","unit":"unité","allow_decimal":false,"purchase_price":2,"price_lot":1,"sale_price":0,"low_stock_threshold":0,"icon":"🌿","image_key":"","description":"Prix estimé, à confirmer.","is_ingredient":true,"initial_quantity":0}],"recipes":[{"name":"Nord Mead","output":"Nord Mead","output_quantity":1,"ingredients":[{"name":"Givreboises","quantity":2},{"name":"Honey","quantity":5}],"description":"Restaure 5 points de vigueur. La vigueur se régénère 30 % plus lentement pendant 30 secondes. La capacité de port augmente de 10 pendant 180 secondes. Résistance aux dégâts de glace de 2 % pendant 180 secondes.","admin_only":false},{"name":"Wine","output":"Wine","output_quantity":1,"ingredients":[{"name":"Hivernelle","quantity":3},{"name":"Raisin jazbay","quantity":8}],"description":"Restaure 15 points de vigueur. La vigueur se régénère 30 % plus lentement pendant 30 secondes. Résistance aux dégâts de glace de 5 % pendant 60 secondes.","admin_only":false},{"name":"Ale","output":"Ale","output_quantity":1,"ingredients":[{"name":"Lavande","quantity":2},{"name":"Blé","quantity":5}],"description":"Restaure 10 points de vigueur. La vigueur se régénère 30 % plus lentement pendant 30 secondes. Augmente les compétences Armure lourde et Armure légère de 5 points pendant 30 secondes.","admin_only":false},{"name":"Antidote","output":"Antidote","output_quantity":1,"ingredients":[{"name":"Oeuf de poisson carnassier","quantity":2},{"name":"Cosse","quantity":2},{"name":"Lys des cimes jaune","quantity":3}],"description":"Stoppe les effets de poison permanents.","admin_only":false},{"name":"Potion de soin profus","output":"Potion de soin profus","output_quantity":1,"ingredients":[{"name":"Blé","quantity":7},{"name":"Lys des cimes bleu","quantity":4},{"name":"Pied-de-lutin","quantity":1}],"description":"Restaure 75 points de santé.","admin_only":false},{"name":"Potion of Revival","output":"Potion of Revival","output_quantity":1,"ingredients":[{"name":"Green Stain Cup","quantity":2},{"name":"Steel-Blue Entoloma","quantity":2},{"name":"Yellow Amanita","quantity":2},{"name":"Motherwort Sprig","quantity":20}],"description":"Restaure 150 points de santé.","admin_only":false},{"name":"Philtre du berserker","output":"Philtre du berserker","output_quantity":1,"ingredients":[{"name":"Graisse de troll","quantity":3},{"name":"Amanite tue-mouches","quantity":3},{"name":"Langue de dragon","quantity":4}],"description":"Les armes à deux mains infligent 40 % de dégâts supplémentaires pendant 60 secondes.","admin_only":false},{"name":"Philtre du guerrier","output":"Philtre du guerrier","output_quantity":1,"ingredients":[{"name":"Racine de canis","quantity":4},{"name":"Griffes d'ours","quantity":3},{"name":"Oeuf de fauvette","quantity":3}],"description":"Les armes à une main infligent 40 % de dégâts supplémentaires pendant 60 secondes.","admin_only":false},{"name":"Solution de force","output":"Solution de force","output_quantity":1,"ingredients":[{"name":"Pholiote à écailles","quantity":3},{"name":"Plantes grimpantes","quantity":4},{"name":"Poisson de rivière","quantity":3}],"description":"La capacité de port augmente de 40 pendant 300 secondes.","admin_only":false},{"name":"Solution de régénération","output":"Solution de régénération","output_quantity":1,"ingredients":[{"name":"Truffe de Namira","quantity":3},{"name":"Genièvres","quantity":4},{"name":"Bernache nordique","quantity":3}],"description":"La santé se régénère 70 % plus vite pendant 300 secondes.","admin_only":false},{"name":"Solution de récupération","output":"Solution de récupération","output_quantity":1,"ingredients":[{"name":"Chitine de vasard","quantity":3},{"name":"Dent de smilodon","quantity":3},{"name":"Mora Tapinella","quantity":4}],"description":"La vigueur se régénère 70 % plus vite pendant 300 secondes.","admin_only":false},{"name":"Solution de vigueur améliorée","output":"Solution de vigueur améliorée","output_quantity":1,"ingredients":[{"name":"Oeufs de chaurus","quantity":3},{"name":"Grande ramure","quantity":3},{"name":"Oeuf de poisson carnassier","quantity":4}],"description":"La vigueur augmente de 60 points pendant 300 secondes.","admin_only":false}]};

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

export { createCfContext_, cfHandle_, handleApi_, installShop_, SCHEMA, APP_VERSION };
