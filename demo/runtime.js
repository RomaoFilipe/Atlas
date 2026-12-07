/*
 * Atlas · demonstração sem servidor.
 *
 * Este service worker corre o próprio Worker do Atlas (dist/server/index.js)
 * dentro do browser. A base de dados é SQLite em WebAssembly (sql.js) e,
 * tal como os anexos, fica guardada no IndexedDB de cada visitante.
 * Sem contas: cada visitante é o utilizador local "atlas-local" (admin).
 * O assistente com Ollama não está disponível na demonstração.
 */
importScripts('/demo/sql-wasm.js', '/demo/worker.js', '/demo/migrations.js');

// Âmbito próprio: o Worker do Atlas já declara nomes globais (json, …).
(() => {

const ACCESS = { actor: 'atlas-local', owner: 'atlas-local', role: 'admin', organization: null, units: null };
const IDB_NAME = 'atlas-demo';
const PASS_THROUGH = /^\/(sw\.js|demo\/)/;
const TO_EDITOR = new Set(['/login', '/register', '/account', '/logout']);

// ───────────── IndexedDB (base de dados, anexos, chaves) ─────────────
const idb = new Promise((resolve, reject) => {
  const open = indexedDB.open(IDB_NAME, 1);
  open.onupgradeneeded = () => {
    open.result.createObjectStore('kv');
    open.result.createObjectStore('assets');
  };
  open.onsuccess = () => resolve(open.result);
  open.onerror = () => reject(open.error);
});
const tx = async (store, mode, fn) => {
  const db = await idb;
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.oncomplete = () => resolve(req?.result);
    t.onerror = () => reject(t.error);
  });
};
const idbGet = (store, key) => tx(store, 'readonly', (s) => s.get(key));
const idbPut = (store, key, value) => tx(store, 'readwrite', (s) => s.put(value, key));

// ───────────── SQLite (sql.js) com a interface do Cloudflare D1 ─────────────
let ready;
let sqlite;
let dirty = false;
let saveTimer;

const value = (v) =>
  v === undefined ? null : typeof v === 'boolean' ? Number(v) : v instanceof ArrayBuffer ? new Uint8Array(v) : v;

function statement(sql, args = []) {
  const run = (mode) => {
    const st = sqlite.prepare(sql);
    try {
      st.bind(args.map(value));
      if (mode === 'run') {
        st.step();
        return { meta: { changes: sqlite.getRowsModified() } };
      }
      const rows = [];
      while (st.step()) {
        rows.push(st.getAsObject());
        if (mode === 'first') break;
      }
      return mode === 'first' ? rows[0] ?? null : { results: rows };
    } finally {
      st.free();
    }
  };
  return {
    sql,
    args,
    bind: (...next) => statement(sql, next),
    async first(column) {
      const row = run('first');
      return column && row ? row[column] ?? null : row;
    },
    async all() {
      return run('all');
    },
    async run() {
      const result = run('run');
      markDirty();
      return result;
    },
    _run: () => run('run'),
  };
}

const DB = {
  prepare: (sql) => statement(sql),
  async batch(statements) {
    sqlite.exec('BEGIN IMMEDIATE');
    try {
      const results = statements.map((s) => s._run());
      sqlite.exec('COMMIT');
      markDirty();
      return results;
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  },
};

function markDirty() {
  dirty = true;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, 400);
}
async function save() {
  if (!dirty) return;
  dirty = false;
  await idbPut('kv', 'database', sqlite.export());
}

// ───────────── Armazenamento de anexos com a interface do R2 ─────────────
const ATLAS_ASSETS = {
  async put(key, body, metadata = {}) {
    const bytes = body instanceof ArrayBuffer ? new Uint8Array(body) : new Uint8Array(await new Response(body).arrayBuffer());
    await idbPut('assets', key, { body: bytes, ...metadata });
  },
  async get(key) {
    return (await idbGet('assets', key)) ?? null;
  },
};

