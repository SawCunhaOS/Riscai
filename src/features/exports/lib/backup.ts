// Backup file: the same format as the prototype, so a backup made there restores here. Untrusted input is checked field by field.
import { chaveDe, isoLocal, paraData } from '@/shared/lib/format';
import { MEDIDAS, type Compra, type CompraAberta, type Dados, type Emb, type EmCasa, type Ingrediente, type Item, type ItemCompra, type Lista, type Nome, type Pedido, type Perfil, type Receita, type Valores } from '@/shared/lib/model';

export const FORMATO = 'lista-compras-backup';
export type Motivo = 'nao_e_backup' | 'danificado' | 'versao_nova' | 'vazio' | 'grande';
export const MOTIVOS: Record<Motivo, string> = { nao_e_backup: 'Isso não é um backup do Riscaí.', danificado: 'O backup está incompleto ou danificado.', versao_nova: 'Esse backup foi feito numa versão mais nova do app.', vazio: 'Esse backup está vazio.', grande: 'O arquivo é grande demais para ser um backup do Riscaí.' };
export type Lido = { ok: true; criadoEm: Date; dados: Dados } | { ok: false; motivo: Motivo };

export const textoBackup = (d: Dados, agora = new Date()) => JSON.stringify({ formato: FORMATO, versao: 1, criadoEm: agora.toISOString(), dados: { ...d, exemplo: false } });

type Obj = Record<string, unknown>;
class Falha extends Error {}
const exigir: (c: unknown) => asserts c = (c) => { if (!c) throw new Falha(); };
const obj = (v: unknown): Obj => { exigir(v && typeof v === 'object' && !Array.isArray(v)); return v as Obj; };
const int = (v: unknown, a: number, z: number) => { exigir(Number.isInteger(v) && (v as number) >= a && (v as number) <= z); return v as number; };
const bool = (v: unknown) => { exigir(typeof v === 'boolean'); return v; };
const nulo = <T,>(v: unknown, f: (x: unknown) => T): T | null => v == null ? null : f(v);
const txt = (v: unknown, n: number) => { exigir(typeof v === 'string' && v.trim() && v.length <= n); return v; };
const id = (v: unknown) => { exigir(typeof v === 'string' && /^[A-Za-z0-9-]{1,40}$/.test(v)); return v; };
const dia = (v: unknown) => { exigir(typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && isoLocal(paraData(v)) === v); return v; };
const ms = (v: unknown) => int(v, 0, 9e15);
const um = <T extends string>(v: unknown, op: readonly T[]) => { exigir(op.includes(v as T)); return v as T; };
const col = <T extends { id: string }>(v: unknown, f: (x: Obj) => T): T[] => {
  exigir(Array.isArray(v) && v.length <= 20000);
  const r = (v as unknown[]).map((x) => f(obj(x)));
  exigir(new Set(r.map((x) => x.id)).size === r.length);
  return r;
};
const emb = (e: unknown): Emb => { const o = obj(e); return { tipo: um(o.tipo, ['massa', 'volume', 'contagem'] as const), base: int(o.base, 1, 1e8) }; };
const vals = (v: Obj): Valores => ({ modo: um(v.modo, ['un', 'kg'] as const), qtdUn: int(v.qtdUn, 1, 999), pesoG: int(v.pesoG, 1, 99999), pesoConf: bool(v.pesoConf), emb: nulo(v.emb, emb), preco: nulo(v.preco, (p) => int(p, 1, 9999999)), precoConf: bool(v.precoConf) });

const quanto = (o: Obj) => ({ qtd: nulo(o.qtd, (q) => int(q, 1, 9_999_000)), med: um(o.med, MEDIDAS) });

