import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { comparar, confirmados, ehEstimado, fraseVariacao, muitoDiferente, porMedida, quantidade, resumo, textoPct, textoPorMedida, textoPreco, textoQtd, textoQuantidades, totalItem, variacao, type ComPreco } from './calc';
import { exemplo, exemploCompleto } from './exemplo';
import { validarData } from './format';
import { itensDe, nomeMercado, padrao, registros, type Dados, type Registro, type Valores } from './model';

beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 22, 15)); });
afterAll(() => vi.useRealTimers());

const v = (o: Partial<Valores>): Valores => ({ ...padrao, ...o });
const reg = (preco: number, data: string, mercadoId: string | null, o: Partial<Valores> = {}): Registro => ({ ...v({ preco, precoConf: true, ...o }), id: 'x' + data, produtoId: 'p', nome: 'X', compraId: 'c' + data, data, fechadaEm: 1, mercadoId });
const pid = (d: Dados, nome: string) => d.produtos.find((p) => p.nome === nome)!.id;
const nm = (d: Dados) => (id: string | null) => nomeMercado(d, id);
const tx = (s: string | undefined) => s?.replace(/\u00a0/g, ' ');

describe('totais', () => {
  it('por unidade multiplica; por kg arredonda gramas × preço do quilo', () => {
    expect(totalItem(v({ qtdUn: 3, preco: 450 }))).toBe(1350);
    expect(totalItem(v({ modo: 'kg', pesoG: 1200, preco: 800 }))).toBe(960); // C4: 1,200 kg a R$ 8,00
    expect(totalItem(v({ modo: 'kg', pesoG: 333, preco: 999 }))).toBe(333);
    expect(totalItem(v({}))).toBeNull();
  });
  it('estimado: preço não confirmado, ou peso não confirmado no quilo', () => {
    expect(ehEstimado(v({ preco: 590 }))).toBe(true);
    expect(ehEstimado(v({ preco: 590, precoConf: true }))).toBe(false);
    expect(ehEstimado(v({ modo: 'kg', preco: 800, precoConf: true }))).toBe(true);
    expect(ehEstimado(v({ modo: 'kg', preco: 800, precoConf: true, pesoConf: true }))).toBe(false);
    expect(ehEstimado(v({}))).toBe(false);
  });
  it('C3, C8 e C10: total do carrinho com estimado, item fora da lista e item sem preço', () => {
    const d = exemplo(), leite = d.itens[0];
    expect(resumo([leite])).toEqual({ total: 590, estimados: 1, semPreco: 0 });
    expect(tx(textoPreco(leite))).toBe('~ R$ 5,90');
    expect(resumo([leite, v({ preco: 450, precoConf: true })]).total).toBe(1040);
    expect(resumo([v({})])).toEqual({ total: 0, estimados: 0, semPreco: 1 });
    expect(textoPreco(v({}))).toBe('Pôr preço');
  });
  it('carrinho da Feira: banana por kg estimada e alface sem preço', () => {
    const d = exemplo();
    expect(resumo(itensDe(d, 'l2'))).toEqual({ total: 600, estimados: 1, semPreco: 1 });
  });
  it('C15: compra com preço errado e depois corrigido', () => {
    const d = exemplo(), c6 = d.compras.find((c) => c.id === 'c6')!;
    c6.itens.find((i) => i.nome === 'Manteiga')!.preco = 5900;
    expect(resumo(c6.itens).total).toBe(11330);
    c6.itens.find((i) => i.nome === 'Manteiga')!.preco = 590;
    expect(resumo(c6.itens).total).toBe(6020);
  });
  it('C17: uma compra só', () => {
    const d = exemplo();
    expect(resumo(d.compras.find((c) => c.id === 'c6')!.itens).total).toBe(6120);
  });
  it('38: só o Mercado Exemplo B', () => {
    const d = exemplo();
    expect(resumo(d.compras.filter((c) => c.mercadoId === 'mB').flatMap((c) => c.itens)).total).toBe(1690);
  });
});

describe('medidas', () => {
  it('preço por quilo, por litro e por unidade', () => {
    expect(porMedida({ ...v({ emb: { tipo: 'massa', base: 5000 } }), preco: 2500 }).valor).toBe(500);
    expect(porMedida({ ...v({ emb: { tipo: 'volume', base: 900 } }), preco: 700 }).valor).toBeCloseTo(777.78, 2);
    expect(tx(textoPorMedida({ ...v({ modo: 'kg' }), preco: 800 }))).toBe('R$ 8,00/kg');
    expect(tx(textoPorMedida({ ...v({}), preco: 260 }))).toBe('R$ 2,60/un');
  });
  it('quantidades e textos: 5 kg, 1 L, kg com três casas', () => {
    expect(textoQtd(v({ qtdUn: 2, emb: { tipo: 'massa', base: 5000 } }))).toBe('2 un de 5 kg');
    expect(textoQtd(v({ emb: { tipo: 'volume', base: 1000 } }))).toBe('1 un de 1 L');
    expect(textoQtd(v({ emb: { tipo: 'volume', base: 500 } }))).toBe('1 un de 500 ml');
    expect(textoQtd(v({ modo: 'kg', pesoG: 800 }))).toBe('0,800 kg');
    expect(textoQuantidades(quantidade([v({ qtdUn: 2, emb: { tipo: 'massa', base: 5000 } }), v({ emb: { tipo: 'massa', base: 2000 } })]))).toBe('12 kg'); // C7
    expect(textoQuantidades(quantidade([v({ modo: 'kg', pesoG: 1100 }), v({ qtdUn: 4 })]))).toBe('1,1 kg e 4 un');
  });
  it('embalagens diferentes comparam pela medida; sem embalagem não compara', () => {
    const a = { ...v({ emb: { tipo: 'massa' as const, base: 5000 } }), preco: 2500 }, b = { ...v({ emb: { tipo: 'massa' as const, base: 2000 } }), preco: 1100 };
    expect(comparar(a, b)).toMatchObject({ ok: true, dir: 1 });
    const c = comparar(a, b); if (c.ok) { expect(c.pct).toBeCloseTo(10, 6); expect(c.dif).toBeCloseTo(50, 6); }
    expect(comparar(a, { ...v({}), preco: 1100 })).toEqual({ ok: false, motivo: 'falta_embalagem' });
    expect(comparar(a, { ...v({ emb: { tipo: 'volume', base: 1000 } }), preco: 1100 })).toEqual({ ok: false, motivo: 'medidas_diferentes' });
  });
  it('preço muito diferente: dobrou ou caiu à metade', () => {
    const ult = { ...v({}), preco: 590 };
    expect(muitoDiferente(ult, { ...v({}), preco: 5900 })).toBe(true);
    expect(muitoDiferente(ult, { ...v({}), preco: 295 })).toBe(true);
    expect(muitoDiferente(ult, { ...v({}), preco: 1179 })).toBe(false);
  });
  it('porcentagem pequena não vira zero', () => {
    expect(textoPct(0.01)).toBe('menos de 0,1%');
    expect(textoPct(-12.345)).toBe('12,3%');
  });
});

