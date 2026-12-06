/**
 * La Fiole Poilue — Registre, version Cloudflare (Workers + Durable Object SQLite).
 *   GET  /…   -> l'application (fichiers statiques de public/)
 *   POST /api -> { action, token, payload } transmis au registre (un seul Durable Object)
 */
import { DurableObject } from 'cloudflare:workers';
import { createCfContext_, cfHandle_ } from './domain.js';

export class Registre extends DurableObject {
  constructor(state, env) {
    super(state, env);
    this.app = null;
  }

  appContext() {
    if (!this.app) {
      const storage = this.ctx.storage;
      this.app = createCfContext_({
        exec: (q, ...params) => storage.sql.exec(q, ...params),
        transactionSync: (fn) => storage.transactionSync(fn),
        env: this.env
      });
    }
    return this.app;
  }

  async fetch(request) {
    let body = null;
    try { body = await request.json(); } catch (e) { body = null; }
    const res = body ? cfHandle_(this.appContext(), body) : { ok: false, error: { code: 'VALIDATION', message: 'Requête invalide.' } };
    return new Response(JSON.stringify(res), {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
    });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api') {
      if (request.method !== 'POST') return new Response('Méthode non autorisée', { status: 405 });
      if (Number(request.headers.get('content-length') || 0) > 25 * 1024 * 1024) return new Response('Trop volumineux', { status: 413 });
      const stub = env.REGISTRE.get(env.REGISTRE.idFromName('la-fiole-poilue'));
      return stub.fetch(request);
    }
    return env.ASSETS.fetch(request);
  }
};
