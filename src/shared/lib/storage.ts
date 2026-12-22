// Where the data lives: IndexedDB (RiscaiDB), or localStorage when the browser refuses IndexedDB, or memory when it refuses both.
// Data is kept as the JSON text, so a copy that cannot be read is never lost: it can still be downloaded as it is.

export type ChaveDados = 'proprio' | 'exemplo';
export type Motor = 'indexeddb' | 'localstorage' | null;
export interface Boot { motor: Motor; textos: Record<ChaveDados, string | null> }

const DB = 'RiscaiDB', STORE = 'kv';
const LS = (k: ChaveDados) => 'riscai:' + k;
let db: IDBDatabase | null = null;
let motor: Motor = null;

function abrir(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error ?? new Error('indexedDB'));
    r.onblocked = () => reject(new Error('indexedDB blocked'));
  });
}
function lerIdb(k: ChaveDados): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const r = db!.transaction(STORE).objectStore(STORE).get(k);
    r.onsuccess = () => resolve(typeof r.result === 'string' ? r.result : null);
    r.onerror = () => reject(r.error ?? new Error('indexedDB read'));
  });
}
/** Resolves when the transaction is committed, so a later failure is never reported as saved. */
function escreverIdb(k: ChaveDados, v: string | null): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db!.transaction(STORE, 'readwrite'), s = tx.objectStore(STORE);
    if (v == null) s.delete(k); else s.put(v, k);
    tx.oncomplete = () => resolve();
    tx.onerror = tx.onabort = () => reject(tx.error ?? new Error('indexedDB write'));
  });
}
const localOk = () => { try { localStorage.setItem('riscai:teste', '1'); localStorage.removeItem('riscai:teste'); return true; } catch { return false; } };

/** Reads both data sets before the first render. */
export async function boot(): Promise<Boot> {
  try {
    db = await abrir();
    const [proprio, exemplo] = await Promise.all([lerIdb('proprio'), lerIdb('exemplo')]);
    motor = 'indexeddb';
    return { motor, textos: { proprio, exemplo } };
  } catch {
    db = null;
    if (!localOk()) { motor = null; return { motor, textos: { proprio: null, exemplo: null } }; }
    motor = 'localstorage';
    return { motor, textos: { proprio: localStorage.getItem(LS('proprio')), exemplo: localStorage.getItem(LS('exemplo')) } };
  }
}
export const motorAtual = () => motor;

/** Saves (or removes, with null) a data set. Rejects when the browser refuses it. */
export async function gravar(k: ChaveDados, v: string | null): Promise<void> {
  if (motor === 'indexeddb') return escreverIdb(k, v);
  if (motor === 'localstorage') { if (v == null) localStorage.removeItem(LS(k)); else localStorage.setItem(LS(k), v); return; }
  throw new Error('sem armazenamento');
}
/** Checks again whether saving works (the person may have freed space or left private mode). */
export async function testar(): Promise<boolean> {
  if (motor) return true;
  try { db = await abrir(); motor = 'indexeddb'; return true; } catch { if (localOk()) { motor = 'localstorage'; return true; } return false; }
}

/* Small things of this device (preferences, theme, drafts) live in localStorage: read before the first paint. */
export function lerLocal<T>(k: string): T | null {
  try { const s = localStorage.getItem('riscai:' + k); return s == null ? null : JSON.parse(s) as T; } catch { return null; }
}
export function gravarLocal(k: string, v: unknown) {
  try { if (v == null) localStorage.removeItem('riscai:' + k); else localStorage.setItem('riscai:' + k, JSON.stringify(v)); } catch { /* drafts and preferences are a convenience */ }
}

let persistPedido = false;
/** Asks the browser not to clear the data when space runs out, once per visit, after the first save. It may refuse. */
export async function pedirPersistencia(): Promise<void> {
  if (persistPedido) return;
  persistPedido = true;
  try { if (!await navigator.storage.persisted()) await navigator.storage.persist(); } catch { /* older browsers have no such API */ }
}
