// Spending by period and market, and the monthly series of the columns. Pure functions.
import { resumo, textoTotal, tudoSemPreco, type Resumo } from '@/shared/lib/calc';
import { brl, dataCurta, diasAtras, hoje, maiuscula, nomeMes, plural } from '@/shared/lib/format';
import { comprasOrd, type Compra, type Dados } from '@/shared/lib/model';

export type Periodo = '30d' | '3m' | '12m' | 'tudo';
export const PERIODOS: Record<Periodo, [string, number | null, string]> = { '30d': ['30 dias', 30, 'nos últimos 30 dias'], '3m': ['3 meses', 91, 'nos últimos 3 meses'], '12m': ['12 meses', 365, 'nos últimos 12 meses'], tudo: ['Tudo', null, ''] };
/** 'todos', 'sem' (no market) or a market id. */
export type FiltroMercado = string;

/** Markets that appear in purchases, most recent first; null is "no market". */
export const mercadosUsados = (d: Dados) => [...new Set(comprasOrd(d).map((c) => c.mercadoId ?? null))];

/** Purchases in the period and market; `tudo` ignores both. `m` is undefined for all markets. */
export function filtrar(d: Dados, periodo: Periodo, mercado: FiltroMercado, tudo = false) {
  const dias = PERIODOS[periodo][1], desde = tudo || !dias ? '' : diasAtras(dias);
  const m = tudo || mercado === 'todos' ? undefined : mercado === 'sem' ? null : mercado;
  return { desde, m, cs: comprasOrd(d).filter((c) => c.data >= desde && (m === undefined || (c.mercadoId ?? null) === m)) };
}

export interface Mes extends Resumo { mes: string; compras: Compra[]; n: number; parcial: string }
/** Consecutive months, with zero where nothing was bought; the sum of the columns is the total on screen. */
export function serieMensal(cs: Compra[], desde: string): Mes[] {
  if (!cs.length) return [];
  const m = new Map<string, Omit<Mes, keyof Resumo | 'n'>>(), dias = cs.map((c) => c.data).sort(), fim = hoje().slice(0, 7);
  let [a, n] = (desde || dias[0]).split('-').map(Number);
  for (let k: string; (k = a + '-' + String(n).padStart(2, '0')) <= fim; n === 12 ? (a++, n = 1) : n++) {
    m.set(k, { mes: k, compras: [], parcial: k === fim ? 'até hoje' : desde && k === desde.slice(0, 7) && desde.slice(8) !== '01' ? 'desde ' + dataCurta(desde) : '' });
  }
  cs.forEach((c) => m.get(c.data.slice(0, 7))?.compras.push(c));
  return [...m.values()].map((x) => ({ ...x, n: x.compras.length, ...resumo(x.compras.flatMap((c) => c.itens)) }));
}

const semNada = (x: Mes) => tudoSemPreco(x.compras.flatMap((c) => c.itens));
/** "Novembro: R$ 210,00, R$ 12,00 a mais que outubro." for the chosen column. */
export function fraseMes(serie: Mes[], x: Mes) {
  const ant = serie[serie.indexOf(x) - 1];
  let t = maiuscula(nomeMes(x.mes)) + (x.parcial ? ', ' + x.parcial : '') + ': ' + textoTotal(x.compras.flatMap((c) => c.itens)).replace('Sem', 'sem');
  if (!x.n) t = maiuscula(nomeMes(x.mes)) + ': sem compras';
  else if (!x.parcial && ant && !ant.parcial && ant.n && !semNada(x) && !semNada(ant)) { const dd = x.total - ant.total; t += dd ? ', ' + brl(Math.abs(dd)) + (dd > 0 ? ' a mais que ' : ' a menos que ') + nomeMes(ant.mes) : ', igual a ' + nomeMes(ant.mes); }
  else t += ' em ' + plural(x.n, 'compra', 'compras');
  return t + '.' + (x.estimados ? ' Inclui estimados.' : '') + (x.semPreco && !semNada(x) ? ' Falta preço em ' + plural(x.semPreco, 'item', 'itens') + '.' : '');
}
