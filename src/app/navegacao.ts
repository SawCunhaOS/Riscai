// What is on screen: the route stack turned into tab and detail, the sheets, and where focus goes.
import { S, agendarRasc, avisar, depois, emit, gravarRasc, porPrefs, type Det } from './store';
import { CHEIA, PAINEL, type Folha } from './folhas';
import { ABAS, NOMES, corrigirPilha, navegar, pilha, semFolhas, type Aba, type Pilha } from './rota';
import { nomeMercado, produto, registros, tituloCompra } from '@/shared/lib/model';
import { diaMes } from '@/shared/lib/format';

export const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s);
export const mTablet = matchMedia('(min-width:720px)'), mDuplo = matchMedia('(min-width:960px)'), mLargo = matchMedia('(min-width:1200px)');
export const reduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- routes ---------- */
const existe = (x: string) => x.startsWith('compra-') ? S.dados.compras.some((c) => c.id === x.slice(7)) : x.startsWith('receita-') ? !!S.dados.receitas?.some((r) => r.id === x.slice(8)) : x.startsWith('item-') ? registros(S.dados, x.slice(5)).length > 0 : true;
export const abaDe = (p: Pilha): Aba | 'recebida' => p[1] === 'recebida' ? 'recebida' : (ABAS as readonly string[]).includes(p[1]) ? p[1] as Aba : !p[1] ? 'lista' : p[1].startsWith('compra-') ? 'compras' : /^(receita|casa)-/.test(p[1]) ? 'receitas' : 'precos';
function derivar(p: Pilha) {
  S.tela = abaDe(p);
  S.det = p.filter((x) => /^(compra|item|receita|casa)-/.test(x)).map((x) => x.startsWith('casa-') ? { t: 'casa' as const, id: x.slice(5) } : x.startsWith('receita-') ? { t: 'receita' as const, id: x.slice(8) } : x.startsWith('compra-') ? { t: 'compra' as const, id: x.slice(7) } : { t: 'produto' as const, id: x.slice(5) });
}
export const rotaDe = (x: Det) => ({ compra: 'compra-', produto: 'item-', receita: 'receita-', casa: 'casa-' })[x.t] + x.id;

/** What each route kept when left: scroll and the control with focus (data-k). */
const vista: Record<string, { d?: number; i?: number; k?: string }> = {};
let base: Pilha | null = null;
function guardarVista() {
  if (!base) return;
  const i = $('#indice'), d = $('#detalhe'), a = document.activeElement as HTMLElement | null, k = base[base.length - 1];
  if (i?.offsetParent) vista['i-' + S.tela] = { i: i.scrollTop };
  vista[k] = { d: d?.offsetParent ? d.scrollTop : 0, k: (a && (i?.contains(a) || d?.contains(a)) && a.dataset.k) || vista[k]?.k };
}
export const limparVista = () => { Object.keys(vista).forEach((k) => delete vista[k]); };

/** Removed here or in another tab: leaves the stack quietly. Called on every render. */
export function podar() {
  const p = pilha().filter(existe); if (p.length === pilha().length) return;
  corrigirPilha(p); base = semFolhas(p); derivar(base);
}

let antesDeMostrar: (eraLista: boolean) => void = () => undefined;
export const aoSairDaLista = (f: (eraLista: boolean) => void) => { antesDeMostrar = f; };

/** Shows a stack: tab, detail, scroll and focus as they were when this route was left. */
export function mostrarPilha(p: Pilha) {
  let b = semFolhas(p); const m = b.findIndex((x) => !existe(x)), sumiu = m > 0 && b[m];
  if (sumiu) { b = m > 1 ? b.slice(0, m) : ['lista', abaDe(b)]; corrigirPilha(b); }
  if (base && b.length === base.length && b.every((x, i) => x === base![i])) return;
  const antes = base, eraLista = S.tela === 'lista';
  guardarVista(); if (antes) antesDeMostrar(eraLista);
  const voltou = !!antes && b.length < antes.length && b.every((x, i) => x === antes[i]);
  base = b; derivar(b); S.edCompra = null; S.confExcluir = false; S.semAbas = false;
  if (S.toast && (S.toast.rotulo !== 'Desfazer' || (S.toast.texto === 'Compra fechada.' && !b[b.length - 1].startsWith('compra-')))) S.toast = null;
  emit();
  const topo = vista[b[b.length - 1]] ?? {};
  depois(() => {
        if (S.tela === 'lista') restaurarRolagem();
    else { const i = $('#indice'), d = $('#detalhe'); if (i) i.scrollTop = vista['i-' + S.tela]?.i ?? 0; if (d) d.scrollTop = voltou ? topo.d ?? 0 : 0; }
    if (antes && !S.folha) {
      const alvo = voltou && topo.k ? [...document.querySelectorAll<HTMLElement>('#indice [data-k],#detalhe [data-k]')].find((x) => x.dataset.k === topo.k && x.checkVisibility()) : undefined;
      focarTela(alvo);
    }
  });
  if (sumiu) avisar(sumiu.startsWith('compra-') ? 'Compra não encontrada.' : sumiu.startsWith('receita-') ? 'Receita não encontrada.' : 'Item não encontrado.');
}

