// Recipes: quantities as people write them ("1 1/2 xícara"), scaled by servings, and turned into items of a shopping list. Pure functions.
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import { valoresIniciais } from '@/shared/lib/calc';
import { chaveDe, fmtNum, limpo, plural, uid } from '@/shared/lib/format';
import { MEDIDAS, acharOuCriar, itensDe, type Dados, type Ingrediente, type Item, type Med, type Pedido, type Receita } from '@/shared/lib/model';
import { nomeLivre } from '@/features/compartilhar/lib/link';

export const NOME_MED: Record<Med, string> = { un: 'unidade', g: 'g', kg: 'kg', ml: 'ml', L: 'L', xicara: 'xícara', sopa: 'colher (sopa)', cha: 'colher (chá)', dente: 'dente', lata: 'lata', pacote: 'pacote', pitada: 'pitada', gosto: 'a gosto' };
const VARIOS: Partial<Record<Med, string>> = { xicara: 'xícaras', sopa: 'colheres (sopa)', cha: 'colheres (chá)', dente: 'dentes', lata: 'latas', pacote: 'pacotes', pitada: 'pitadas' };
const METRICAS: Partial<Record<Med, [Med, number]>> = { g: ['g', 1], kg: ['g', 1000], ml: ['ml', 1], L: ['ml', 1000] };
const FRACOES: [number, string][] = [[250, '1/4'], [333, '1/3'], [500, '1/2'], [667, '2/3'], [750, '3/4']];
export const MAX_QTD = 9_999_000;

/** Quantities are integer thousandths. "1/2", "1 1/2", "0,5", "½". Null when it is not a quantity. */
export function lerQuanto(texto: string): number | null {
  const t = limpo(texto.replace('¼', ' 1/4').replace('½', ' 1/2').replace('¾', ' 3/4')).replace(',', '.');
  const f = /^(?:(\d{1,4}) )?(\d{1,2})\s?\/\s?(\d{1,2})$/.exec(t), n = f ? Number(f[1] ?? 0) + Number(f[2]) / Number(f[3]) : /^\d{1,4}(\.\d{1,3})?$/.test(t) ? Number(t) : NaN;
  const m = Math.round(n * 1000);
  return Number.isFinite(m) && m > 0 && m <= MAX_QTD ? m : null;
}
/** Spoons and cups read as fractions; the rest as decimals. */
export function textoNumero(q: number): string {
  const int = Math.floor(q / 1000), f = FRACOES.find(([v]) => Math.abs(q % 1000 - v) <= 8);
  return f ? (int ? int + ' ' : '') + f[1] : fmtNum.format(Math.round(q / 10) / 100);
}
export function textoQuanto(qtd: number | null, med: Med): string {
  if (med === 'gosto') return 'a gosto';
  if (qtd == null) return '';
  const mt = METRICAS[med];
  if (mt) { const b = qtd * mt[1] / 1000; return b >= 1000 ? fmtNum.format(Math.round(b) / 1000) + (mt[0] === 'g' ? ' kg' : ' L') : fmtNum.format(Math.round(b * 10) / 10) + ' ' + mt[0]; }
  return textoNumero(qtd) + ' ' + (med === 'un' ? 'un' : qtd > 1000 ? VARIOS[med]! : NOME_MED[med]);
}
export const escalar = (qtd: number | null, de: number, para: number) => qtd == null ? null : Math.min(MAX_QTD, Math.max(1, Math.round(qtd * para / de)));

/** What the recipes ask of one item: same measures add up ("receitas pedem 1,3 kg"). */
export function textoPede(ps: Pedido[] | undefined): string {
  if (!ps?.length) return '';
  const soma = new Map<Med, number | null>();
  for (const p of ps) { const mt = METRICAS[p.med], k = mt?.[0] ?? p.med, q = p.qtd == null ? null : mt ? p.qtd * mt[1] : p.qtd, a = soma.get(k); soma.set(k, a == null ? q : a + (q ?? 0)); }
  const t = [...soma].map(([m, q]) => textoQuanto(q, m)).filter(Boolean).join(' + '), varias = new Set(ps.map((p) => p.receitaId)).size > 1;
  return t ? (varias ? 'receitas pedem ' : 'receita pede ') + t : varias ? 'das receitas' : 'da receita';
}

/** "3 un" of an item that is 3 un says nothing new. */
export const pedeJaContado = (i: Item) => i.modo === 'un' && !i.emb && !!i.pede?.length && i.pede.every((p) => p.med === 'un' && p.qtd != null) && i.pede.reduce((s, p) => s + (p.qtd ?? 0), 0) === i.qtdUn * 1000;

/** Units, cans and packs are bought as counted; anything measured is one unit, and who is at the store picks the pack. */
function quantoComprar(i: Item, ps: Pedido[]) {
  if (i.modo === 'kg') { const g = ps.reduce((s, p) => { const mt = METRICAS[p.med]; return mt?.[0] === 'g' && p.qtd ? s + p.qtd * mt[1] / 1000 : s; }, 0); if (g) i.pesoG = Math.min(99999, Math.max(1, Math.round(g))); return; }
  const conta = i.emb?.tipo === 'contagem' ? 0 : ps.reduce((s, p) => p.qtd && (['un', 'lata', 'pacote'] as Med[]).includes(p.med) ? s + p.qtd : s, 0);
  i.qtdUn = Math.min(999, Math.max(1, Math.ceil(conta / 1000)));
}

