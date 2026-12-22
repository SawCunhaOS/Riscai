// Spreadsheet (CSV) and text summary of purchases. Pure functions.
import { dataCurta, maiuscula, nomeMes, plural } from '@/shared/lib/format';
import { ehEstimado, resumo, textoAvisos, textoMedida, textoTotal, totalItem } from '@/shared/lib/calc';
import { nomeMercado, type Compra, type Dados } from '@/shared/lib/model';

/** One cell: quoted when needed, and a leading = + - @ becomes text, so a spreadsheet never runs it as a formula. */
export const celula = (v: string | number | null | undefined) => {
  let s = String(v ?? '');
  if (/^\s*[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[";\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const reais = (c: number | null) => c == null ? '' : (c / 100).toFixed(2).replace('.', ',');

/** UTF-8 with BOM, ';' and decimal comma, as Excel in Brazil expects. One line per item. */
export function csvCompras(d: Dados, cs: Compra[]) {
  const ls: (string | number)[][] = [['Data', 'Mercado', 'Lista', 'Item', 'Quantidade', 'Unidade', 'Embalagem', 'Preço', 'Total', 'Situação']];
  cs.forEach((c) => c.itens.forEach((i) => ls.push([c.data.split('-').reverse().join('/'), nomeMercado(d, c.mercadoId), c.listaNome, i.nome, i.modo === 'kg' ? (i.pesoG / 1000).toFixed(3).replace('.', ',') : i.qtdUn, i.modo,
    i.emb ? textoMedida(i.emb.tipo, i.emb.base) : '', reais(i.preco), reais(totalItem(i)), i.preco == null ? 'sem preço' : ehEstimado(i) ? 'estimado' : 'confirmado'])));
  return '\uFEFF' + ls.map((l) => l.map(celula).join(';')).join('\r\n') + '\r\n';
}

const total = (cs: Compra[]) => textoTotal(cs.flatMap((c) => c.itens)).replace('Sem', 'sem');
/** Text to send: total, then each month and its purchases. `escopo` names the filter ("3 meses · todos os mercados"). */
export function textoResumoCompras(d: Dados, cs: Compra[], escopo: string, exemplo: boolean) {
  const r = resumo(cs.flatMap((c) => c.itens)), meses = [...new Set(cs.map((c) => c.data.slice(0, 7)))];
  return [exemplo && 'Dados de exemplo', 'Compras: ' + escopo.toLowerCase().replace(' · ', ', '), 'Total: ' + total(cs) + ' em ' + plural(cs.length, 'compra', 'compras'), textoAvisos(r),
    ...meses.flatMap((k) => { const v = cs.filter((c) => c.data.startsWith(k)); return ['', maiuscula(nomeMes(k)) + ': ' + total(v), ...v.map((c) => '- ' + dataCurta(c.data) + ', ' + nomeMercado(d, c.mercadoId) + ': ' + total([c]))]; })]
    .filter((x): x is string => x === '' ? true : !!x).filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n').replace(/\u00a0/g, ' ');
}
