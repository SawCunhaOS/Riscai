// App state: the data, what is on screen and the open sheet. One module, read by every component through useApp().
// Every change goes through aplicar(): a copy is changed, saved, and only then shown, one change at a time.
import { flushSync } from 'react-dom';
import { useSyncExternalStore } from 'react';
import { exemploCompleto } from '@/shared/lib/exemplo';
import { valido, novoEstado, temDados, itensDe, lista, type Dados, type Status } from '@/shared/lib/model';
import { gravar, gravarLocal, lerLocal, motorAtual, pedirPersistencia, testar, type Boot, type ChaveDados } from '@/shared/lib/storage';
import type { Folha } from './folhas';
import type { Periodo } from '@/features/compras/lib/compras';

export type Tela = 'lista' | 'receitas' | 'avulsas' | 'compras' | 'precos' | 'ajustes' | 'recebida';
export interface Det { t: 'compra' | 'produto' | 'receita' | 'casa'; id: string }
/** `fica`: undoing it brings back everything that was erased, so it waits to be dismissed. */
export interface Toast { texto: string; rotulo?: string; acao?: () => void; fica?: boolean }
export interface Prefs { modo?: 'proprio' | 'exemplo'; viu?: boolean; exemploMudou?: boolean; ultimoBackup?: string; faixaInstalar?: 'vista'; faixaNome?: 'vista' }
export interface Rascunhos { campo: Record<string, string>; f1: { ctx: unknown; r: unknown } | null; f2: Record<string, { compraId: string; data: string; mercadoId: string | null; novo: string | null; tirar: string[] }>; rolagem: Record<string, number> }
export type Tema = 'auto' | 'claro' | 'escuro';

const novoRasc = (): Rascunhos => ({ campo: {}, f1: null, f2: {}, rolagem: {} });

export const S = {
  dados: novoEstado(),
  modo: 'proprio' as 'proprio' | 'exemplo',
  prefs: {} as Prefs,
  rasc: novoRasc(),
  /** text of each data set as saved, to compare and to download when unreadable */
  textos: { proprio: null, exemplo: null } as Record<ChaveDados, string | null>,
  rev: 0,
  cofreOk: true,
  erroLeitura: false,
  erroSalvar: null as { tentar: () => void } | null,
  primeira: false,
  tela: 'lista' as Tela,
  det: [] as Det[],
  folha: null as Folha | null,
  toast: null as Toast | null,
  periodo: '3m' as Periodo,
  mercado: 'todos',
  busca: '',
  ordem: null as null | 'subiu' | 'comprado' | 'az',
  mes: null as string | null,
  assentando: new Map<string, Status>(),
  edCompra: null as null | { mercadoId: string | null; novo: string | null; data: string; aberto?: boolean; erroData?: string },
  confExcluir: false as boolean | 'ultimo',
  confDesmarcar: false,
  listasUI: { opcoes: null as string | null, renomear: null as string | null, criando: false, erro: '', texto: null as string | null },
  tema: 'auto' as Tema,
  online: navigator.onLine,
  semAbas: false,
  anuncio: '',
};

/* ---------- subscription ---------- */
let versao = 0;
const ouvintes = new Set<() => void>();
export function emit() { versao++; ouvintes.forEach((l) => l()); }
/** Renders now (for measuring the screen right after a change). */
export const emitAgora = () => flushSync(emit);
const assinar = (l: () => void) => { ouvintes.add(l); return () => { ouvintes.delete(l); }; };
/** Re-renders the component on every change of the app state. */
export const useApp = () => useSyncExternalStore(assinar, () => versao);

/** Work for after the next render (focus, scroll); flushed by the shell's layout effect. */
const fila: (() => void)[] = [];
export const depois = (f: () => void) => { fila.push(f); };
export function rodarDepois() { const fs = fila.splice(0); fs.forEach((f) => f()); }

let tAnuncio = 0;
/** Says a short text to screen readers (role=status), without moving focus. */
export function anunciar(t: string, espera = 50) {
  clearTimeout(tAnuncio); S.anuncio = ''; emit();
  tAnuncio = window.setTimeout(() => { S.anuncio = t; emit(); }, espera);
}
export function avisar(texto: string, rotulo?: string, acao?: () => void, fica = false) { S.toast = { texto, rotulo, acao, fica }; emit(); anunciar(texto); }

