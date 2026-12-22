// The list screen's actions: write down, tick, the one-second settle into the cart, switching lists.
import { S, agendarRasc, anunciar, aplicar, avisar, comDesfazer, depois, emit, emitAgora, gravarRasc } from '@/app/store';
import { $, guardarRolagem, mTablet, reduzido, restaurarRolagem, semPerder, tentarFechar } from '@/app/navegacao';
import { navegar } from '@/app/rota';
import { anotar, marcar } from './lib/acoes';
import { resumo } from '@/shared/lib/calc';
import { brl, chaveDe, limpo, uid } from '@/shared/lib/format';
import { itensDe, lista, nomeItem, produto } from '@/shared/lib/model';
import { abrirF1 } from '@/features/item/item';

/** Rows of the active list, by item id, for measuring and animating. */
export const linhas = new Map<string, HTMLLIElement>();
let tAssenta = 0, tocando = false, rolouEm = 0;
export const marcarToque = (v: boolean) => { tocando = v; };
export const marcarRolagem = () => { rolouEm = Date.now(); };

export const textoCampo = () => S.rasc.campo[lista(S.dados).id] ?? '';
export function mudarCampo(v: string) { S.rasc.campo[lista(S.dados).id] = v; agendarRasc(); emit(); }

export function mostrarLinha(id: string, destacar = false) {
  const li = linhas.get(id); if (!li) return;
  li.scrollIntoView({ block: 'nearest' });
  if (destacar) { li.classList.remove('destaque'); void li.offsetWidth; li.classList.add('destaque'); }
}

/** Writes an item down. A repeated name shows the one already there, with "Aumentar quantidade". */
export async function adicionar(bruto: string, manterFoco = true) {
  const campo = $<HTMLInputElement>('#novo'), nome = limpo(bruto);
  if (manterFoco) campo?.focus(); // before saving: iOS only opens the keyboard inside the tap
  if (!nome) return;
  const lid = lista(S.dados).id, rep = itensDe(S.dados).find((i) => produto(S.dados, i.produtoId).chave === chaveDe(nome));
  const limpar = () => { delete S.rasc.campo[lid]; gravarRasc(); emit(); };
  if (rep) {
    limpar(); mostrarLinha(rep.id, true);
    avisar(nomeItem(S.dados, rep) + (rep.status === 'carrinho' ? ' já está no carrinho.' : ' já está na lista.'), 'Aumentar quantidade', () => {
      const i = S.dados.itens.find((x) => x.id === rep.id); if (!i) return;
      if (i.modo === 'kg') { abrirF1({ tipo: 'item', id: i.id }); return; }
      tentarFechar(() => { const q = (S.dados.itens.find((x) => x.id === rep.id)?.qtdUn ?? 1) + 1; void comDesfazer(nomeItem(S.dados, i) + ': agora ' + q + ' un.', (d) => { const x = d.itens.find((y) => y.id === rep.id); if (x) x.qtdUn = q; }); });
    });
    depois(() => mostrarLinha(rep.id, true)); // again: the toast made the list shorter
  } else {
    const id = uid();
    const ok = await aplicar((d) => { anotar(d, lid, nome, id); }, { calado: true });
    if (!ok) { S.erroSalvar = { tentar: () => { S.erroSalvar = null; void adicionar(nome); } }; emit(); }
    else { limpar(); depois(() => mostrarLinha(id)); anunciar(nome + ' anotado'); }
  }
}

/** One tap: in the cart or back. The row waits a second in place, so a quick sequence of taps never jumps under the finger. */
export async function alternar(id: string) {
  const it = S.dados.itens.find((i) => i.id === id); if (!it) return;
  const pegar = it.status !== 'carrinho', antes = S.assentando.get(id) ?? it.status, tinha = S.assentando.has(id);
  S.assentando.set(id, antes);
  const ok = await aplicar((d) => marcar(d, id, pegar, Date.now(), antes === 'carrinho'));
  if (!ok) { if (!tinha) S.assentando.delete(id); emit(); return; }
  const agora = S.dados.itens.find((i) => i.id === id); if (!agora) return;
  const r = resumo(itensDe(S.dados).filter((i) => i.status === 'carrinho'));
  anunciar(nomeItem(S.dados, agora) + (agora.status === 'carrinho' ? ' no carrinho. ' : ' de volta em A comprar. ') + 'Total ' + brl(r.total));
  agendarAssento(1000);
}
function agendarAssento(ms: number) {
  clearTimeout(tAssenta);
  tAssenta = window.setTimeout(() => { if (tocando || Date.now() - rolouEm < 300) { agendarAssento(300); return; } assentar(); }, ms);
}
/** Moves the waiting rows to their groups; the moved rows fly there, the others slide. */
export function assentar(animado = true) {
  clearTimeout(tAssenta);
  if (!S.assentando.size) return;
  const movidos = new Set(itensDe(S.dados).filter((i) => S.assentando.has(i.id) && S.assentando.get(i.id) !== i.status).map((i) => i.id));
  const antes = new Map([...linhas].map(([id, li]) => [id, li.getBoundingClientRect()]));
  const foco = document.activeElement as HTMLElement | null, liFoco = foco?.closest<HTMLElement>('.linha');
  let proximo: HTMLElement | undefined;
  if (liFoco && movidos.has(liFoco.dataset.id!) && foco!.matches(':focus-visible')) {
    const irmaos = [...liFoco.parentNode!.children] as HTMLElement[], livres = (x: HTMLElement) => !movidos.has(x.dataset.id!), k = irmaos.indexOf(liFoco);
    proximo = irmaos.slice(k + 1).find(livres) ?? irmaos.slice(0, k).reverse().find(livres);
  }
  S.assentando.clear(); emitAgora();
  proximo?.querySelector('input')?.focus({ preventScroll: true });
  if (!animado || reduzido() || !movidos.size || S.tela !== 'lista') return;
  const area = (mTablet.matches ? $('#app') : $('#rolagem'))!.getBoundingClientRect();
  const voo = document.createElement('div');
  voo.className = 'voo'; voo.setAttribute('aria-hidden', 'true'); voo.inert = true;
  voo.style.cssText = `left:${area.left}px;top:${area.top}px;width:${area.width}px;height:${area.height}px`;
  document.body.append(voo);
  const jeito = { duration: 240, easing: 'cubic-bezier(.3,0,.2,1)' };
  for (const [id, li] of linhas) {
    const a = antes.get(id), b = li.getBoundingClientRect(); if (!a || !a.width || !b.width) continue;
    const dx = a.left - b.left, dy = a.top - b.top; if (!dx && !dy) continue;
    if (!movidos.has(id)) { li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], jeito); continue; }
    const f = li.cloneNode(true) as HTMLElement; f.style.cssText = `left:${b.left - area.left}px;top:${b.top - area.top}px;width:${b.width}px`;
    voo.append(f); f.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], jeito); li.animate([{ opacity: 0 }, { opacity: 0 }], 240);
  }
  setTimeout(() => voo.remove(), 250);
}

export const limparListasUI = () => { S.listasUI = { opcoes: null, renomear: null, criando: false, erro: '', texto: null }; };
export function trocarLista(id: string) {
  if (id === lista(S.dados).id && S.tela === 'lista') return;
  semPerder(() => {
    assentar(false); guardarRolagem(); limparListasUI(); S.confDesmarcar = false; linhas.clear();
    void aplicar((d) => { d.listaAtivaId = id; }, { leve: true }).then(() => depois(restaurarRolagem));
    navegar(['lista']);
  });
}
