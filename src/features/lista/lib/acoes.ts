// Changes to the data, as pure functions over a draft copy (the store clones, applies, saves).
import { renovarEstimados, valoresIniciais } from '@/shared/lib/calc';
import { limpo, uid } from '@/shared/lib/format';
import { acharOuCriar, ajustarAberta, itensDe, padrao, produto, type Dados } from '@/shared/lib/model';
import { nomeLivre, type ListaRecebida } from '@/features/compartilhar/lib/link';

/** Market chosen in a form: an existing id, "no market" (null) or a new name typed in `novo`. */
export interface EscolhaMercado { mercadoId: string | null; novo: string | null }
export const resolverMercado = (d: Dados, s: EscolhaMercado) => s.novo != null ? (limpo(s.novo) ? acharOuCriar(d.mercados, s.novo).id : null) : s.mercadoId;

/** Adds an item to a list, starting from the last purchase of that product. A typed quantity counts units, even of what was last bought by weight. */
export function anotar(d: Dados, listaId: string, nome: string, id = uid(), qtd: number | null = null) {
  const p = acharOuCriar(d.produtos, nome), v = valoresIniciais(d, p.id);
  d.itens.push({ id, listaId, produtoId: p.id, status: 'pendente', ordem: Math.max(0, ...d.itens.map((i) => i.ordem)) + 1, ...(qtd == null ? v : v.modo === 'un' ? { ...v, qtdUn: qtd } : { ...padrao, qtdUn: qtd }) });
  return id;
}

/** Puts an item in the cart or back in "A comprar"; the cart's open purchase follows. */
export function marcar(d: Dados, id: string, pegar: boolean, agora: number, jaEstavaNoCarrinho: boolean) {
  const i = d.itens.find((x) => x.id === id); if (!i) return;
  if (!pegar) { i.status = 'pendente'; delete i.marcadoEm; }
  else { i.status = 'carrinho'; if (!jaEstavaNoCarrinho || !i.marcadoEm) i.marcadoEm = agora; }
  ajustarAberta(d, d.listas.find((l) => l.id === i.listaId));
}

/**
 * Closes the purchase: the cart becomes a purchase (same id as the open one, so a retry never duplicates it),
 * what was left stays in the list as "to buy" with prices unconfirmed, unless `tirar` takes it out.
 */
export function fecharCompra(d: Dados, lid: string, cid: string, f: EscolhaMercado & { data: string; tirar: Set<string> }, agora: number) {
  const l = d.listas.find((x) => x.id === lid); if (!l) return;
  const car = itensDe(d, lid).filter((i) => i.status === 'carrinho').sort((a, b) => a.ordem - b.ordem), mercadoId = resolverMercado(d, f);
  if (!d.compras.some((c) => c.id === cid)) d.compras.push({ id: cid, listaId: lid, listaNome: l.nome, mercadoId, data: f.data, fechadaEm: agora,
    itens: car.map((i) => ({ id: i.id, produtoId: i.produtoId, nome: produto(d, i.produtoId).nome, modo: i.modo, qtdUn: i.qtdUn, pesoG: i.pesoG, pesoConf: i.pesoConf, emb: i.emb, preco: i.preco, precoConf: i.precoConf })) });
  d.itens = d.itens.filter((i) => i.listaId !== lid || (i.status !== 'carrinho' && !f.tirar.has(i.id)));
  itensDe(d, lid).forEach((i) => { i.status = 'pendente'; i.precoConf = i.pesoConf = false; });
  if (mercadoId) l.ultimoMercadoId = mercadoId;
  l.compraAberta = null;
  renovarEstimados(d, car.map((i) => i.produtoId));
  return mercadoId;
}

/** A one-off purchase: one item, no list, market optional. Returns the market used, for the next one. */
export function registrarAvulsa(d: Dados, a: EscolhaMercado & { nome: string; preco: number | null; data: string }, cid: string, agora: number) {
  const p = acharOuCriar(d.produtos, a.nome), ult = valoresIniciais(d, p.id), mercadoId = resolverMercado(d, a);
  d.compras.push({ id: cid, listaId: 'avulsa', listaNome: 'Avulsa', avulsa: true, mercadoId, data: a.data, fechadaEm: agora,
    itens: [{ id: uid(), produtoId: p.id, nome: p.nome, ...padrao, emb: ult.modo === 'un' ? ult.emb : null, preco: a.preco, precoConf: a.preco != null }] });
  renovarEstimados(d, [p.id]);
  return mercadoId;
}

/** Saves a received list as a new list of this device; a taken name gets "(2)". Returns the new list id. */
export function salvarRecebida(d: Dados, r: ListaRecebida, id = uid()) {
  d.listas.push({ id, nome: nomeLivre(r.nome, d.listas.map((l) => l.nome)), ultimoMercadoId: null, compraAberta: null });
  d.listaAtivaId = id;
  for (const x of r.itens) {
    const p = acharOuCriar(d.produtos, x.nome), base = valoresIniciais(d, p.id), igual = base.modo === x.modo && JSON.stringify(base.emb) === JSON.stringify(x.emb);
    d.itens.push({ id: uid() + d.itens.length, listaId: id, produtoId: p.id, status: 'pendente', ordem: Math.max(0, ...d.itens.map((i) => i.ordem)) + 1,
      ...padrao, modo: x.modo, qtdUn: x.qtdUn, pesoG: x.pesoG, emb: x.emb, preco: igual ? base.preco : null });
  }
  return id;
}
