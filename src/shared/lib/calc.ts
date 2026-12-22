// Money, quantities and price variation. Pure functions; cents and grams are integers.
import { brl, dataCurta, fmtKg, fmtNum, pct, plural } from './format';
import { padrao, recentes, registros, type Dados, type Registro, type Valores } from './model';

export type TipoMedida = 'massa' | 'volume' | 'contagem' | 'embalagem';
export interface Medida { tipo: TipoMedida; base: number }
export interface Resumo { total: number; estimados: number; semPreco: number }

/** Item total in cents: kg rounds grams × price per kg; units multiply. Null without a price. */
export const totalItem = (v: Valores) => v.preco == null ? null : v.modo === 'kg' ? Math.round(v.pesoG * v.preco / 1000) : v.qtdUn * v.preco;
/** An estimate: price not confirmed, or (by kg) the weight not confirmed. */
export const ehEstimado = (v: Valores) => v.preco != null && (!v.precoConf || (v.modo === 'kg' && !v.pesoConf));
export const resumo = (vs: Valores[]): Resumo => vs.reduce<Resumo>((r, v) => {
  const t = totalItem(v);
  if (t == null) r.semPreco++; else { r.total += t; if (ehEstimado(v)) r.estimados++; }
  return r;
}, { total: 0, estimados: 0, semPreco: 0 });

/** With no price at all, "R$ 0,00" would look free. */
export const tudoSemPreco = (vs: Valores[]) => vs.length > 0 && vs.every((v) => v.preco == null);
export const textoTotal = (vs: Valores[]) => tudoSemPreco(vs) ? 'Sem preço' : brl(resumo(vs).total);

export const medida = (v: Valores): Medida => v.modo === 'kg' ? { tipo: 'massa', base: 1000 } : v.emb ?? { tipo: 'embalagem', base: 1 };
const fator = (t: TipoMedida) => t === 'massa' || t === 'volume' ? 1000 : 1;
export const sufixo = (t: TipoMedida) => t === 'massa' ? '/kg' : t === 'volume' ? '/L' : '/un';
/** Price per kg, per litre or per unit, in cents (may be fractional). */
export const porMedida = (v: Valores & { preco: number }) => { const m = medida(v); return { tipo: m.tipo, valor: v.preco * fator(m.tipo) / m.base }; };

export type Comparacao = { ok: false; motivo: 'falta_embalagem' | 'medidas_diferentes' } | { ok: true; dir: number; pct: number; dif: number };
/** Compares two prices by the same measure (per kg, per L, per unit). */
export function comparar(a: Valores & { preco: number }, b: Valores & { preco: number }): Comparacao {
  const x = medida(a), y = medida(b);
  if (x.tipo !== y.tipo) return { ok: false, motivo: [x.tipo, y.tipo].includes('embalagem') ? 'falta_embalagem' : 'medidas_diferentes' };
  const p = a.preco * y.base, q = b.preco * x.base;
  return { ok: true, dir: Math.sign(q - p), pct: (q / p - 1) * 100, dif: porMedida(b).valor - porMedida(a).valor };
}

export type ComPreco = Registro & { preco: number };
export const confirmados = (regs: Registro[]) => regs.filter((r): r is ComPreco => r.preco != null && r.precoConf).sort(recentes);

export type Variacao = { tipo: 'nenhuma'; atual: ComPreco | null } | ({ tipo: 'mesmo_mercado' | 'outro_mercado'; de: ComPreco; atual: ComPreco } & Comparacao);
/** Latest confirmed price against the previous one at the same market ("no market" is a market of its own), else the previous anywhere. */
export function variacao(regs: Registro[]): Variacao {
  const c = confirmados(regs);
  if (c.length < 2) return { tipo: 'nenhuma', atual: c[0] ?? null };
  const [atual, ...ant] = c, mesmo = ant.find((r) => (r.mercadoId ?? null) === (atual.mercadoId ?? null)), de = mesmo ?? ant[0];
  return { tipo: mesmo ? 'mesmo_mercado' : 'outro_mercado', de, atual, ...comparar(de, atual) };
}
/** How much was bought, per kind of measure: grams, millilitres, units. */
export const quantidade = (vs: Valores[]) => vs.reduce<Partial<Record<TipoMedida, number>>>((q, v) => {
  const t = medida(v).tipo; q[t] = (q[t] ?? 0) + (v.modo === 'kg' ? v.pesoG : v.qtdUn * medida(v).base); return q;
}, {});
/** Asks "is that right?" when the new price doubles or halves the last one. */
export const muitoDiferente = (ultimo: Valores & { preco: number }, novo: Valores & { preco: number }) => { const c = comparar(ultimo, novo); return c.ok && (c.pct >= 100 || c.pct <= -50); };

/* ---------- texts of values ---------- */
export const textoMedida = (tipo: TipoMedida, base: number) => tipo === 'massa' ? (base >= 1000 ? fmtNum.format(base / 1000) + ' kg' : fmtNum.format(base) + ' g')
  : tipo === 'volume' ? (base >= 1000 ? fmtNum.format(base / 1000) + ' L' : fmtNum.format(base) + ' ml') : fmtNum.format(base) + ' un';
