// Data model of the app (same shape as the prototype's backup) and read-only queries over it.
import { chaveDe, hoje, limpo, uid } from './format';

export type Modo = 'un' | 'kg';
export type TipoEmb = 'massa' | 'volume' | 'contagem';
export interface Emb { tipo: TipoEmb; base: number }
/** Quantity and price of an item. Money is always integer cents; weight is integer grams. */
export interface Valores { modo: Modo; qtdUn: number; pesoG: number; pesoConf: boolean; emb: Emb | null; preco: number | null; precoConf: boolean }
export type Status = 'pendente' | 'carrinho' | 'nao_encontrado';
/** Measures of an ingredient, as recipes write them. */
export const MEDIDAS = ['un', 'g', 'kg', 'ml', 'L', 'xicara', 'sopa', 'cha', 'dente', 'lata', 'pacote', 'pitada', 'gosto'] as const;
export type Med = (typeof MEDIDAS)[number];
/** `qtd` in integer thousandths; null when the recipe gives none. */
export interface Ingrediente { id: string; nome: string; qtd: number | null; med: Med }
export interface Receita { id: string; nome: string; porcoes: number; ingredientes: Ingrediente[]; preparo: string }
/** What a recipe asks of a list item, already scaled; the name stays even if the recipe is deleted. */
export interface Pedido { receitaId: string; nome: string; porcoes: number; qtd: number | null; med: Med }
/** At home: always there, or ran out at that moment (a later purchase ends it). By name, so it needs no product. */
export interface EmCasa { nome: string; sempre?: true; acabouEm?: number }
export interface Item extends Valores { id: string; listaId: string; produtoId: string; status: Status; ordem: number; marcadoEm?: number; pede?: Pedido[] }
export interface ItemCompra extends Valores { id: string; produtoId: string; nome: string }
export interface Compra { id: string; listaId: string; listaNome: string; avulsa?: true; mercadoId: string | null; data: string; fechadaEm: number; itens: ItemCompra[] }
export interface CompraAberta { id: string; data: string; avisoVistoEm: string | null }
export interface Lista { id: string; nome: string; ultimoMercadoId: string | null; compraAberta: CompraAberta | null }
export interface Nome { id: string; nome: string; chave: string }
/** Who uses this device: the name typed at the opening and, optionally, the usual market. Never leaves the device except in a shared list. */
export interface Perfil { nome: string; mercadoId?: string }
export interface Dados { versao: 1; listaAtivaId: string; exemplo: boolean; listas: Lista[]; produtos: Nome[]; mercados: Nome[]; itens: Item[]; compras: Compra[]; perfil?: Perfil; receitas?: Receita[]; casa?: EmCasa[] }
/** One purchase of a product, with the purchase it came from. */
export interface Registro extends ItemCompra { compraId: string; data: string; fechadaEm: number; mercadoId: string | null }

export const padrao: Valores = { modo: 'un', qtdUn: 1, pesoG: 1000, pesoConf: false, emb: null, preco: null, precoConf: false };

export function novoEstado(): Dados {
  return { versao: 1, listaAtivaId: 'l1', exemplo: false, listas: [{ id: 'l1', nome: 'Compra do mês', ultimoMercadoId: null, compraAberta: null }], produtos: [], mercados: [], itens: [], compras: [] };
}

/** Enough structure to render; deep checks are for untrusted input (backup.ts). */
export const valido = (d: unknown): d is Dados => {
  if (!d || typeof d !== 'object') return false;
  const x = d as Partial<Dados>;
  return Array.isArray(x.listas) && x.listas.length > 0 && Array.isArray(x.itens) && Array.isArray(x.compras) && Array.isArray(x.produtos) && Array.isArray(x.mercados);
};

export const lista = (d: Dados) => d.listas.find((l) => l.id === d.listaAtivaId) ?? d.listas[0];
export const itensDe = (d: Dados, id = lista(d).id) => d.itens.filter((i) => i.listaId === id);
export const produto = (d: Dados, id: string) => d.produtos.find((p) => p.id === id) ?? { id, nome: '?', chave: '?' };
export const nomeItem = (d: Dados, i: Item) => produto(d, i.produtoId).nome;
export const nomeMercado = (d: Dados, id: string | null | undefined) => (d.mercados.find((m) => m.id === id) ?? { nome: 'Sem mercado' }).nome;
export const tituloCompra = (d: Dados, c: Compra) => c.avulsa ? c.itens[0].nome + (c.itens.length > 1 ? ' e mais ' + (c.itens.length - 1) : '') : nomeMercado(d, c.mercadoId);
/** On a one-off purchase the title is the item's name, so the market moves to the second line. */
export const origemCompra = (d: Dados, c: Compra) => c.avulsa ? 'Avulsa · ' + nomeMercado(d, c.mercadoId) : c.listaNome;
export const registros = (d: Dados, pid: string): Registro[] => d.compras.flatMap((c) => c.itens.filter((i) => i.produtoId === pid).map((i) => ({ ...i, compraId: c.id, data: c.data, fechadaEm: c.fechadaEm, mercadoId: c.mercadoId })));
export const recentes = (a: { data: string; fechadaEm: number }, b: { data: string; fechadaEm: number }) => b.data.localeCompare(a.data) || b.fechadaEm - a.fechadaEm;
export const comprasOrd = (d: Dados) => [...d.compras].sort(recentes);
export const temDados = (d: Dados) => d.itens.length > 0 || d.compras.length > 0 || d.listas.length > 1 || !!d.receitas?.length;

/** Finds a product or market by its key, or creates it (mutates `col`). */
export function acharOuCriar(col: Nome[], nome: string): Nome {
  const chave = chaveDe(nome);
  let x = col.find((p) => p.chave === chave);
  if (!x) col.push(x = { id: uid(), nome: limpo(nome), chave });
  return x;
}

/** Keeps the open purchase in step with the cart: a cart with items has a date, an empty one has none. */
export function ajustarAberta(d: Dados, l: Lista | undefined) {
  if (!l) return;
  const cheio = itensDe(d, l.id).some((i) => i.status === 'carrinho');
  if (!cheio) l.compraAberta = null;
  else if (!l.compraAberta) l.compraAberta = { id: uid(), data: hoje(), avisoVistoEm: null };
}
