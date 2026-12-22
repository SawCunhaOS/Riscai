// The rows of Preços for the current filter, search and order.
import { S } from '@/app/store';
import { filtrado } from '@/pages/comum';
import { chaveDe } from '@/shared/lib/format';
import { linhaPreco } from './lib/precos';

export const ORDENS = { subiu: 'Mais subiu', comprado: 'Mais comprado', az: 'A a Z' } as const;
export type Ordem = keyof typeof ORDENS;

export function linhasPrecos() {
  const { cs, m } = filtrado(), todos = new Set(S.dados.compras.flatMap((c) => c.itens.map((i) => i.produtoId))), temBusca = todos.size >= 8;
  const q = temBusca ? chaveDe(S.busca) : '';
  const linhasP = [...new Set(cs.flatMap((c) => c.itens.map((i) => i.produtoId)))].map((p) => linhaPreco(S.dados, p, cs, m));
  const ordem: Ordem = S.ordem ?? (linhasP.some((l) => l.pct != null) ? 'subiu' : 'comprado');
  const nome = (a: { nome: string }, b: { nome: string }) => a.nome.localeCompare(b.nome, 'pt-BR');
  const ls = linhasP.filter((l) => chaveDe(l.nome).includes(q)).sort(ordem === 'az' ? nome : ordem === 'comprado' ? (a, b) => b.n - a.n || b.gasto - a.gasto || nome(a, b) : (a, b) => (b.pct ?? -1e9) - (a.pct ?? -1e9) || nome(a, b));
  return { cs, todos, temBusca, q, linhasP, ls, ordem };
}