/* ---------- preferences and drafts ---------- */
export const noExemplo = () => S.modo === 'exemplo';
const chaveAtiva = (): ChaveDados => noExemplo() ? 'exemplo' : 'proprio';
const chaveRasc = () => noExemplo() ? 'rascunhos-exemplo' : 'rascunhos';
export function porPrefs(o: Partial<Prefs>) { S.prefs = { ...(lerLocal<Prefs>('prefs') ?? {}), ...o }; gravarLocal('prefs', S.prefs); }
let tRasc = 0;
export function gravarRasc() { clearTimeout(tRasc); tRasc = 0; gravarLocal(chaveRasc(), S.rasc); }
export function agendarRasc() { if (!tRasc) tRasc = window.setTimeout(gravarRasc, 300); }

/* ---------- reading ---------- */
const canal = typeof BroadcastChannel === 'function' ? new BroadcastChannel('riscai') : null;
const memoria: Record<ChaveDados, Dados | null> = { proprio: null, exemplo: null };

export function iniciarDados(b: Boot) { S.textos = b.textos; S.cofreOk = b.motor != null; carregar(); }
/** Picks the data set of the current mode from what was read; unreadable own data is kept as it is, never replaced. */
export function carregar() {
  S.prefs = lerLocal<Prefs>('prefs') ?? {}; S.erroLeitura = false;
  S.modo = S.prefs.modo === 'exemplo' ? 'exemplo' : 'proprio';
  const cru = S.textos[chaveAtiva()];
  let d: unknown = null; try { d = JSON.parse(cru ?? 'null'); } catch { /* unreadable */ }
  if (valido(d)) S.dados = d;
  else if (noExemplo()) { S.dados = S.cofreOk ? exemploCompleto() : memoria.exemplo ?? exemploCompleto(); void salvarTexto('exemplo', JSON.stringify(S.dados)).catch(() => undefined); }
  else { S.erroLeitura = cru != null; S.dados = S.cofreOk ? novoEstado() : memoria.proprio ?? novoEstado(); }
  /* the opening with the profile: nothing of one's own yet and no name. Saved data without a name never forces it (a band asks once). */
  S.primeira = !noExemplo() && !S.erroLeitura && !S.dados.perfil && !temDados(S.dados) && (cru == null || !S.prefs.viu);
  const r = lerLocal<Rascunhos>(chaveRasc());
  S.rasc = r && typeof r === 'object' && r.campo ? { ...novoRasc(), ...r } : novoRasc();
}

async function salvarTexto(k: ChaveDados, texto: string | null) {
  await gravar(k, texto);
  S.textos[k] = texto; S.rev++;
  canal?.postMessage({ k, texto });
}

/* Another tab saved: take its copy (the Undo of this tab then knows the list changed). */
canal?.addEventListener('message', (e: MessageEvent<{ k: ChaveDados; texto: string | null }>) => {
  const { k, texto } = e.data;
  S.textos[k] = texto; S.rev++;
  if (k !== chaveAtiva()) return;
  let d: unknown = null; try { d = JSON.parse(texto ?? 'null'); } catch { /* ignore */ }
  if (!valido(d)) return;
  S.dados = d; S.erroLeitura = false; S.toast = null;
  aoMudarFora?.();
  emit();
});
let aoMudarFora: (() => void) | null = null;
export const quandoMudarFora = (f: () => void) => { aoMudarFora = f; };

/* ---------- changing ---------- */
let filaGravar: Promise<unknown> = Promise.resolve();
/** Serialises changes: each one starts from the result of the one before. */
const emFila = <T,>(f: () => Promise<T>): Promise<T> => { const p = filaGravar.then(f, f); filaGravar = p.catch(() => undefined); return p; };

/**
 * Changes a copy of the data, saves it, and only then shows it: if saving fails, the screen keeps what is saved.
 * `calado`: the caller shows its own error. `leve`: not a change worth "your example changed" (switching lists).
 */
export function aplicar(mudar: (d: Dados) => void, { calado = false, leve = false } = {}): Promise<boolean> {
  return emFila(async () => {
    if (S.erroLeitura) return false;
    const prox = structuredClone(S.dados);
    mudar(prox);
    try {
      if (S.cofreOk) await salvarTexto(chaveAtiva(), JSON.stringify(prox));
      else memoria[S.modo] = prox;
    } catch {
      if (!calado) S.erroSalvar = { tentar: () => void aplicar(mudar) };
      emit(); return false;
    }
    S.dados = prox; S.erroSalvar = null; S.toast = null;
    if (noExemplo() && !leve && !S.prefs.exemploMudou) porPrefs({ exemploMudou: true });
    if (!noExemplo() && temDados(prox)) void pedirPersistencia();
    emit();
    return true;
  });
}

