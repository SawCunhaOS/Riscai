import { describe, expect, it } from 'vitest';
import { lerAnotacao, nomeConhecido, sugestoes } from './anotacao';

const p = (...nomes: string[]) => nomes.map((nome, i) => ({ id: 'p' + i, nome, chave: nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() }));
const ler = (t: string) => lerAnotacao(t).map((x) => (x.qtd ?? '-') + ' ' + x.nome);

describe('ler o que foi anotado', () => {
  it('número na frente é quantidade', () => {
    expect(ler('2 leite')).toEqual(['2 Leite']);
    expect(ler('2x leite')).toEqual(['2 Leite']);
    expect(ler('3 un de sabonete')).toEqual(['3 Sabonete']);
    expect(ler('12 ovos')).toEqual(['12 Ovos']);
  });
  it('medida, número grande, marca e número no fim ficam como estão', () => {
    for (const t of ['2 kg de tomate', '1 L de leite', '500 g de queijo', '1,5 L de suco', '51', '0 leite', '100 copos', 'Arroz 5kg', 'pão e queijo', '2l coca', '2 dúzias de ovos']) expect(ler(t)).toEqual(['- ' + t]);
  });
  it('vírgulas separam; o "e" só no fim de uma lista', () => {
    expect(ler('café, açúcar e óleo')).toEqual(['- Café', '- Açúcar', '- Óleo']);
    expect(ler('Café, 2 leite, pão')).toEqual(['- Café', '2 Leite', '- Pão']);
    expect(ler('suco 1,5 L, pão')).toEqual(['- Suco 1,5 L', '- Pão']);
    expect(ler('arroz, feijão, e óleo')).toEqual(['- Arroz', '- Feijão', '- Óleo']);
    expect(ler('arroz, Arroz')).toEqual(['- Arroz']);
    expect(ler('arroz,')).toEqual(['- arroz']);
    expect(ler(' , ')).toEqual([]);
  });
  it('plural só vira o conhecido quando há quantidade', () => {
    expect(nomeConhecido(p('Leite'), { nome: 'Leites', qtd: 2 })).toBe('Leite');
    expect(nomeConhecido(p('Leite'), { nome: 'Leites', qtd: null })).toBe('Leites');
    expect(nomeConhecido(p('Leite', 'Leites'), { nome: 'Leites', qtd: 2 })).toBe('Leites');
  });
  it('sugere o que já foi anotado, sem o que está na lista', () => {
    const ps = p('Café', 'Leite', 'Doce de leite', 'Leite em pó', 'Leitoa');
    expect(sugestoes(ps, 'lei', new Set())).toEqual(['Leite', 'Leite em pó', 'Leitoa']);
    expect(sugestoes(ps, '2 lei', new Set(['p1', 'p4']))).toEqual(['Leite em pó', 'Doce de leite']);
    expect(sugestoes(ps, 'l', new Set())).toEqual([]);
    expect(sugestoes(ps, 'cafe', new Set())).toEqual([]);
  });
});
