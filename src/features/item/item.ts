// F1, the item sheet: open, save (asking "is that right?" when the price doubles or halves), status, remove.
import { S, agendarRasc, aplicar, comDesfazer, depois, emit, gravarRasc } from '@/app/store';
import { $, abrir, aoTentarFechar, fechar, sair, tentarFechar } from '@/app/navegacao';
import { navegar, pilha, semFolhas } from '@/app/rota';
import type { Ctx, F1 } from '@/app/folhas';
import { avisoPouco, lerF1, poucoDemais, rascunhoDe, type Rascunho } from './lib/item';
import { confirmados, muitoDiferente, porMedida, renovarEstimados, textoMedida } from '@/shared/lib/calc';
import { brl, chaveDe, limpo } from '@/shared/lib/format';
import { acharOuCriar, ajustarAberta, itensDe, nomeItem, produto, registros, type Dados, type Item, type ItemCompra } from '@/shared/lib/model';

export const alvoF1 = (ctx: Ctx, d: Dados = S.dados): Item | ItemCompra | undefined => ctx.tipo === 'item' ? d.itens.find((i) => i.id === ctx.id) : d.compras.find((c) => c.id === ctx.compraId)?.itens.find((i) => i.id === ctx.id);
export const sujo = (f: F1) => JSON.stringify(f.r) !== f.base;
const repetido = (f: F1) => f.ctx.tipo === 'item' && itensDe(S.dados, (f.orig as Item).listaId).some((i) => i.id !== f.orig.id && produto(S.dados, i.produtoId).chave === chaveDe(f.r.nome));
export const ler = (f: F1) => lerF1(f.r, f.orig, repetido(f));

export function abrirF1(ctx: Ctx, origem?: HTMLElement | null, extra: Partial<F1> & { r?: Rascunho } = {}) {
  const ir = () => {
    const v = alvoF1(ctx); if (!v) return;
    const nome = ctx.tipo === 'item' ? nomeItem(S.dados, v as Item) : (v as ItemCompra).nome;
    abrir({ tipo: 'f1', ctx, nome, orig: v, r: extra.r ?? rascunhoDe(v, nome), base: JSON.stringify(rascunhoDe(v, nome)), erros: {}, guardado: {}, pergunta: null, depois: null, ...extra }, origem);
    if (ctx.tipo === 'item' && v.preco == null && !extra.r) depois(() => $('#f1-preco')?.focus()); // "Pôr preço": straight to typing
  };
  const f = S.folha;
  if (f?.tipo === 'f1' && sujo(f)) { if (f.ctx.id === ctx.id) return; tentarFechar(() => fechar(ir, false)); }
  else if (f?.tipo === 'f2' && extra.volta) ir();
  else if (f) fechar(ir, false);
  else ir();
}

/** Every keystroke: the draft survives a reload (rasc.f1). */
export function mudouF1(f: F1) { f.pergunta = null; S.rasc.f1 = sujo(f) ? { ctx: f.ctx, r: f.r } : null; agendarRasc(); emit(); }

/* Back during the question returns to editing; with unsaved values, closing asks first. */
aoTentarFechar((f, depoisDe) => {
  if (f.tipo !== 'f1') return false;
  if (f.pergunta && !depoisDe) { f.pergunta = null; f.depois = null; emit(); depois(() => $('#f1-salvar')?.focus()); return true; }
  if (sujo(f)) { f.pergunta = 'salvar'; f.depois = depoisDe ?? null; emit(); depois(() => $('#folha-pe button')?.focus()); return true; }
  return false;
});

const porQuanto = (v: { preco: number; emb: ItemCompra['emb']; modo: ItemCompra['modo'] }) => brl(v.preco) + (v.emb ? ' por ' + textoMedida(v.emb.tipo, v.emb.base) : v.modo === 'kg' ? ' o quilo' : '');

