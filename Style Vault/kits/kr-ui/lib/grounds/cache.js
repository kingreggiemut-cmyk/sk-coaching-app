/* cache.js: built ground maps, prop pictures and backdrop layers, kept per team + ground + options, so a ground is
   built once and every later load reads it back. Two levels: a memory map (same page: switching team and back is
   instant) and IndexedDB (next visit). Classic script: window.GroundCache. Keeps the 16 most recent big entries.
   GroundCache.get(key) / put(key, value, big) / mem / clear() */
(function (root) {
  'use strict';
  const DB = 'kr-grounds', STORE = 'v1', KEEP = 16;
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const req = (mode, fn) => db().then(d => new Promise((res) => {
    const tx = d.transaction(STORE, mode), q = fn(tx.objectStore(STORE));
    tx.oncomplete = () => res(q && q.result); tx.onerror = tx.onabort = () => res(undefined);
  })).catch(() => undefined);
  const mem = new Map();
  async function get(key) { return req('readonly', s => s.get(key)); }
  async function put(key, value, big = true) {
    await req('readwrite', s => s.put(value, key));
    if (!big) return;
    const idx = (await req('readonly', s => s.get('__index'))) || [];
    const list = idx.filter(k => k !== key); list.push(key);
    const drop = list.length > KEEP ? list.splice(0, list.length - KEEP) : [];
    await req('readwrite', s => { for (const k of drop) s.delete(k); return s.put(list, '__index'); });
  }
  async function clear() { mem.clear(); await req('readwrite', s => s.clear()); }
  root.GroundCache = { get, put, clear, mem };
})(window);
