// The app shell: one grid that becomes phone, tablet and computer by CSS alone (as the prototype).
import { useEffect, useLayoutEffect, type MouseEvent } from 'react';
import { S, anunciar, emit, gravarRasc, grupoVisual, rodarDepois, useApp, type Toast } from './store';
import { itensDe } from '@/shared/lib/model';
import { $, guardarRolagem, fechandoAgora, focarTela, irPara, mDuplo, mLargo, mTablet, mostrarFolha, podar, reabrirFolha, reduzido, rolador, tentarFechar, titulo, tituloVisivel, fechar } from './navegacao';
import { ABAS, NOMES, type Aba } from './rota';
import { FolhaHost } from './FolhaHost';
import { Avisos } from './Avisos';
import { Icone, Marca, Sprite, type NomeIcone } from '@/shared/ui/Icon';
import { CabLista, Campo, Rolagem, Total } from '@/features/lista/ListaTela';
import { ListasPainel } from '@/features/listas/ListasPainel';
import { Indice } from '@/pages/Indice';
import { detalheAtual } from '@/pages/comum';
import { Detalhe } from '@/pages/Detalhe';
import { TEMAS, mudarTema } from '@/features/settings/tema';
import { alvoF1 } from '@/features/item/item';
import { marcarRolagem, marcarToque } from '@/features/lista/lista';
import { sairDoExemplo } from '@/features/welcome/exemplo';

export function Layout() {
  useApp();
  podar();
  const t = S.toast;
  // focus and scroll that wait for this render
  useLayoutEffect(() => { document.title = titulo(); rodarDepois(); });
  useEventos();
  useSumir(t);
  const clicarMenu = (e: MouseEvent<HTMLElement>) => {
    const b = (e.target as HTMLElement).closest<HTMLAnchorElement>('a'); if (!b || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); const tela = b.dataset.tela as Aba;
    if (tela !== S.tela || S.det.length) { irPara(tela); return; }
    tentarFechar(() => { (tela === 'lista' ? rolador() : $('#indice'))?.scrollTo({ top: 0, behavior: reduzido() ? 'auto' : 'smooth' }); focarTela(); }); // active tab: back to the top
  };
  const its = itensDe(S.dados), noCar = its.some((i) => i.status === 'carrinho'), grupoCar = its.some((i) => grupoVisual(i) === 'carrinho');
  const classes = [S.erroLeitura && S.tela !== 'ajustes' && 'sem-leitura', t && 'tem-toast', (noCar || grupoCar) && 'com-carrinho', grupoCar && 'tem-b', !noCar && !grupoCar && 'app-sem-carrinho', S.semAbas && 'sem-abas'].filter(Boolean).join(' ');
  return (
    <>
      <Sprite />
      <div id="app" data-tela={S.tela} className={classes} data-det={S.det.length ? '1' : undefined} data-semdet={S.tela !== 'lista' && !detalheAtual() ? '1' : undefined}>
        <button id="pular" type="button" onClick={() => focarTela()}>Pular para o conteúdo</button>
        <div id="faixa"><FaixaLarga /></div>
        <header className="topo">
          <div className="logo"><Marca classe="m32" /><span>Riscaí</span></div>
          <nav className="menu" aria-label="Principal" onClick={clicarMenu}>
            {ABAS.map((a) => (
              <a key={a} href={'#' + (a === 'lista' ? '/' : '/' + a)} data-tela={a} aria-current={S.tela === a ? 'page' : undefined}>
                <span className="cap"><Icone n={a as NomeIcone} /></span><span className="rot-aba">{NOMES[a]}</span>
              </a>
            ))}
          </nav>
        </header>
        <aside id="lateral">
          <div id="lat-listas" role="region" aria-label="Suas listas"><ListasPainel lateral /></div>
          <button type="button" id="b-tema" onClick={() => { const ks = Object.keys(TEMAS) as (keyof typeof TEMAS)[]; mudarTema(ks[(ks.indexOf(S.tema) + 1) % 3]); anunciar('Tema ' + TEMAS[S.tema].toLowerCase()); }}>
            <Icone n="tema" />{'Tema: ' + TEMAS[S.tema].toLowerCase()}
          </button>
        </aside>
        <CabLista />
        <div id="avisos"><Avisos /></div>
        <Campo />
        <Rolagem />
        <Total />
        <main id="indice" className="fora-lista"><Indice /></main>
        <Detalhe />
        <div id="toast" hidden={!t}>
          <span id="toast-txt">{t?.texto}</span>
          <button type="button" id="toast-acao" hidden={!t?.rotulo} onClick={() => { const x = S.toast; S.toast = null; emit(); x?.acao?.(); }}>{t?.rotulo ?? ''}</button>
          <button type="button" className="btn-icone" id="toast-x" aria-label="Dispensar aviso" onClick={() => { S.toast = null; emit(); }}><Icone n="x" /></button>
        </div>
        <FolhaHost />
      </div>
      <div className="oculto" id="anuncio" role="status">{S.anuncio}</div>
    </>
  );
}

