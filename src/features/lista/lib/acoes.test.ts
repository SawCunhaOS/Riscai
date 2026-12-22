import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { anotar, fecharCompra, marcar, registrarAvulsa, salvarRecebida } from './acoes';
import { codificar, decodificar, linkDaLista, nomeLivre, textoLista } from '@/features/compartilhar/lib/link';
import { resumo, variacao } from '@/shared/lib/calc';
import { exemplo } from '@/shared/lib/exemplo';
import { itensDe, lista, registros } from '@/shared/lib/model';

beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 22, 15)); });
afterAll(() => vi.useRealTimers());

describe('lista', () => {
  it('C1: anotar começa da última compra, como estimado', () => {
    const d = exemplo(), id = anotar(d, 'l1', 'manteiga'), i = d.itens.find((x) => x.id === id)!;
    expect(i).toMatchObject({ status: 'pendente', preco: 690, precoConf: false, emb: { tipo: 'massa', base: 200 } });
    const idB = anotar(d, 'l1', 'Bolacha'), novo = d.itens.find((x) => x.id === idB);
    expect(novo).toMatchObject({ preco: null, qtdUn: 1, modo: 'un' });
  });
  it('quantidade digitada: em unidades, com o último preço; o que era por quilo volta a unidade sem preço', () => {
    const d = exemplo(), id = anotar(d, 'l1', 'Manteiga', 'x1', 3), kg = anotar(d, 'l1', 'Tomate', 'x2', 2);
    expect(d.itens.find((i) => i.id === id)).toMatchObject({ modo: 'un', qtdUn: 3, preco: 690, precoConf: false });
    expect(d.itens.find((i) => i.id === kg)).toMatchObject({ modo: 'un', qtdUn: 2, preco: null });
  });
  it('marcar abre a compra; desmarcar tudo fecha (C9)', () => {
    const d = exemplo();
    marcar(d, 'i1', true, 5, false);
    expect(lista(d).compraAberta?.data).toBe('2026-12-22');
    expect(d.itens[0]).toMatchObject({ status: 'carrinho', marcadoEm: 5, preco: 590 });
    marcar(d, 'i1', false, 6, true);
    expect(lista(d).compraAberta).toBeNull();
    expect(d.itens[0].marcadoEm).toBeUndefined();
  });
  it('C5: fechar 3, sobram 2 em A comprar, mercado lembrado; repetir não duplica', () => {
    const d = exemplo();
    for (const id of ['i1', 'i2', 'i3']) marcar(d, id, true, 1, false);
    const cid = lista(d).compraAberta!.id, f = { mercadoId: 'mB', novo: null, data: '2026-12-22', tirar: new Set<string>() };
    fecharCompra(d, 'l1', cid, f, 100);
    const c = d.compras.at(-1)!;
    expect(c.itens).toHaveLength(3);
    expect(c.mercadoId).toBe('mB');
    expect(resumo(c.itens)).toEqual({ total: 590 + 640 + 1100, estimados: 3, semPreco: 0 });
    expect(itensDe(d, 'l1').map((i) => i.status)).toEqual(['pendente', 'pendente']);
    expect(lista(d).compraAberta).toBeNull();
    const n = d.compras.length; fecharCompra(d, 'l1', cid, f, 101); expect(d.compras).toHaveLength(n);
  });
  it('fechar com mercado novo e o que faltou saindo da lista', () => {
    const d = exemplo(); d.listaAtivaId = 'l2';
    marcar(d, 'i6', false, 1, true);
    fecharCompra(d, 'l2', 'aberta-feira', { mercadoId: null, novo: 'Feira Exemplo', data: '2026-12-20', tirar: new Set(['i6']) }, 1);
    const m = d.mercados.find((x) => x.nome === 'Feira Exemplo')!;
    expect(d.compras.at(-1)).toMatchObject({ mercadoId: m.id, data: '2026-12-20' });
    expect(lista(d).ultimoMercadoId).toBe(m.id);
    expect(itensDe(d, 'l2')).toHaveLength(0);
  });
  it('preço confirmado na compra atualiza os estimados de outras listas', () => {
    const d = exemplo(); d.itens.find((i) => i.id === 'i1')!.precoConf = true; d.itens.find((i) => i.id === 'i1')!.preco = 700;
    anotar(d, 'l2', 'Leite');
    marcar(d, 'i1', true, 1, false);
    fecharCompra(d, 'l1', lista(d).compraAberta!.id, { mercadoId: 'mB', novo: null, data: '2026-12-22', tirar: new Set() }, 1);
    expect(itensDe(d, 'l2').find((i) => i.produtoId === d.itens.find((x) => x.listaId === 'l2' && x.status === 'pendente')!.produtoId)!.preco).toBe(700);
  });
});