export const textoQtd = (v: Valores) => v.modo === 'kg' ? fmtKg.format(v.pesoG / 1000) + ' kg' : v.qtdUn + ' un' + (v.emb ? ' de ' + textoMedida(v.emb.tipo, v.emb.base) : '');
export const textoMeta = (v: Valores) => (v.modo === 'kg' && !v.pesoConf ? '~ ' : '') + textoQtd(v) + (v.preco == null ? '' : v.modo === 'kg' ? ' · ' + brl(v.preco) + '/kg' : v.qtdUn > 1 ? ' · ' + brl(v.preco) + ' cada' : '');
export const textoPreco = (v: Valores) => { const t = totalItem(v); return t == null ? 'Pôr preço' : (ehEstimado(v) ? '~ ' : '') + brl(t); };
export const textoQuantidades = (q: Partial<Record<TipoMedida, number>>) => Object.entries(q).map(([t, b]) => textoMedida(t as TipoMedida, b)).join(' e ');
export const textoPorMedida = (v: Valores & { preco: number }) => { const p = porMedida(v); return brl(p.valor) + sufixo(p.tipo); };
export const textoResumo = (r: Resumo) => [r.estimados && plural(r.estimados, 'estimado', 'estimados'), r.semPreco && r.semPreco + ' sem preço'].filter(Boolean).join(' · ');
export const textoPct = (p: number) => { const a = Math.abs(p); return a < 0.05 ? 'menos de 0,1%' : pct(a) + '%'; };
export const textoAvisos = (r: Resumo) => [r.estimados && plural(r.estimados, 'preço estimado incluído', 'preços estimados incluídos'), r.semPreco && plural(r.semPreco, 'item sem preço ficou', 'itens sem preço ficaram') + ' fora da soma'].filter(Boolean).map((t) => String(t) + '.').join(' ');

export interface Frase { classe: 'neutro' | 'subiu' | 'caiu'; ordem: number; titulo: string; apoio: string }
/** The sentence for a variation: "Subiu R$ 0,50/kg (10%)", or why there is no comparison. */
export function fraseVariacao(va: Variacao, nm: (id: string | null) => string): Frase | null {
  if (va.tipo === 'nenhuma') return null;
  const { de, atual } = va, un = sufixo(medida(atual).tipo), datas = dataCurta(de.data) + ' e ' + dataCurta(atual.data);
  if (!va.ok) return { classe: 'neutro', ordem: 5, titulo: 'Sem comparação', apoio: va.motivo === 'falta_embalagem' ? 'Falta o tamanho da embalagem em uma das compras.' : 'As duas compras usam medidas diferentes.' };
  const dif = Math.abs(va.dif) < 0.5 ? 'menos de R$\u00a00,01' : brl(Math.abs(va.dif)) + un;
  if (va.tipo === 'outro_mercado') {
    const onde = de.mercadoId ? 'no ' + nm(de.mercadoId) : 'na compra de ' + dataCurta(de.data) + ', sem mercado informado';
    return { classe: 'neutro', ordem: 4, titulo: va.dir ? dif + (va.dir > 0 ? ' a mais que ' : ' a menos que ') + onde : 'Mesmo preço que ' + onde, apoio: 'Compras de ' + datas + ', em mercados diferentes' };
  }
  const apoio = nm(atual.mercadoId) + ', ' + datas;
  if (!va.dir) return { classe: 'neutro', ordem: 3, titulo: 'Preço igual', apoio };
  return { classe: va.dir > 0 ? 'subiu' : 'caiu', ordem: va.dir > 0 ? 1 : 2, titulo: (va.dir > 0 ? 'Subiu ' : 'Caiu ') + dif + ' (' + textoPct(va.pct) + ')', apoio };
}

/** A new list item starts from the last purchase of the product: same measure, last price as an estimate. */
export function valoresIniciais(d: Dados, pid: string): Valores {
  const regs = registros(d, pid), ref = confirmados(regs)[0] ?? regs.sort(recentes)[0];
  return ref ? { modo: ref.modo, qtdUn: ref.qtdUn, pesoG: ref.pesoG, pesoConf: false, emb: ref.emb, preco: ref.preco, precoConf: false } : { ...padrao };
}
/** An estimate is "the last price paid": when that price changes in the history, items not yet confirmed follow it. */
export function renovarEstimados(d: Dados, pids: string[]) {
  const mesmaEmb = (a: Valores, b: Valores) => JSON.stringify(a.emb) === JSON.stringify(b.emb);
  d.itens.forEach((i) => {
    if (!pids.includes(i.produtoId) || i.precoConf || i.preco == null) return;
    const r = confirmados(registros(d, i.produtoId))[0];
    if (r && r.modo === i.modo && mesmaEmb(r, i)) i.preco = r.preco;
  });
}