/** On tablet and computer the example band sits above everything; on the phone it scrolls with each screen. */
function FaixaLarga() { return mTablet.matches ? <Faixa /> : null; }
export function Faixa() {
  if (S.modo !== 'exemplo') return null;
  return <div className="faixa"><span>Dados de exemplo</span><button type="button" data-k="sair-ex" onClick={(e) => sairDoExemplo(e.currentTarget)}>Sair do exemplo</button></div>;
}
export const FaixaCel = () => mTablet.matches ? null : <Faixa />;

/** The notice leaves by itself: 10 s with an action, 5 s without. It waits while it has focus or the pointer, and while the app is hidden. */
function useSumir(t: Toast | null) {
  useEffect(() => {
    if (!t || t.fica) return;
    let id = 0;
    const tentar = () => {
      const n = $('#toast');
      if (document.hidden || n?.matches(':focus-within') || (matchMedia('(hover:hover)').matches && n?.matches(':hover'))) { id = window.setTimeout(tentar, 2000); return; }
      if (S.toast === t) { S.toast = null; emit(); }
    };
    id = window.setTimeout(tentar, t.rotulo ? 10000 : 5000);
    return () => clearTimeout(id);
  }, [t]);
}

/** Window and media events, wired once. */
function useEventos() {
  useEffect(() => {
    const ctl = new AbortController(), o = { signal: ctl.signal };
    const render = () => emit();
    /* M5: when the action removed the control that had focus, focus goes somewhere visible; by touch, without opening the keyboard */
    document.addEventListener('click', (e) => {
      const alvo = (e.target as HTMLElement).closest?.('button,a,input'), teclado = e.detail === 0; if (!alvo) return;
      setTimeout(() => {
        const a = document.activeElement, some = (x: Element | null) => !x || x === document.body || !x.isConnected || !x.checkVisibility();
        if (!some(a) || !some(alvo)) return;
        const n = S.tela === 'lista' ? $(teclado ? '#novo' : '#h-comprar') : tituloVisivel();
        if (n?.checkVisibility()) { if (!n.matches('input')) n.tabIndex = -1; n.focus({ preventScroll: true }); }
      });
    }, o);
    document.addEventListener('keydown', (e) => {
      const d = $<HTMLDialogElement>('#folha');
      if (e.key === 'Escape' && S.folha && d && !d.matches(':modal') && !e.defaultPrevented) { e.preventDefault(); tentarFechar(); return; }
      if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const li = (e.target as HTMLElement).closest?.('.linha'); if (!li) return;
      e.preventDefault(); const preco = (e.target as HTMLElement).matches('.preco'), foca = (l: Element | undefined, p: boolean) => l?.querySelector<HTMLElement>(p ? '.preco' : 'input')?.focus();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { foca(li, e.key === 'ArrowRight'); return; }
      const todas = [...document.querySelectorAll('#rolagem .linha')], alvo = todas[todas.indexOf(li) + (e.key === 'ArrowDown' ? 1 : -1)];
      foca(alvo, preco); alvo?.scrollIntoView({ block: 'nearest' });
    }, o);
    addEventListener('pointerdown', () => marcarToque(true), { capture: true, signal: ctl.signal });
    ['pointerup', 'pointercancel'].forEach((t) => addEventListener(t, () => marcarToque(false), { capture: true, signal: ctl.signal }));
    ['#rolagem', '#colA', '#colB'].forEach((s) => $(s)?.addEventListener('scroll', () => { marcarRolagem(); if (s !== '#colB') guardarRolagem(); }, { passive: true, signal: ctl.signal }));
    /* very short screen: the tabs hide when scrolling down and come back when scrolling up */
    let topoAnt = 0, trocouAbas = 0;
    $('#rolagem')?.addEventListener('scroll', (e) => {
      const el = e.target as HTMLElement, y = el.scrollTop, d = y - topoAnt; if (Math.abs(d) < 12) return; topoAnt = y;
      if (Date.now() - trocouAbas < 300) return;
      const some = innerHeight < 640 && !mTablet.matches && d > 0 && y > 24 && el.scrollHeight - el.clientHeight > 130;
      if (S.semAbas !== some) { S.semAbas = some; trocouAbas = Date.now(); emit(); }
    }, { passive: true, signal: ctl.signal });
    const rede = () => { S.online = navigator.onLine; emit(); };
    addEventListener('online', rede, o); addEventListener('offline', rede, o);
    addEventListener('pagehide', gravarRasc, o);
    document.addEventListener('visibilitychange', () => { if (document.hidden) gravarRasc(); else emit(); }, o);
    mLargo.addEventListener('change', () => { if (S.folha) { if (S.folha.tipo === 'f3') fechar(); else reabrirFolha(); } emit(); }, o);
    mDuplo.addEventListener('change', render, o);
    mTablet.addEventListener('change', () => { emit(); requestAnimationFrame(() => { const r = rolador(); if (r) r.scrollTop = S.rasc.rolagem[S.dados.listaAtivaId] ?? 0; }); }, o);
    let tRes = 0; addEventListener('resize', () => { clearTimeout(tRes); tRes = window.setTimeout(render, 100); }, o);
    const d = $<HTMLDialogElement>('#folha');
    d?.addEventListener('cancel', (e) => { e.preventDefault(); tentarFechar(); }, o);
    /* a second Escape in a row closes the dialog even with cancel stopped: reopen so the draft is not lost */
    d?.addEventListener('close', () => { if (!fechandoAgora() && S.folha) mostrarFolha(); }, o);
    d?.addEventListener('mousedown', (e) => {
      if (e.target !== d || !d.matches(':modal') || S.folha?.tipo === 'f7') return;
      const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { e.preventDefault(); tentarFechar(); }
    }, o);
    if (window.visualViewport) {
      const vv = window.visualViewport, st = document.documentElement.style;
      const medir = () => {
        const a = document.activeElement as HTMLElement | null, tec = !!a?.matches('input,textarea') && vv.scale < 1.05 && innerHeight - vv.height > 120;
        document.body.classList.toggle('teclado', tec);
        if (tec) { st.setProperty('--alt', vv.height + 'px'); st.setProperty('--tecl', Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px'); a?.scrollIntoView({ block: 'nearest' }); }
        else { st.removeProperty('--alt'); st.removeProperty('--tecl'); }
      };
      vv.addEventListener('resize', medir, o); vv.addEventListener('scroll', medir, o);
    }
    return () => ctl.abort();
  }, []);
}
/** Another tab removed the item being edited. */
export function conferirFolhaFora() {
  const f = S.folha; if (f?.tipo === 'f1' && !alvoF1(f.ctx)) { fechar(); return true; }
  return false;
}