describe('variação', () => {
  it('B4: sem mercado compara com sem mercado; com mercado diferente é outro mercado', () => {
    expect(variacao([reg(1000, '2026-01-01', null), reg(1200, '2026-02-01', null)]).tipo).toBe('mesmo_mercado');
    expect(variacao([reg(1000, '2026-01-01', null), reg(1200, '2026-02-01', 'mA')]).tipo).toBe('outro_mercado');
    expect(variacao([reg(1000, '2026-01-01', 'mA')]).tipo).toBe('nenhuma');
  });
  it('mesmo mercado vence o mais recente de outro', () => {
    const va = variacao([reg(1000, '2026-01-01', 'mA'), reg(5000, '2026-02-01', 'mB'), reg(1100, '2026-03-01', 'mA')]);
    expect(va.tipo).toBe('mesmo_mercado');
    if (va.tipo !== 'nenhuma') expect(va.de.preco).toBe(1000);
  });
  it('C6: arroz de 5 kg para 2 kg sobe R$ 0,50/kg (10%)', () => {
    const d = exemplo(); d.compras = d.compras.filter((c) => c.id === 'c5' || c.id === 'c6');
    const va = variacao(registros(d, pid(d, 'Arroz'))), fr = fraseVariacao(va, nm(d));
    expect(tx(fr?.titulo)).toBe('Subiu R$ 0,50/kg (10%)');
    if (va.tipo !== 'nenhuma') { expect(tx(textoPorMedida(va.de))).toBe('R$ 5,00/kg'); expect(tx(textoPorMedida(va.atual))).toBe('R$ 5,50/kg'); }
  });
  it('C18: preço estimado fica fora da variação', () => {
    const d = exemplo(), fr = fraseVariacao(variacao(registros(d, pid(d, 'Óleo'))), nm(d));
    expect(tx(fr?.titulo)).toBe('Subiu R$ 0,78/L (10%)');
  });
  it('C19: falta embalagem, e informada resolve', () => {
    const d = exemplo(), p = pid(d, 'Detergente');
    expect(fraseVariacao(variacao(registros(d, p)), nm(d))?.titulo).toBe('Sem comparação');
    d.compras.find((c) => c.id === 'c5')!.itens.find((i) => i.nome === 'Detergente')!.emb = { tipo: 'volume', base: 500 };
    expect(tx(fraseVariacao(variacao(registros(d, p)), nm(d))?.titulo)).toBe('Subiu R$ 0,60/L (12%)');
  });
  it('C26: outro mercado diz a diferença sem "subiu"', () => {
    const d = exemplo(), fr = fraseVariacao(variacao(registros(d, pid(d, 'Feijão'))), nm(d));
    expect(tx(fr?.titulo)).toBe('R$ 1,20/kg a mais que no Mercado Exemplo A');
    expect(fr?.classe).toBe('neutro');
  });
  it('avulsas: pão da padaria compara com a padaria', () => {
    const d = exemploCompleto(), fr = fraseVariacao(variacao(registros(d, pid(d, 'Pão francês'))), nm(d));
    expect(tx(fr?.titulo)).toBe('Subiu R$ 0,50/un (6,3%)');
    expect(fraseVariacao(variacao(registros(d, pid(d, 'Gelo'))), nm(d))?.apoio).toMatch(/^Sem mercado, /);
  });
  it('confirmados vêm do mais recente para o mais antigo', () => {
    const c: ComPreco[] = confirmados([reg(1, '2026-01-01', null), reg(2, '2026-03-01', null), reg(3, '2026-02-01', null)]);
    expect(c.map((r) => r.preco)).toEqual([2, 3, 1]);
  });
});

describe('datas', () => {
  it('B1: datas antes de 2000, no futuro ou vazias são recusadas', () => {
    expect(validarData('0026-12-01')).toBe('Confira o ano da compra.');
    expect(validarData('1999-12-31')).toBe('Confira o ano da compra.');
    expect(validarData('2000-01-01')).toBe('');
    expect(validarData('2026-12-22')).toBe('');
    expect(validarData('2026-12-23')).toBe('A data não pode ser no futuro.');
    expect(validarData('')).toBe('Escolha a data da compra.');
  });
});
