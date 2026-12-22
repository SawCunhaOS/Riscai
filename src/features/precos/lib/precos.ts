// One row per item in Preços, its mini chart and the price chart of the item. Pure functions.
import { brl, paraData, plural } from '@/shared/lib/format';
import { confirmados, fraseVariacao, medida, porMedida, quantidade, resumo, sufixo, textoPct, textoPorMedida, textoQuantidades, variacao, type ComPreco, type TipoMedida, type Variacao } from '@/shared/lib/calc';
import { nomeMercado, produto, registros, type Compra, type Dados, type Registro } from '@/shared/lib/model';

export interface LinhaPreco { pid: string; nome: string; va: Variacao; n: number; gasto: number; qtd: string; classe: 'neutro' | 'subiu' | 'caiu'; curto: string; dif: string; pct: number | null; preco: string; nomeAc: string; mini: { x: number; v: number }[] }

/** `m`: undefined for all markets, null for "no market", else the market id. */
export function linhaPreco(d: Dados, pid: string, cs: Compra[], m: string | null | undefined): LinhaPreco {
  const regs = registros(d, pid).filter((r) => m === undefined || (r.mercadoId ?? null) === m), va = variacao(regs);
  const vs = cs.flatMap((c) => c.itens.filter((i) => i.produtoId === pid)), n = cs.filter((c) => c.itens.some((i) => i.produtoId === pid)).length;
  const at = va.atual;
  const p: LinhaPreco = { pid, nome: produto(d, pid).nome, va, n, gasto: resumo(vs).total, qtd: textoQuantidades(quantidade(vs)), classe: 'neutro', curto: '', dif: '', pct: null, preco: '', nomeAc: '', mini: [] };
  if (!at) p.curto = 'sem preço certo';
  else if (va.tipo === 'nenhuma') p.curto = regs.length > 1 ? '1 preço confirmado' : '1ª compra'; // the others were closed with an estimate or no price
  else if (va.tipo === 'outro_mercado') p.curto = 'Outro mercado';
  else if (!va.ok) p.curto = 'Sem comparação';
  else if (!va.dir) { p.curto = 'Preço igual'; p.pct = 0; }
  else { p.classe = va.dir > 0 ? 'subiu' : 'caiu'; p.pct = va.pct; p.curto = (va.dir > 0 ? 'Subiu ' : 'Caiu ') + textoPct(va.pct); p.dif = (Math.abs(va.dif) < .5 ? 'menos de R$\u00a00,01' : brl(Math.abs(va.dif))) + sufixo(medida(at).tipo); }
  p.preco = at ? textoPorMedida(at) : 'sem preço';
  const fr = fraseVariacao(va, (id) => nomeMercado(d, id));
  p.nomeAc = p.nome + '. ' + (fr ? fr.titulo + (va.tipo === 'mesmo_mercado' ? ', no ' + nomeMercado(d, at?.mercadoId) : '') : at ? regs.length > 1 ? 'Só um preço confirmado' : 'Primeira compra com preço' : 'Sem preço confirmado') + '. ' + (at ? 'Último preço ' + p.preco + '. ' : '') + p.qtd + ' em ' + plural(p.n, 'compra', 'compras') + '.';
  p.mini = at && at.mercadoId ? confirmados(regs).filter((r) => r.mercadoId === at.mercadoId && medida(r).tipo === medida(at).tipo).map((r) => ({ x: paraData(r.data).getTime(), v: porMedida(r).valor })).reverse() : [];
  return p;
}

/** Mini chart path in a 100×100 box. The height stands for at least 20% of the mean price, so 1% never looks like a spike. */
export function miniDesenho(a: { x: number; v: number }[]): { d: string; topo: number } | null {
  if (a.length < 4) return null;
  const vs = a.map((q) => q.v), mn = Math.min(...vs), mx = Math.max(...vs), meio = (mn + mx) / 2, media = vs.reduce((x, y) => x + y, 0) / vs.length, alt = Math.max(mx - mn, media * .2), x0 = a[0].x, dx = a[a.length - 1].x - x0 || 1;
  const X = (q: { x: number }) => (q.x - x0) / dx * 100, Y = (q: { v: number }) => 50 - (q.v - meio) / alt * 100;
  return { d: a.map((q, i) => (i ? 'L' : 'M') + X(q).toFixed(1) + ' ' + Y(q).toFixed(1)).join(''), topo: Y(a[a.length - 1]) };
}

export interface PontoGrafico { r: Registro & { preco: number }; v: number; m: number; est: boolean; x: number }
/** Chart of the item: 4 or more confirmed prices of the same measure; up to 3 markets (the most used), estimates hollow. */
export function dadosGrafico(regs: Registro[]): { tipo: TipoMedida; vis: string[]; fora: number; pts: PontoGrafico[] } | null {
  const conf = confirmados(regs); if (!conf.length) return null;
  const tipo = medida(conf[0]).tipo, comp = conf.filter((r) => medida(r).tipo === tipo); if (comp.length < 4) return null;
  const est = regs.filter((r): r is ComPreco => r.preco != null && !r.precoConf && medida(r).tipo === tipo), cont: Record<string, number> = {};
  comp.forEach((r) => { const k = r.mercadoId ?? ''; cont[k] = (cont[k] ?? 0) + 1; });
  est.forEach((r) => { const k = r.mercadoId ?? ''; cont[k] = cont[k] ?? 0; });
  const ord = Object.keys(cont).sort((a, b) => cont[b] - cont[a]), vis = ord.slice(0, 3), dentro = (r: Registro) => vis.includes(r.mercadoId ?? '');
  return { tipo, vis, fora: ord.length - vis.length, pts: [...comp, ...est].filter(dentro).map((r) => ({ r, v: porMedida(r).valor, m: vis.indexOf(r.mercadoId ?? ''), est: !r.precoConf, x: paraData(r.data).getTime() })).sort((a, b) => a.x - b.x) };
}