export const rolador = () => mTablet.matches ? $('#colA') : $('#rolagem');
export const guardarRolagem = () => { if (S.tela === 'lista') { const r = rolador(); if (r) { S.rasc.rolagem[S.dados.listaAtivaId] = r.scrollTop; agendarRasc(); } } };
export const restaurarRolagem = () => { const r = rolador(); if (r) r.scrollTop = S.rasc.rolagem[S.dados.listaAtivaId] ?? 0; };

export const tituloVisivel = () => [...document.querySelectorAll<HTMLElement>('#app h1')].find((x) => x.checkVisibility());
/** Focus on the screen's title (or a given control), without scrolling. */
export const focarTela = (alvo?: HTMLElement | null) => { const n = alvo ?? tituloVisivel(); if (!n) return; if (n.matches('h1')) n.tabIndex = -1; n.focus({ preventScroll: true }); };

export function titulo() {
  const x = S.det[S.det.length - 1], c = x && x.t === 'compra' ? S.dados.compras.find((y) => y.id === x.id) : undefined;
  const t = c ? tituloCompra(S.dados, c) + ', ' + diaMes(c.data) : x?.t === 'casa' ? 'Em casa' : x?.t === 'receita' ? S.dados.receitas?.find((r) => r.id === x.id)?.nome ?? 'Receita' : x ? produto(S.dados, x.id).nome : S.tela === 'recebida' ? 'Lista recebida' : NOMES[S.tela];
  return t + ' · Riscaí';
}
export const nomeMerc = (id: string | null | undefined) => nomeMercado(S.dados, id);

export const irPara = (tela: Aba) => tentarFechar(() => navegar(tela === 'lista' ? ['lista'] : ['lista', tela]));
export const irDetalhe = (x: Det, raiz = false) => tentarFechar(() => navegar([...(raiz ? ['lista', S.tela] : semFolhas(pilha())), rotaDe(x)]));

/* ---------- sheets ---------- */
let dialogo: HTMLDialogElement | null = null;
export const ligarDialogo = (d: HTMLDialogElement | null) => { dialogo = d; };
let fechando = false;
/** Regions are rebuilt; remembers how to find the control that opened the sheet. */
const seletorFoco = (el: HTMLElement | null | undefined) => {
  if (!el) return null;
  const li = el.closest<HTMLElement>('.linha');
  return li ? `.linha[data-id="${li.dataset.id}"] ` + (el.matches('.preco') ? '.preco' : 'input') : el.id ? '#' + el.id : el.dataset.k ? `#app [data-k="${el.dataset.k}"]` : null;
};

export function abrir(f: Folha, origem?: HTMLElement | null) {
  const ja = S.folha;
  f.origemEl = origem ?? ja?.origemEl ?? null;
  f.sel = origem ? seletorFoco(origem) : ja ? ja.sel : seletorFoco(f.origemEl);
  S.folha = f;
  navegar([...semFolhas(pilha()), ...(f.tipo === 'f1' && f.volta === 'f2' ? ['f:f2'] : []), 'f:' + f.tipo]);
  emit();
  depois(() => {
    if (!dialogo) return;
    dialogo.classList.toggle('cheia', CHEIA.includes(f.tipo)); dialogo.classList.toggle('abertura', f.tipo === 'f7');
    const c = $('#folha-corpo'); if (c) c.scrollTop = 0;
    if (dialogo.open) isolar(); else mostrarFolha();
    $('#folha-h')?.focus();
  });
}
/** On a computer the item, closing, sharing and export sheets sit in the third column, with the list still usable. */
export function mostrarFolha() {
  if (!dialogo || !S.folha) return;
  if (mLargo.matches && S.tela !== 'ajustes' && PAINEL.includes(S.folha.tipo)) dialogo.show(); else dialogo.showModal();
  isolar();
}
function isolar() {
  const painel = !!dialogo && !dialogo.matches(':modal');
  /* the panel covers this column; without inert, Tab would walk through hidden controls */
  const b = $('#colB'), d = $('#detalhe'), t = $('#total');
  if (b) b.inert = painel; if (d) d.inert = painel; if (t) t.inert = painel && !!dialogo?.classList.contains('cheia');
}
export function reabrirFolha() {
  if (!dialogo?.open) return;
  fechando = true; dialogo.close(); fechando = false; mostrarFolha(); $('#folha-h')?.focus();
}
export const fechandoAgora = () => fechando;

