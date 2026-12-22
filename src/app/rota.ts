// Routes as a stack: ['lista', 'precos', 'item-p3', 'compra-c6', 'f:f1']. The address shows the screens (#/precos/item-p3/compra-c6);
// open sheets ('f:') are history entries with the same address, so the device's Back closes them first.
// The browser history only follows this stack: going to another tab first goes back to what they share, so Back
// from any tab leads to the list, and from the list out of the app.
import { NavigationType, type DataRouter } from 'react-router';

export type Pilha = string[];
export const ABAS = ['lista', 'receitas', 'avulsas', 'compras', 'precos', 'ajustes'] as const;
export type Aba = (typeof ABAS)[number];
export const NOMES: Record<Aba, string> = { lista: 'Lista', receitas: 'Receitas', avulsas: 'Avulsas', compras: 'Compras', precos: 'Preços', ajustes: 'Ajustes' };
interface Estado { app: 'rc'; p: Pilha; busca?: string }

export const semFolhas = (p: Pilha) => p.filter((x) => !x.startsWith('f:'));
const mesma = (a: Pilha, b: Pilha) => a.length === b.length && a.every((x, i) => x === b[i]);
const DET = /^(compra|item|receita|casa)-[A-Za-z0-9-]+$/;
const caminho = (p: Pilha) => { const b = semFolhas(p); return b.length <= 1 ? '/' : '/' + b.slice(1).join('/'); };

/** Stack of an address typed or opened from a link; anything unknown falls back to the list. */
export function pilhaDoCaminho(path: string): Pilha {
  const [aba, ...resto] = path.split('/').filter(Boolean);
  if (aba === 'recebida') return ['lista', 'recebida'];
  if (!aba || aba === 'lista' || !(ABAS as readonly string[]).includes(aba)) return DET.test(aba ?? '') ? ['lista', aba.startsWith('compra') ? 'compras' : /^(receita|casa)/.test(aba) ? 'receitas' : 'precos', aba] : ['lista'];
  const k = resto.findIndex((x) => !DET.test(x));
  return ['lista', aba, ...(k < 0 ? resto : resto.slice(0, k))];
}

let router: DataRouter | null = null;
const rota = { pilha: ['lista'] as Pilha, real: [] as Pilha, busca: '', ocupado: false, agendado: false, eco: null as null | (() => void) };
let aoMostrar: (p: Pilha) => void = () => undefined;
let aoVoltarComFolha: (destino: Pilha | null, seguir: () => void) => void = () => undefined;

export const pilha = () => rota.pilha;
export const buscaDaRota = () => rota.busca;

function escrever(empilha: boolean, p: Pilha) {
  rota.real = p;
  const st: Estado = { app: 'rc', p, ...(rota.busca && p[1] === 'recebida' ? { busca: rota.busca } : {}) };
  void router!.navigate({ pathname: caminho(p), search: st.busca ?? '' }, { replace: !empilha, state: st });
}
const recuar = (n: number) => new Promise<void>((ok) => {
  const fim = () => { clearTimeout(t); rota.eco = null; ok(); }, t = setTimeout(fim, 2000);
  rota.eco = fim; void router!.navigate(-n);
});
/** Brings the real history in line with the stack: back to the common part, then forward one entry at a time. */
async function sincronizar() {
  rota.agendado = false; if (rota.ocupado) return; rota.ocupado = true;
  while (!mesma(rota.real, rota.pilha)) {
    const a = rota.real, b = rota.pilha; let k = 0; while (k < a.length && k < b.length && a[k] === b[k]) k++;
    const n = b.length > k ? a.length - 1 - k : a.length - k;
    if (n > 0) { rota.real = a.slice(0, a.length - n); await recuar(n); } else escrever(a.length <= k, b.slice(0, k + 1));
  }
  rota.ocupado = false;
}
const agendar = () => { if (!rota.agendado) { rota.agendado = true; queueMicrotask(() => void sincronizar()); } };

/** Goes to a stack; the screen changes at once, the history follows. */
export function navegar(p: Pilha) { rota.pilha = p; if (p[1] !== 'recebida') rota.busca = ''; aoMostrar(p); agendar(); }
/** Changes the stack without showing anything (a removed item leaves it). */
export function corrigirPilha(p: Pilha) { rota.pilha = p; agendar(); }

export function ligarRota(r: DataRouter, mostrar: (p: Pilha) => void, voltarComFolha: (destino: Pilha | null, seguir: () => void) => void) {
  router = r; aoMostrar = mostrar; aoVoltarComFolha = voltarComFolha;
  r.subscribe((s) => {
    if (s.historyAction !== NavigationType.Pop) return;
    if (rota.eco) { rota.eco(); return; }
    const st = s.location.state as Estado | null, meu = !!st && st.app === 'rc' && Array.isArray(st.p);
    const destino = meu ? st.p : pilhaDoCaminho(s.location.pathname);
    rota.real = meu ? st.p : [...rota.real, '?'];
    rota.busca = s.location.search; // a received link opened with the app already open
    const seguir = () => navegar(semFolhas(destino));
    if (rota.pilha[rota.pilha.length - 1]?.startsWith('f:')) { aoVoltarComFolha(meu ? destino : null, seguir); agendar(); } // refused? the step comes back
    else seguir();
  });
  // a reload: the browser gives back the stack; a sheet without a draft to resume closes by itself
  const loc = r.state.location, st = loc.state as Estado | null, meu = !!st && st.app === 'rc' && Array.isArray(st.p) && caminho(st.p) === loc.pathname;
  rota.busca = loc.search;
  rota.real = meu ? st.p : ['?'];
  navegar(semFolhas(meu ? st.p : pilhaDoCaminho(loc.pathname)));
}
