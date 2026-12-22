// Example data ("Ver com dados de exemplo"): six months, two markets, the edge cases of the tests.
import { chaveDe, diasAtras } from './format';
import { acharOuCriar, novoEstado, padrao, type Dados, type Emb, type Item, type Med, type TipoEmb, type Valores } from './model';

export function exemplo(): Dados {
  const d = novoEstado(); d.exemplo = true;
  d.mercados = [{ id: 'mA', nome: 'Mercado Exemplo A', chave: 'mercado exemplo a' }, { id: 'mB', nome: 'Mercado Exemplo B', chave: 'mercado exemplo b' }];
  const prod = (n: string) => { const k = chaveDe(n); let p = d.produtos.find((x) => x.chave === k); if (!p) d.produtos.push(p = { id: 'p' + (d.produtos.length + 1), nome: n, chave: k }); return p; };
  const m = (b: number, tipo: TipoEmb = 'massa'): Emb => ({ tipo, base: b });
  const un = (qtdUn: number, preco: number, emb: Emb | null = null, conf = true): Valores => ({ ...padrao, qtdUn, preco, emb, precoConf: conf });
  const kg = (pesoG: number, preco: number): Valores => ({ ...padrao, modo: 'kg', pesoG, preco, precoConf: true, pesoConf: true });
  const L = m(1000, 'volume'), oleo = m(900, 'volume');
  const compras: [number, string, Record<string, Valores>][] = [
    [162, 'mA', { Arroz: un(2, 2290, m(5000)), Leite: un(4, 610, L), Tomate: kg(1000, 900), 'Feijão': un(1, 740, m(1000)), 'Açúcar': un(1, 430, m(1000)), 'Papel higiênico': un(1, 1890, m(12, 'contagem')) }],
    [131, 'mA', { Arroz: un(1, 2350, m(5000)), Leite: un(4, 620, L), Tomate: kg(1100, 850), 'Óleo': un(1, 640, oleo), Manteiga: un(1, 540, m(200)), Banana: kg(1100, 540), 'Macarrão': un(2, 380, m(500)), Sabonete: un(4, 260) }],
    [100, 'mA', { Arroz: un(2, 2390, m(5000)), Leite: un(4, 640, L), Tomate: kg(900, 790), 'Feijão': un(2, 760, m(1000)), 'Óleo': un(2, 670, oleo), Detergente: un(2, 230), Manteiga: un(1, 550, m(200)), 'Açúcar': un(1, 450, m(1000)), Banana: kg(900, 560), 'Macarrão': un(2, 390, m(500)), 'Papel higiênico': un(1, 1890, m(12, 'contagem')) }],
    [70, 'mA', { Arroz: un(1, 2450, m(5000)), Leite: un(4, 650, L), Tomate: kg(1200, 820), 'Feijão': un(1, 780, m(1000)), 'Óleo': un(1, 690, oleo), Detergente: un(1, 240), Manteiga: un(1, 570, m(200)), 'Açúcar': un(2, 460, m(1000)), Banana: kg(1200, 580), Sabonete: un(4, 260) }],
    [40, 'mA', { Arroz: un(2, 2500, m(5000)), Leite: un(4, 650, L), Tomate: kg(1000, 800), 'Feijão': un(2, 800, m(1000)), 'Óleo': un(2, 700, oleo), Detergente: un(2, 250), Manteiga: un(1, 590, m(200)), 'Açúcar': un(1, 480, m(1000)), Banana: kg(1000, 600), 'Macarrão': un(3, 390, m(500)), 'Papel higiênico': un(1, 1790, m(12, 'contagem')) }],
    [12, 'mA', { Arroz: un(1, 1100, m(2000)), Leite: un(4, 590, L), Tomate: kg(800, 800), 'Óleo': un(1, 770, oleo), Detergente: un(2, 280, m(500, 'volume')), Manteiga: un(1, 690, m(200)) }],
    [5, 'mB', { 'Feijão': un(1, 920, m(1000)), 'Óleo': un(1, 770, oleo, false) }],
  ];
  compras.forEach(([dias, mercadoId, itens], i) => d.compras.push({ id: 'c' + (i + 1), listaId: 'l1', listaNome: 'Compra do mês', mercadoId, data: diasAtras(dias), fechadaEm: i + 1,
    itens: Object.entries(itens).map(([n, v], j) => ({ id: 'c' + (i + 1) + 'i' + j, produtoId: prod(n).id, nome: n, ...v })) }));
  const it = (listaId: string, n: string, status: Item['status'], v: Partial<Item>) => d.itens.push({ id: 'i' + (d.itens.length + 1), listaId, produtoId: prod(n).id, status, ordem: d.itens.length + 1, ...padrao, ...v });
  it('l1', 'Leite', 'pendente', un(1, 590, L, false));
  it('l1', 'Tomate', 'pendente', { ...kg(800, 800), precoConf: false, pesoConf: false });
  it('l1', 'Arroz', 'pendente', un(1, 1100, m(2000), false));
  it('l1', 'Café', 'pendente', {});
  it('l1', 'Sabão em pó', 'nao_encontrado', {});
  d.listas[0].ultimoMercadoId = 'mB';
  d.listas.push({ id: 'l2', nome: 'Feira', ultimoMercadoId: null, compraAberta: { id: 'aberta-feira', data: diasAtras(2), avisoVistoEm: null } });
  it('l2', 'Banana', 'carrinho', { ...kg(1000, 600), pesoConf: false, marcadoEm: 1 });
  it('l2', 'Alface', 'carrinho', { marcadoEm: 2 });
  return d;
}