export interface Levar { porcoes: number; ids: Set<string>; listaId: string | null }
/** The ticked ingredients go to a list (null: a new one with the recipe's name). What is there already only gets the note; doing it again replaces it. */
export function levarParaLista(d: Dados, r: Receita, { porcoes, ids, listaId }: Levar): { listaId: string; novos: number; ja: number } {
  let lid = listaId;
  if (!lid) { lid = uid(); d.listas.push({ id: lid, nome: nomeLivre(r.nome.slice(0, 40).trim(), d.listas.map((l) => l.nome)), ultimoMercadoId: null, compraAberta: null }); }
  d.listaAtivaId = lid;
  itensDe(d, lid).forEach((i) => { if (i.pede) { i.pede = i.pede.filter((p) => p.receitaId !== r.id); if (!i.pede.length) delete i.pede; } });
  const novos = new Map<string, Item>(), ja = new Set<string>();
  let ordem = Math.max(0, ...d.itens.map((i) => i.ordem));
  for (const g of r.ingredientes) {
    if (!ids.has(g.id)) continue;
    const p = acharOuCriar(d.produtos, g.nome);
    let i = itensDe(d, lid).find((x) => x.produtoId === p.id);
    if (!i) { i = { id: uid() + novos.size, listaId: lid, produtoId: p.id, status: 'pendente', ordem: ++ordem, ...valoresIniciais(d, p.id) }; d.itens.push(i); novos.set(p.id, i); }
    else if (!novos.has(p.id)) ja.add(p.id);
    (i.pede ??= []).push({ receitaId: r.id, nome: r.nome, porcoes, qtd: escalar(g.qtd, r.porcoes, porcoes), med: g.med });
  }
  novos.forEach((i) => { quantoComprar(i, i.pede ?? []); });
  return { listaId: lid, novos: novos.size, ja: ja.size };
}

export const receitasDe = (d: Dados) => [...d.receitas ?? []].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
export const receita = (d: Dados, id: string) => d.receitas?.find((r) => r.id === id);
export const resumoReceita = (r: Receita) => plural(r.porcoes, 'porção', 'porções') + ' · ' + plural(r.ingredientes.length, 'ingrediente', 'ingredientes');
export function salvarReceita(d: Dados, r: Receita) { const rs = d.receitas ??= [], k = rs.findIndex((x) => x.id === r.id); if (k < 0) rs.push(r); else rs[k] = r; }

/* ---------- sharing ---------- */
export const textoReceita = (r: Receita) => [r.nome + ' (' + plural(r.porcoes, 'porção', 'porções') + ')', ...r.ingredientes.map((i) => { const q = textoQuanto(i.qtd, i.med); return '- ' + i.nome + (q ? ': ' + q : ''); }), ...(r.preparo ? ['', 'Modo de preparo', r.preparo] : [])].join('\n');
export interface ReceitaRecebida { de?: string; receita: Omit<Receita, 'id'> }
const LIMITE = 30_000;
/** Wire format, version 1: { v, n: name, p?: sender, q: servings, i: [name, thousandths or null, measure][], m?: method }. */
export const codificarReceita = (r: Receita, de?: string) => compressToEncodedURIComponent(JSON.stringify({ v: 1, n: r.nome, ...(de ? { p: de } : {}), q: r.porcoes, i: r.ingredientes.map((i) => [i.nome, i.qtd, i.med]), ...(r.preparo ? { m: r.preparo } : {}) }));
export const linkDaReceita = (r: Receita, origem: string, de?: string) => origem + '#/recebida?r=' + codificarReceita(r, de);
export const MAX_ING = 60, MAX_PREPARO = 4000;
/** Decodes a received recipe, field by field; null when the link is damaged or not ours. */
export function decodificarReceita(codigo: string | null): ReceitaRecebida | null {
  if (!codigo || codigo.length > LIMITE) return null;
  try {
    const o = JSON.parse(decompressFromEncodedURIComponent(codigo) || 'null') as Record<string, unknown> | null;
    if (o?.v !== 1 || !Array.isArray(o.i) || !o.i.length || o.i.length > MAX_ING) return null;
    const txt = (v: unknown, n: number) => { if (typeof v !== 'string' || !limpo(v) || v.length > n) throw new Error('texto'); return limpo(v); };
    const int = (v: unknown, z: number) => { if (!Number.isInteger(v) || (v as number) < 1 || (v as number) > z) throw new Error('numero'); return v as number; };
    const ingredientes = o.i.map((x: unknown, k): Ingrediente => { const [n, q, m] = x as unknown[]; if (!MEDIDAS.includes(m as Med)) throw new Error('medida'); return { id: 'i' + k, nome: txt(n, 80), qtd: q == null ? null : int(q, MAX_QTD), med: m as Med }; });
    const preparo = o.m == null ? '' : typeof o.m === 'string' && o.m.length <= MAX_PREPARO ? o.m.trim() : (() => { throw new Error('preparo'); })();
    return { ...(o.p == null ? {} : { de: txt(o.p, 40) }), receita: { nome: txt(o.n, 60), porcoes: int(o.q, 99), ingredientes, preparo } };
  } catch { return null; }
}
export const mesmoNome = (d: Dados, nome: string, id?: string) => !!d.receitas?.some((r) => r.id !== id && chaveDe(r.nome) === chaveDe(nome));