describe('avulsas', () => {
  it('registra sem mercado, hoje; a segunda compara com a primeira', () => {
    const d = exemplo();
    registrarAvulsa(d, { nome: 'Gelo', preco: 1000, data: '2026-12-22', mercadoId: null, novo: null }, 'a1', 1);
    registrarAvulsa(d, { nome: 'gelo', preco: 1200, data: '2026-12-22', mercadoId: null, novo: null }, 'a2', 2);
    const c = d.compras.at(-1)!;
    expect(c).toMatchObject({ avulsa: true, mercadoId: null, listaNome: 'Avulsa' });
    expect(c.itens[0]).toMatchObject({ nome: 'Gelo', preco: 1200, precoConf: true });
    const va = variacao(registros(d, c.itens[0].produtoId));
    expect(va.tipo === 'mesmo_mercado' && va.ok && va.dir).toBe(1);
  });
  it('sem preço não vira zero; mercado novo é criado', () => {
    const d = exemplo();
    const m = registrarAvulsa(d, { nome: 'Pão', preco: null, data: '2026-12-22', mercadoId: null, novo: 'Padaria' }, 'a1', 1);
    expect(d.compras.at(-1)!.itens[0].preco).toBeNull();
    expect(d.mercados.find((x) => x.id === m)?.nome).toBe('Padaria');
  });
});

describe('compartilhar', () => {
  it('C27: texto sem preços', () => {
    const d = exemplo(), t = textoLista(d, lista(d));
    expect(t).toBe('Compra do mês\n- Leite (1 un de 1 L)\n- Tomate (0,8 kg)\n- Arroz (1 un de 2 kg)\n- Café (1 un)\n- Sabão em pó (1 un)');
    expect(t).not.toContain('R$');
  });
  it('link leva nome e itens, sem preço, e volta igual', () => {
    const d = exemplo(), cod = codificar(d, lista(d)), r = decodificar(cod)!;
    expect(r.nome).toBe('Compra do mês');
    expect(r.itens.map((i) => i.nome)).toEqual(['Leite', 'Tomate', 'Arroz', 'Café', 'Sabão em pó']);
    expect(r.itens[0]).toEqual({ nome: 'Leite', modo: 'un', qtdUn: 1, pesoG: 1000, emb: { tipo: 'volume', base: 1000 } });
    expect(r.itens[1]).toMatchObject({ modo: 'kg', pesoG: 800 });
    expect(JSON.stringify(r)).not.toMatch(/preco|590/);
    expect(linkDaLista(d, lista(d), 'https://x.github.io/Riscai/')).toBe('https://x.github.io/Riscai/#/recebida?l=' + cod);
  });
  it('link danificado ou estranho não abre', () => {
    const d = exemplo(), cod = codificar(d, lista(d));
    expect(decodificar(cod.slice(0, 20))).toBeNull();
    expect(decodificar('lixo')).toBeNull();
    expect(decodificar(null)).toBeNull();
    expect(decodificar('x'.repeat(40000))).toBeNull();
  });
  it('salvar como lista minha: nome repetido ganha (2), preço só do próprio histórico', () => {
    const d = exemplo(), r = decodificar(codificar(d, lista(d)))!;
    const id = salvarRecebida(d, r), l = d.listas.find((x) => x.id === id)!;
    expect(l.nome).toBe('Compra do mês (2)');
    expect(d.listaAtivaId).toBe(id);
    const its = itensDe(d, id);
    expect(its).toHaveLength(5);
    expect(its.every((i) => i.status === 'pendente' && !i.precoConf)).toBe(true);
    expect(its[0].preco).toBe(590);
    expect(nomeLivre('Feira', ['feira', 'Feira (2)'])).toBe('Feira (3)');
  });
});