export function fechar(depoisDe?: (() => void) | null, devolver = true) {
  const f = S.folha; if (!f) { depoisDe?.(); return; }
  S.folha = null; S.rasc.f1 = null; gravarRasc();
  if (f.tipo === 'f7') { porPrefs({ viu: true }); S.primeira = false; }
  fechando = true; dialogo?.close(); fechando = false;
  ['#colB', '#detalhe', '#total'].forEach((s) => { const e = $(s); if (e) e.inert = false; });
  emit();
  if (devolver) depois(() => {
    const el = f.origemEl?.isConnected ? f.origemEl : f.sel ? $(f.sel) : null;
    if (el?.offsetParent) el.focus({ preventScroll: true }); else focarTela();
  });
  navegar(semFolhas(pilha()));
  depoisDe?.();
}
/** Closing asks first only where something typed would be lost (the item and recipe sheets). */
type Pergunta = (f: Folha, depoisDe?: () => void) => boolean;
const perguntas: Pergunta[] = [];
export const aoTentarFechar = (f: Pergunta) => { perguntas.push(f); };
export function tentarFechar(depoisDe?: () => void) {
  const f = S.folha; if (!f) { depoisDe?.(); return; }
  if (perguntas.some((p) => p(f, depoisDe))) return;
  if (f.tipo === 'f3') S.listasUI = { opcoes: null, renomear: null, criando: false, erro: '', texto: null };
  sair(depoisDe);
}
export function sair(depoisDe?: () => void) {
  const f = S.folha; if (!f) return;
  if (f.tipo === 'f1' && f.volta === 'f2' && f.f2 && !depoisDe) {
    S.rasc.f1 = null; gravarRasc(); const f2 = f.f2; abrir(f2, f2.origemEl);
    const k = 'duv' + f.ctx.id; depois(() => $(`[data-k="${k}"]`)?.focus()); return;
  }
  /* the first opening only ends with the profile (or the example): Escape goes one step back, never out */
  if (f.tipo === 'f7' && f.primeira && !depoisDe) { if (f.passo > 1) irPasso(f.passo - 1 as 1 | 2); return; }
  fechar(depoisDe);
}

/** Opening steps are history entries too ('f:p2', 'f:p3'), so the device's Back goes one step back. */
export function irPasso(passo: 1 | 2 | 3) {
  const f = S.folha; if (f?.tipo !== 'f7' || f.passo === passo) return;
  const antes = f.passo, p = pilha(); f.passo = passo; f.falhou = false;
  navegar(passo > antes ? [...p, 'f:p' + passo] : p.slice(0, p.length - (antes - passo)));
  emit(); focarPasso();
}
const focarPasso = () => depois(() => { const c = $('#folha-corpo'), d = $('#folha'); if (c) c.scrollTop = 0; if (d) d.scrollTop = 0; $('#folha-h')?.focus(); });
/** Back pressed with a sheet open: closes it (asking first if needed); a sheet under it stays. */
export const voltarNaFolha = (destino: Pilha | null, seguir: () => void) => {
  const p = pilha(), umAtras = !!destino && destino.length === p.length - 1 && destino.every((x, i) => x === p[i]);
  const f = S.folha;
  if (f?.tipo === 'f7' && umAtras) {
    if (f.passo > 1) { f.passo = f.passo - 1 as 1 | 2; f.falhou = false; corrigirPilha(destino); emit(); focarPasso(); return; }
    if (f.primeira) return; // step 1 of the first opening stays: the history entry comes back
  }
  if (umAtras) tentarFechar(); else tentarFechar(seguir);
};
/** Item sheet open with unsaved values asks; other sheets just close. */
export const semPerder = (f: () => void) => S.folha?.tipo === 'f1' || S.folha?.tipo === 'rec' ? tentarFechar(f) : S.folha ? fechar(f, false) : f();
