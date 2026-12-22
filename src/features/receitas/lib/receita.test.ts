import { describe, expect, it } from 'vitest';
import { lerBackup, textoBackup } from '@/features/exports/lib/backup';
import { exemploCompleto } from '@/shared/lib/exemplo';
import { nomeItem, novoEstado, type Dados, type Receita } from '@/shared/lib/model';
import { codificarReceita, decodificarReceita, escalar, lerQuanto, levarParaLista, receita, textoPede, textoQuanto, textoReceita } from './receita';

const todos = (r: Receita) => new Set(r.ingredientes.map((i) => i.id));
const item = (d: Dados, lid: string, nome: string) => d.itens.find((i) => i.listaId === lid && nomeItem(d, i) === nome)!;

describe('quantidade da receita', () => {
  it('lê número, vírgula e fração', () => {
    expect(['2', '0,5', '1/2', '1 1/2', '½', '1½'].map(lerQuanto)).toEqual([2000, 500, 500, 1500, 500, 1500]);
    expect(['', '0', '-1', 'dois', '1/0', '1/', '99999'].map(lerQuanto)).toEqual(Array(7).fill(null));
  });
  it('mostra como se escreve', () => {
    expect([textoQuanto(1500, 'xicara'), textoQuanto(1000, 'xicara'), textoQuanto(2000, 'sopa'), textoQuanto(500_000, 'g'), textoQuanto(1_200_000, 'g'), textoQuanto(500, 'L'), textoQuanto(null, 'gosto'), textoQuanto(null, 'un')])
      .toEqual(['1 1/2 xícaras', '1 xícara', '2 colheres (sopa)', '500 g', '1,2 kg', '500 ml', 'a gosto', '']);
  });
  it('ajusta às porções', () => { expect([escalar(500, 4, 8), escalar(1000, 4, 6), escalar(null, 4, 8)]).toEqual([1000, 1500, null]); });
});

describe('da receita para a lista', () => {
  it('item novo entra com 1 un e o aviso; contado entra contado; por quilo usa o peso da receita', () => {
    const d = novoEstado(), r: Receita = { id: 'r', nome: 'Bolo', porcoes: 4, preparo: '', ingredientes: [{ id: 'a', nome: 'Farinha', qtd: 200_000, med: 'g' }, { id: 'b', nome: 'Ovo', qtd: 3000, med: 'un' }, { id: 'c', nome: 'Sal', qtd: null, med: 'gosto' }] };
    expect(levarParaLista(d, r, { porcoes: 6, ids: todos(r), listaId: 'l1' })).toEqual({ listaId: 'l1', novos: 3, ja: 0 });
    expect([item(d, 'l1', 'Farinha').qtdUn, textoPede(item(d, 'l1', 'Farinha').pede), item(d, 'l1', 'Ovo').qtdUn, textoPede(item(d, 'l1', 'Sal').pede)]).toEqual([1, 'receita pede 300 g', 5, 'receita pede a gosto']);
    const e = exemploCompleto(), m = receita(e, 'r1')!, x = levarParaLista(e, m, { porcoes: 4, ids: todos(m), listaId: null });
    expect([item(e, x.listaId, 'Tomate').modo, item(e, x.listaId, 'Tomate').pesoG, item(e, x.listaId, 'Macarrão').qtdUn]).toEqual(['kg', 800, 1]);
    expect(e.listas.find((l) => l.id === x.listaId)?.nome).toBe('Macarrão ao molho de tomate');
  });
  it('o que já está na lista só ganha o aviso, repetir troca, e duas receitas somam', () => {
    const d = exemploCompleto(), r = receita(d, 'r1')!, antes = { ...item(d, 'l1', 'Tomate') };
    expect(levarParaLista(d, r, { porcoes: 4, ids: todos(r), listaId: 'l1' })).toMatchObject({ novos: 6, ja: 1 });
    expect(item(d, 'l1', 'Tomate')).toMatchObject({ pesoG: antes.pesoG, preco: antes.preco });
    levarParaLista(d, r, { porcoes: 8, ids: todos(r), listaId: 'l1' });
    expect(textoPede(item(d, 'l1', 'Tomate').pede)).toBe('receita pede 1,6 kg');
    const o: Receita = { id: 'r9', nome: 'Salada', porcoes: 2, preparo: '', ingredientes: [{ id: 'z', nome: 'tomate', qtd: 200_000, med: 'g' }] };
    levarParaLista(d, o, { porcoes: 2, ids: todos(o), listaId: 'l1' });
    expect(textoPede(item(d, 'l1', 'Tomate').pede)).toBe('receitas pedem 1,8 kg');
  });
  it('só vai o que está marcado', () => { const d = exemploCompleto(), r = receita(d, 'r2')!; expect(levarParaLista(d, r, { porcoes: 8, ids: new Set(['r2i1']), listaId: 'l1' }).novos).toBe(1); });
});

describe('compartilhar e backup', () => {
  it('o link traz a receita inteira de volta; link estragado não abre', () => {
    const r = receita(exemploCompleto(), 'r2')!, x = decodificarReceita(codificarReceita(r, 'Ana'))!;
    expect(x.de).toBe('Ana'); expect(textoReceita({ ...x.receita, id: 'n' })).toBe(textoReceita(r));
    expect([null, '', 'xyz', codificarReceita({ ...r, porcoes: 0 }), codificarReceita({ ...r, ingredientes: [] })].map(decodificarReceita)).toEqual(Array(5).fill(null));
  });
  it('o backup leva as receitas e os avisos da lista', () => {
    const d = exemploCompleto(), r = receita(d, 'r1')!; levarParaLista(d, r, { porcoes: 8, ids: todos(r), listaId: 'l1' });
    const b = lerBackup(textoBackup(d)); expect(b.ok).toBe(true);
    if (b.ok) { expect(b.dados.receitas).toEqual(d.receitas); expect(item(b.dados, 'l1', 'Tomate').pede).toEqual(item(d, 'l1', 'Tomate').pede); }
    expect(lerBackup(textoBackup({ ...d, receitas: [{ ...r, porcoes: 0 }] })).ok).toBe(false);
  });
});