async function keyring() {
  let ring = await idbGet('kv', 'keyring');
  if (!ring) {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    ring = JSON.stringify({ active: 'demo-v1', keys: { 'demo-v1': btoa(String.fromCharCode(...bytes)) } });
    await idbPut('kv', 'keyring', ring);
  }
  return ring;
}

async function init() {
  const SQL = await initSqlJs({ locateFile: (f) => '/demo/' + f });
  const saved = await idbGet('kv', 'database');
  sqlite = saved ? new SQL.Database(saved) : new SQL.Database();
  sqlite.exec('CREATE TABLE IF NOT EXISTS atlas_migrations (name TEXT PRIMARY KEY)');
  for (const [name, sql] of self.ATLAS_MIGRATIONS) {
    if (sqlite.exec('SELECT 1 FROM atlas_migrations WHERE name = ?', [name]).length) continue;
    sqlite.exec('BEGIN');
    try {
      sqlite.exec(sql);
      sqlite.run('INSERT INTO atlas_migrations VALUES (?)', [name]);
      sqlite.exec('COMMIT');
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  }
  dirty = !saved;
  await save();
  return { DB, ATLAS_ASSETS, ATLAS_ACCESS: ACCESS, ATLAS_EXPORT_KEYRING: await keyring() };
}

// ───────────── Barra "demonstração" injetada nas páginas ─────────────
const BANNER = `<div id="atlas-demo-bar" style="position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:2147483647;display:flex;gap:10px;align-items:center;padding:7px 8px 7px 14px;border-radius:999px;background:rgba(15,23,42,.92);color:#e2e8f0;font:500 12.5px/1.2 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25);max-width:calc(100vw - 24px)"><span>Demonstração · os dados ficam só neste browser</span><button type="button" onclick="if(confirm('Apagar todos os dados desta demonstração e recomeçar?'))fetch('/demo/reset',{method:'POST'}).then(()=>location.assign('/editor.html'))" style="all:unset;cursor:pointer;padding:5px 10px;border-radius:999px;background:#334155;color:#fff">Recomeçar</button><button type="button" aria-label="Fechar" onclick="this.parentNode.remove()" style="all:unset;cursor:pointer;padding:5px 8px;opacity:.7">✕</button></div>`;

async function withBanner(response) {
  if (!(response.headers.get('content-type') || '').includes('text/html')) return response;
  const html = (await response.text()).replace(/<\/body>/i, BANNER + '</body>');
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  return new Response(html, { status: response.status, statusText: response.statusText, headers });
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

async function handle(request) {
  const url = new URL(request.url);
  if (url.pathname === '/demo/reset' && request.method === 'POST') {
    clearTimeout(saveTimer);
    sqlite?.close();
    ready = undefined;
    await tx('kv', 'readwrite', (s) => s.clear());
    await tx('assets', 'readwrite', (s) => s.clear());
    return json({ ok: true });
  }
  if (TO_EDITOR.has(url.pathname)) return Response.redirect('/editor.html', 302);
  if (url.pathname.startsWith('/api/assistant/'))
    return json({ error: 'O assistente com IA local (Ollama) não está disponível nesta demonstração.' }, 503);
  // Igual ao modo local do servidor Node (scripts/auth.mjs).
  if (url.pathname === '/api/clients') return json({ clients: [], local: true });
  if (url.pathname === '/api/system/tick') return json({ error: 'Recurso indisponível.' }, 404);

  const env = await (ready ??= init().catch((error) => {
    ready = undefined;
    throw error;
  }));
  const headers = new Headers(request.headers);
  headers.set('oai-authenticated-user-id', ACCESS.actor);
  const init_ = { method: request.method, headers };
  if (!['GET', 'HEAD'].includes(request.method)) init_.body = await request.arrayBuffer();
  const response = await self.AtlasWorker.fetch(new Request(url, init_), env);
  return withBanner(response);
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  if (PASS_THROUGH.test(url.pathname) && url.pathname !== '/demo/reset') return;
  event.respondWith(
    handle(event.request).catch((error) => {
      console.error(error);
      return new Response('A demonstração encontrou um erro: ' + error.message, { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }),
  );
});
})();
