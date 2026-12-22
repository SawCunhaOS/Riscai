import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { filtrar, fraseMes, mercadosUsados, serieMensal } from './compras';
import { linhaPreco, miniDesenho, dadosGrafico } from '@/features/precos/lib/precos';
import { resumo } from '@/shared/lib/calc';
import { exemplo, exemploCompleto } from '@/shared/lib/exemplo';
import { registros } from '@/shared/lib/model';

beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 22, 15)); });
afterAll(() => vi.useRealTimers());
const tx = (s: string) => s.replace(/\u00a0/g, ' ');

describe('filtros', () => {
  it('período e mercado; "sem" é sem mercado', () => {
    const d = exemploCompleto();
    expect(filtrar(d, 'tudo', 'todos').cs).toHaveLength(13);
    expect(filtrar(d, '30d', 'todos').cs.map((c) => c.id)).toEqual(['c13', 'c12', 'c7', 'c11', 'c6', 'c10', 'c9']);
    expect(filtrar(d, 'tudo', 'mB').cs).toHaveLength(1);
    expect(filtrar(d, 'tudo', 'sem').cs.every((c) => c.mercadoId === null)).toBe(true);
    expect(filtrar(d, '3m', 'mB', true).cs).toHaveLength(13);
    expect(mercadosUsados(d)).toEqual([null, 'mB', 'mP', 'mA']);
  });
});

describe('colunas por mês', () => {
  it('soma das colunas é o total da tela, com meses vazios em zero', () => {
    const d = exemplo(), { cs, desde } = filtrar(d, 'tudo', 'todos'), s = serieMensal(cs, desde);
    expect(s.map((x) => x.mes)).toEqual(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12']);
    expect(s.reduce((t, x) => t + x.total, 0)).toBe(resumo(cs.flatMap((c) => c.itens)).total);
    expect(s.at(-1)?.parcial).toBe('até hoje');
  });
  it('período que começa no meio do mês diz desde quando', () => {
    const d = exemplo(), { cs, desde } = filtrar(d, '3m', 'todos'), s = serieMensal(cs, desde);
    expect(s[0].parcial).toBe('desde 22/09');
    expect(s[0].n).toBe(0);
  });
  it('frase compara com o mês anterior completo', () => {
    const d = exemplo(), { cs, desde } = filtrar(d, 'tudo', 'todos'), s = serieMensal(cs, desde);
    const nov = s.find((x) => x.mes === '2026-11')!;
    expect(tx(fraseMes(s, nov))).toMatch(/^Novembro: R\$ [\d.,]+, R\$ [\d.,]+ a (mais|menos) que outubro\.$/);
    expect(tx(fraseMes(s, s.at(-1)!))).toMatch(/^Dezembro, até hoje: R\$ [\d.,]+ em 2 compras\./);
  });
});

describe('preços', () => {
  it('41: arroz com variação, quantidade e minigráfico de 4 ou mais preços do mesmo mercado', () => {
    const d = exemplo(), { cs, m } = filtrar(d, 'tudo', 'todos'), arroz = d.produtos.find((p) => p.nome === 'Arroz')!.id;
    const l = linhaPreco(d, arroz, cs, m);
    expect(l.curto).toBe('Subiu 10%');
    expect(l.qtd).toBe('42 kg');
    expect(l.n).toBe(6);
    expect(miniDesenho(l.mini)).not.toBeNull();
    const feijao = linhaPreco(d, d.produtos.find((p) => p.nome === 'Feijão')!.id, cs, m);
    expect(feijao.curto).toBe('Outro mercado');
    expect(miniDesenho(feijao.mini)).toBeNull();
  });
  it('C17: uma compra só, sem variação', () => {
    const d = exemplo(); d.compras = d.compras.filter((c) => c.id === 'c6');
    const { cs, m } = filtrar(d, 'tudo', 'todos'), l = linhaPreco(d, d.produtos.find((p) => p.nome === 'Arroz')!.id, cs, m);
    expect(l.curto).toBe('1ª compra');
    expect(l.qtd + ' em ' + l.n).toBe('2 kg em 1');
  });
  it('comprado duas vezes, um preço só confirmado: não é "1ª compra"', () => {
    const d = exemplo(), pid = d.produtos.find((p) => p.nome === 'Arroz')!.id; d.compras = d.compras.filter((c) => c.itens.some((i) => i.produtoId === pid)).slice(-2);
    d.compras[1].itens.forEach((i) => { i.precoConf = false; });
    const { cs, m } = filtrar(d, 'tudo', 'todos');
    expect(linhaPreco(d, pid, cs, m).curto).toBe('1 preço confirmado');
  });
  it('mês só com itens sem preço não diz R$ 0,00', () => {
    const d = exemplo(); d.compras.forEach((c) => c.itens.forEach((i) => { i.preco = null; i.precoConf = false; }));
    const { cs, desde } = filtrar(d, 'tudo', 'todos'), s = serieMensal(cs, desde);
    s.filter((x) => x.n).forEach((x) => { expect(fraseMes(s, x)).toContain('sem preço em'); expect(fraseMes(s, x)).not.toContain('0,00'); });
  });
  it('C18: gráfico do óleo com 6 pontos, um vazado (estimado)', () => {
    const d = exemplo(), g = dadosGrafico(registros(d, d.produtos.find((p) => p.nome === 'Óleo')!.id))!;
    expect(g.pts).toHaveLength(6);
    expect(g.pts.filter((p) => p.est)).toHaveLength(1);
    expect(g.tipo).toBe('volume');
  });
  it('sem gráfico com menos de 4 preços', () => {
    const d = exemplo(); d.compras = d.compras.filter((c) => c.id === 'c5' || c.id === 'c6');
    expect(dadosGrafico(registros(d, d.produtos.find((p) => p.nome === 'Arroz')!.id))).toBeNull();
  });
  it('minigráfico: 1% não parece disparada', () => {
    const a = [{ x: 0, v: 1000 }, { x: 1, v: 1000 }, { x: 2, v: 1000 }, { x: 3, v: 1010 }], m = miniDesenho(a)!;
    expect(m.topo).toBeGreaterThan(40);
  });
});
