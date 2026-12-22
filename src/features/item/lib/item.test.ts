import { describe, expect, it } from 'vitest';
import { avisoPouco, lerF1, milhar, numero, poucoDemais, precoDigitado, rascunhoDe } from './item';
import { exemplo } from '@/shared/lib/exemplo';
import { padrao, type Item } from '@/shared/lib/model';

const item = (o: Partial<Item> = {}): Item => ({ ...padrao, id: 'i', listaId: 'l1', produtoId: 'p', status: 'pendente', ordem: 1, ...o });
const ler = (r: Partial<ReturnType<typeof rascunhoDe>>, o = item()) => lerF1({ ...rascunhoDe(o, 'X'), ...r }, o, false);

describe('preço baixo demais', () => {
  it('5 digitado para cinco reais vira R$ 0,05: o app pergunta', () => {
    expect([5, 49].every(poucoDemais)).toBe(true);
    expect([0, 50, 500].some(poucoDemais)).toBe(false);
    expect(avisoPouco(5).replace(/\u00a0/g, ' ')).toBe('R$ 0,05 é bem pouco. Para R$ 5,00, digite 500.');
  });
});

describe('números digitados', () => {
  it('vírgula ou ponto decimal; texto não é número', () => {
    expect(numero('1,200')).toBe(1.2);
    expect(numero('0.5')).toBe(0.5);
    expect(numero('3.')).toBe(3);
    expect(numero('1,2,3')).toBeNaN();
    expect(numero('abc')).toBeNaN();
  });
  it('B3: em g, ml e un o ponto é milhar (1.000 ml é um litro)', () => {
    expect(milhar('1.000')).toBe('1000');
    expect(milhar('12.500.000')).toBe('12500000');
    expect(milhar('1.5')).toBe('1.5');
    const { v } = ler({ embValor: '1.000', embUn: 'ml' });
    expect(v.emb).toEqual({ tipo: 'volume', base: 1000 });
    expect(ler({ embValor: '1,5', embUn: 'L' }).v.emb).toEqual({ tipo: 'volume', base: 1500 });
    expect(ler({ embValor: '12', embUn: 'un' }).v.emb).toEqual({ tipo: 'contagem', base: 12 });
  });
  it('preço como no caixa: os dígitos entram pela direita, até 7', () => {
    expect(precoDigitado('2750', false, false)).toBe(2750);
    expect(precoDigitado('27,505', false, false)).toBe(27505);
    expect(precoDigitado('123456789', false, false)).toBe(1234567);
    expect(precoDigitado('0,00', false, true)).toBeNull();
    expect(precoDigitado('', false, true)).toBeNull();
    expect(precoDigitado('0', false, false)).toBe(0);
  });
  it('preço colado mantém as casas decimais', () => {
    expect(precoDigitado('R$ 12,5', true, false)).toBe(1250);
    expect(precoDigitado('1.234,56', true, false)).toBe(123456);
    expect(precoDigitado('12', true, false)).toBe(1200);
  });
});

describe('formulário do item', () => {
  it('C4: peso 1,200 kg com preço digitado confirma os dois', () => {
    const { erros, v } = ler({ modo: 'kg', peso: '1,200', pesoTocado: true, preco: 800, precoTocado: true });
    expect(erros).toEqual({});
    expect(v).toMatchObject({ modo: 'kg', pesoG: 1200, preco: 800, precoConf: true, pesoConf: true });
  });
  it('C12 e limites: zero, inteiro, máximos', () => {
    expect(ler({ preco: 0 }).erros.preco).toBe('Use um preço maior que zero ou deixe em branco.');
    expect(ler({ preco: 10000000 }).erros.preco).toBe('O máximo é R$ 99.999,99.');
    expect(ler({ preco: 9999999 }).erros.preco).toBeUndefined();
    expect(ler({ qtdUn: '0' }).erros.qtd).toBe('Use um número inteiro, de 1 para cima.');
    expect(ler({ qtdUn: '1,5' }).erros.qtd).toBe('Use um número inteiro, de 1 para cima.');
    expect(ler({ qtdUn: '1000' }).erros.qtd).toBe('O máximo é 999.');
    expect(ler({ qtdUn: '999' }).v.qtdUn).toBe(999);
    expect(ler({ modo: 'kg', peso: '0' }).erros.qtd).toBe('Use um peso maior que zero.');
    expect(ler({ modo: 'kg', peso: '100' }).erros.qtd).toBe('O máximo é 99,999 kg.');
    expect(ler({ modo: 'kg', peso: '99,999' }).v.pesoG).toBe(99999);
    expect(ler({ embValor: '0' }).erros.emb).toBe('Use um tamanho maior que zero ou deixe em branco.');
    expect(ler({ embValor: '200000', embUn: 'kg' }).erros.emb).toBe('Tamanho grande demais. Confira a medida.');
    expect(ler({ nome: '  ' }).erros.nome).toBe('Escreva o nome do item.');
    expect(lerF1(rascunhoDe(item(), 'Leite'), item(), true).erros.nome).toBe('Já tem Leite nesta lista.');
  });
  it('M1: abrir e salvar sem mexer não confirma o estimado', () => {
    const leite = exemplo().itens[0];
    expect(lerF1(rascunhoDe(leite, 'Leite'), leite, false).v.precoConf).toBe(false);
  });
  it('trocar unidade por quilo não carrega a confirmação', () => {
    const o = item({ preco: 500, precoConf: true });
    expect(ler({ modo: 'kg', preco: 500 }, o).v.precoConf).toBe(false);
    expect(ler({ preco: 500 }, o).v.precoConf).toBe(true);
  });
  it('rascunho mostra a embalagem como foi digitada', () => {
    expect(rascunhoDe({ ...padrao, emb: { tipo: 'massa', base: 5000 } }, 'A')).toMatchObject({ embValor: '5', embUn: 'kg' });
    expect(rascunhoDe({ ...padrao, emb: { tipo: 'volume', base: 900 } }, 'A')).toMatchObject({ embValor: '900', embUn: 'ml' });
    expect(rascunhoDe({ ...padrao, modo: 'kg', pesoG: 800 }, 'A').peso).toBe('0,800');
  });
});