/* Undo disappears at the next change, so going back to the state before never erases later work. */
export async function comDesfazer(texto: string, mudar: (d: Dados) => void, { depois: aoDesfazer, calado = false }: { depois?: () => void; calado?: boolean } = {}) {
  const antes = S.dados;
  if (!await aplicar(mudar, { calado })) return false;
  const marca = S.rev;
  avisar(texto, 'Desfazer', () => {
    if (S.rev !== marca) { avisar('Não dá mais para desfazer: a lista mudou em outra aba.'); return; }
    void aplicar((d) => { for (const k of Object.keys(d) as (keyof Dados)[]) if (!(k in antes)) Reflect.deleteProperty(d, k); Object.assign(d, structuredClone(antes)); }).then((ok) => { if (ok) { aoDesfazer?.(); anunciar('Desfeito'); } });
  });
  return true;
}

/**
 * Restore and "Apagar tudo" replace the whole set; they work even over unreadable data.
 * The Undo puts back the saved text exactly as it was (also an unreadable one).
 */
export function trocarTudo(novo: Dados, texto: string, aoTrocar: () => void, { comExemplo = false } = {}): Promise<boolean> {
  return emFila(async () => {
    const bruto = S.textos.proprio, antes = S.dados, eraErro = S.erroLeitura, rascAntes = S.rasc, ex = comExemplo ? { t: S.textos.exemplo, r: lerLocal<Rascunhos>('rascunhos-exemplo'), mudou: S.prefs.exemploMudou } : null;
    try { if (S.cofreOk) await salvarTexto('proprio', JSON.stringify(novo)); else memoria.proprio = novo; } catch { return false; }
    if (ex) { try { await salvarTexto('exemplo', null); } catch { /* the example is rebuilt anyway */ } gravarLocal('rascunhos-exemplo', null); memoria.exemplo = null; porPrefs({ exemploMudou: false }); }
    const por = (d: Dados, r: Rascunhos, erro: boolean) => { S.dados = d; S.erroLeitura = erro; S.rasc = r; gravarRasc(); aoTrocar(); emit(); };
    por(novo, novoRasc(), false);
    const marca = S.rev;
    avisar(texto, 'Desfazer', () => {
      if (S.rev !== marca) { avisar('Não dá mais para desfazer: a lista mudou em outra aba.'); return; }
      void emFila(async () => {
        try {
          if (S.cofreOk) await salvarTexto('proprio', bruto);
          if (ex) { if (ex.t != null) await salvarTexto('exemplo', ex.t); if (ex.r) gravarLocal('rascunhos-exemplo', ex.r); porPrefs({ exemploMudou: ex.mudou }); }
        } catch { avisar('Não deu para desfazer. Nada mudou.'); return; }
        por(antes, rascAntes, eraErro); anunciar('Desfeito');
      });
    }, true);
    return true;
  });
}

/** Saving refused: checks again (space freed, private mode left) and saves what is on screen. */
export async function tentarSalvarDeNovo() {
  if (await testar()) { S.cofreOk = true; await aplicar(() => undefined); gravarRasc(); anunciar('Lista salva'); } else anunciar('Ainda não deu para salvar');
}
export const motor = motorAtual;

/** Switches between own data and example data; each keeps its own copy and drafts. */
export function trocarModo(m: 'proprio' | 'exemplo') {
  gravarRasc(); memoria[S.modo] = S.dados; porPrefs({ modo: m }); carregar();
}
/** An untouched example is rebuilt on entering, so the dates stay close to today. */
export async function refazerExemplo() {
  if (!S.prefs.exemploMudou) { S.textos.exemplo = null; memoria.exemplo = null; try { await gravar('exemplo', null); } catch { /* rebuilt anyway */ } }
}

/** Items of the active list in the visual group they still show in (a tapped item waits a second before moving). */
export const grupoVisual = (i: { id: string; status: Status }) => S.assentando.get(i.id) ?? i.status;
export const carrinho = () => itensDe(S.dados).filter((i) => i.status === 'carrinho');
export const listaAtiva = () => lista(S.dados);