/** Kept apart from exemplo() so the tests keep the list totals: adds one-off purchases. */
export function exemploCompleto(): Dados {
  const d = exemplo();
  const nova = (dias: number, nome: string, preco: number, mercadoId: string | null = null) => {
    const p = acharOuCriar(d.produtos, nome), n = d.compras.length + 1;
    d.compras.push({ id: 'c' + n, listaId: 'avulsa', listaNome: 'Avulsa', avulsa: true, mercadoId, data: diasAtras(dias), fechadaEm: n, itens: [{ id: 'c' + n + 'i0', produtoId: p.id, nome, ...padrao, preco, precoConf: true }] });
  };
  d.mercados.push({ id: 'mP', nome: 'Padaria Exemplo', chave: 'padaria exemplo' });
  nova(38, 'Pão francês', 750, 'mP'); nova(24, 'Pão francês', 800, 'mP'); nova(17, 'Gelo', 1200); nova(9, 'Pão francês', 850, 'mP'); nova(3, 'Pilha AA', 1890); nova(1, 'Gelo', 1300);
  const rec = (id: string, nome: string, porcoes: number, ings: [string, number | null, Med][], preparo: string) => ({ id, nome, porcoes, preparo, ingredientes: ings.map(([n, qtd, med], k) => ({ id: id + 'i' + k, nome: n, qtd, med })) });
  d.casa = [{ nome: 'Sal', sempre: true }, { nome: 'Azeite', sempre: true }];
  d.receitas = [
    rec('r1', 'Macarrão ao molho de tomate', 4, [['Macarrão', 500_000, 'g'], ['Tomate', 800_000, 'g'], ['Cebola', 1000, 'un'], ['Alho', 3000, 'dente'], ['Azeite', 2000, 'sopa'], ['Queijo ralado', 1000, 'pacote'], ['Sal', null, 'gosto']],
      'Pique o tomate, a cebola e o alho.\nRefogue a cebola e o alho no azeite, junte o tomate e cozinhe por 20 minutos.\nCozinhe o macarrão em água com sal, escorra e misture ao molho.\nSirva com o queijo ralado.'),
    rec('r2', 'Bolo de banana', 8, [['Banana', 4000, 'un'], ['Ovo', 3000, 'un'], ['Açúcar', 1000, 'xicara'], ['Óleo', 500, 'xicara'], ['Farinha de trigo', 2000, 'xicara'], ['Fermento em pó', 1000, 'sopa']],
      'Bata a banana, os ovos, o açúcar e o óleo.\nMisture a farinha e, por último, o fermento.\nAsse em forno médio por 40 minutos.'),
  ];
  return d;
}