export async function salvarF1(mantido = false, depoisDe: (() => void) | null = null) {
  const f = S.folha; if (f?.tipo !== 'f1') return;
  const { erros, v } = ler(f), { ctx, orig } = f;
  f.erros = erros;
  if (Object.values(erros).some(Boolean)) {
    f.pergunta = null; if (erros.nome) f.editaNome = true; if (erros.emb) f.abreEmb = true; emit();
    depois(() => $('#folha [aria-invalid=true]')?.focus()); return;
  }
  const mudou = v.preco !== orig.preco || v.modo !== orig.modo || JSON.stringify(v.emb) !== JSON.stringify(orig.emb);
  if (!mantido && v.preco != null && v.precoConf && mudou) {
    const dt = ctx.tipo === 'compra' ? S.dados.compras.find((c) => c.id === ctx.compraId)!.data : '9999';
    const ref = confirmados(registros(S.dados, orig.produtoId).filter((x) => !(ctx.tipo === 'compra' && x.compraId === ctx.compraId && x.id === ctx.id) && x.data <= dt))[0];
    const novo = { ...v, preco: v.preco };
    if (ref && muitoDiferente(ref, novo)) {
      f.pergunta = `${porQuanto(novo)} é bem ${porMedida(novo).valor > porMedida(ref).valor ? 'mais' : 'menos'} que da última vez: ${porQuanto(ref)}.`;
      f.depois = depoisDe; emit(); depois(() => $('#folha-pe button')?.focus()); return;
    }
    if (!ref && poucoDemais(v.preco)) { f.pergunta = avisoPouco(v.preco); f.depois = depoisDe; emit(); depois(() => $('#folha-pe button')?.focus()); return; }
  }
  const nome = limpo(f.r.nome);
  /* a name never used is a correction: the history follows; an existing name joins that product */
  const mudarNome = (d: Dados) => {
    if (nome === f.nome) return null;
    const chave = chaveDe(nome), eu = d.produtos.find((p) => p.id === orig.produtoId);
    if (eu && !d.produtos.some((x) => x.chave === chave)) { eu.nome = nome; eu.chave = chave; return eu; }
    const p = acharOuCriar(d.produtos, nome); if (p.nome !== nome && p.chave === chaveDe(nome)) p.nome = nome; return p;
  };
  let ok: boolean;
  if (ctx.tipo === 'item') ok = await aplicar((d) => { const i = alvoF1(ctx, d) as Item, p = mudarNome(d); Object.assign(i, v); if (p) i.produtoId = p.id; }, { calado: true });
  else ok = await comDesfazer('Compra corrigida.', (d) => { const i = alvoF1(ctx, d) as ItemCompra, p = mudarNome(d), velho = i.produtoId; Object.assign(i, v); if (p) { i.produtoId = p.id; i.nome = nome; } renovarEstimados(d, [velho, i.produtoId]); }, { calado: true });
  if (S.folha !== f) return;
  if (!ok) { f.erroSalvar = true; f.pergunta = null; emit(); return; }
  const t = S.toast; sair(depoisDe ?? undefined); if (t && !S.toast) { S.toast = t; emit(); }
}

export async function mudarStatus(st: 'pendente' | 'nao_encontrado') {
  const f = S.folha; if (f?.tipo !== 'f1') return;
  S.assentando.delete(f.ctx.id);
  const ctx = f.ctx;
  if (await comDesfazer(f.nome + (st === 'pendente' ? ' de volta em A comprar.' : ' em Não encontrados.'), (d) => { const i = alvoF1(ctx, d) as Item; i.status = st; delete i.marcadoEm; ajustarAberta(d, d.listas.find((l) => l.id === i.listaId)); })) sair();
}
export async function tirarItem() {
  const f = S.folha; if (f?.tipo !== 'f1') return;
  const ctx = f.ctx;
  if (await comDesfazer(f.nome + ' saiu da lista.', (d) => { const i = alvoF1(ctx, d) as Item, l = d.listas.find((x) => x.id === i.listaId); d.itens = d.itens.filter((x) => x.id !== i.id); ajustarAberta(d, l); })) sair();
}
/** The last item of a purchase cannot leave it: the purchase itself is offered for deletion. */
export async function tirarDaCompra() {
  const f = S.folha; if (f?.tipo !== 'f1' || f.ctx.tipo !== 'compra') return;
  const ctx = f.ctx, c = S.dados.compras.find((x) => x.id === ctx.compraId); if (!c) return;
  if (c.itens.length === 1) {
    fechar(() => {
      const b = semFolhas(pilha()); if (b[b.length - 1] !== 'compra-' + c.id) navegar([...b, 'compra-' + c.id]);
      S.confExcluir = 'ultimo'; emit();
      depois(() => { const x = $('[data-k=exc-sim]'); if (x) { x.scrollIntoView({ block: 'center' }); x.focus(); } });
    });
    return;
  }
  if (await comDesfazer(f.nome + ' saiu desta compra.', (d) => { const x = d.compras.find((y) => y.id === c.id)!; x.itens = x.itens.filter((i) => i.id !== ctx.id); })) sair();
}

/** A draft left open when the app closed comes back as it was. */
export function retomarF1() {
  const r = S.rasc.f1 as { ctx: Ctx; r: Rascunho } | null; S.rasc.f1 = null;
  const v = r?.ctx && !S.erroLeitura ? alvoF1(r.ctx) : undefined; if (!r || !v) { gravarRasc(); return; }
  if (r.ctx.tipo === 'compra') { const b = semFolhas(pilha()); if (b[b.length - 1] !== 'compra-' + r.ctx.compraId) navegar(['lista', 'compras', 'compra-' + r.ctx.compraId]); }
  abrirF1(r.ctx, null, { r: r.r, reaberto: true, editaNome: r.r.nome !== (r.ctx.tipo === 'item' ? nomeItem(S.dados, v as Item) : (v as ItemCompra).nome) });
  S.rasc.f1 = r;
}