/** Reads a backup text. Nothing of it is trusted: ids must exist, numbers stay in range, a cart has an open purchase. */
export function lerBackup(texto: string): Lido {
  const falha = (motivo: Motivo): Lido => ({ ok: false, motivo });
  const t = texto.replace(/^\uFEFF/, '').trim(); if (!t) return falha('nao_e_backup');
  let b: unknown;
  try { b = JSON.parse(t); } catch { return falha(t.includes(FORMATO) ? 'danificado' : 'nao_e_backup'); }
  if (!b || typeof b !== 'object' || (b as Obj).formato !== FORMATO) return falha('nao_e_backup');
  const B = b as Obj;
  if (!Number.isInteger(B.versao) || (B.versao as number) < 1) return falha('danificado');
  if ((B.versao as number) > 1) return falha('versao_nova');
  try {
    const d = obj(B.dados);
    const nomes = (v: unknown) => { const r = col<Nome>(v, (x) => ({ id: id(x.id), nome: txt(x.nome, 80), chave: chaveDe(x.nome as string) })); exigir(new Set(r.map((x) => x.chave)).size === r.length); return r; };
    const produtos = nomes(d.produtos), mercados = nomes(d.mercados);
    const tem = (c: { id: string }[]) => { const s = new Set(c.map((x) => x.id)); return (v: unknown) => { exigir(s.has(v as string)); return v as string; }; };
    const prod = tem(produtos), merc = (v: unknown) => nulo(v, tem(mercados));
    const listas = col<Lista>(d.listas, (l) => ({ id: id(l.id), nome: txt(l.nome, 40), ultimoMercadoId: merc(l.ultimoMercadoId),
      compraAberta: nulo(l.compraAberta, (a): CompraAberta => { const o = obj(a); return { id: id(o.id), data: dia(o.data), avisoVistoEm: nulo(o.avisoVistoEm, dia) }; }) }));
    const lst = tem(listas);
    exigir(listas.length);
    const pedidos = (v: unknown) => { exigir(Array.isArray(v) && v.length > 0 && v.length <= 500); return (v as unknown[]).map((x): Pedido => { const p = obj(x); return { receitaId: id(p.receitaId), nome: txt(p.nome, 60), porcoes: int(p.porcoes, 1, 99), ...quanto(p) }; }); };
    const itens = col<Item>(d.itens, (i) => ({ id: id(i.id), listaId: lst(i.listaId), produtoId: prod(i.produtoId), status: um(i.status, ['pendente', 'carrinho', 'nao_encontrado'] as const), ordem: int(i.ordem, 0, 1e9), ...vals(i), ...(i.marcadoEm == null ? {} : { marcadoEm: ms(i.marcadoEm) }), ...(i.pede == null ? {} : { pede: pedidos(i.pede) }) }));
    const compras = col<Compra>(d.compras, (c) => {
      const its = col<ItemCompra>(c.itens, (i) => ({ id: id(i.id), produtoId: prod(i.produtoId), nome: txt(i.nome, 80), ...vals(i) })); exigir(its.length);
      return { id: id(c.id), listaId: id(c.listaId), listaNome: txt(c.listaNome, 40), ...(c.avulsa === true ? { avulsa: true as const } : {}), mercadoId: merc(c.mercadoId), data: dia(c.data), fechadaEm: ms(c.fechadaEm), itens: its };
    });
    listas.forEach((l) => exigir(!!l.compraAberta === itens.some((i) => i.listaId === l.id && i.status === 'carrinho')));
    const receitas = d.receitas == null ? [] : col<Receita>(d.receitas, (r) => { const ings = col<Ingrediente>(r.ingredientes, (i) => ({ id: id(i.id), nome: txt(i.nome, 80), ...quanto(i) })); exigir(ings.length);
      exigir(typeof r.preparo === 'string' && r.preparo.length <= 4000); return { id: id(r.id), nome: txt(r.nome, 60), porcoes: int(r.porcoes, 1, 99), ingredientes: ings, preparo: r.preparo }; });
    exigir(d.casa == null || (Array.isArray(d.casa) && d.casa.length <= 2000));
    const casa = ((d.casa ?? []) as unknown[]).map((x): EmCasa => { const e = obj(x); exigir(e.sempre == null || e.sempre === true); return { nome: txt(e.nome, 80), ...(e.sempre ? { sempre: true as const } : {}), ...(e.acabouEm == null ? {} : { acabouEm: ms(e.acabouEm) }) }; });
    if (!itens.length && !compras.length && !receitas.length) return falha('vazio');
    // optional (older backups and the prototype's have none); checked like the rest
    const perfil = nulo(d.perfil, (p): Perfil => { const o = obj(p), m = merc(o.mercadoId); return { nome: txt(o.nome, 40), ...(m ? { mercadoId: m } : {}) }; });
    const criado = new Date(B.criadoEm as string); exigir(!isNaN(criado.getTime()));
    return { ok: true, criadoEm: criado, dados: { versao: 1, listaAtivaId: lst(d.listaAtivaId), exemplo: false, listas, produtos, mercados, itens, compras, ...(perfil ? { perfil } : {}), ...(receitas.length ? { receitas } : {}), ...(casa.length ? { casa } : {}) } };
  } catch { return falha('danificado'); }
}
