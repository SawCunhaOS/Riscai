// The profile typed at the opening: name (required), first list and usual market (optional). Pure rules over the data.
import { limpo } from '@/shared/lib/format';
import { acharOuCriar, lista, type Dados } from '@/shared/lib/model';

export const MAX_NOME = 40;
export const MAX_LISTA = 40;
export const MAX_MERCADO = 80;
export const LISTA_PADRAO = 'Compra do mês';

/** Error under the name field, or '' when it is fine. */
export function erroNome(nome: string): string {
  const n = limpo(nome);
  if (!n) return 'Escreva seu nome.';
  if (n.length > MAX_NOME) return 'Use até ' + MAX_NOME + ' letras.';
  return '';
}

/** Where space is short: the first name, if the whole name is long. */
export function nomeCurto(nome: string, max = 16): string {
  const n = limpo(nome);
  if (n.length <= max) return n;
  const primeiro = n.split(' ')[0];
  return primeiro.length <= max ? primeiro : primeiro.slice(0, max - 1) + '…';
}

export interface Cadastro { nome: string; lista: string; mercado: string }

/** Market typed in a profile form: '' means none. Returns the id (created when new). */
function mercadoDe(d: Dados, mercado: string): string | undefined {
  const m = limpo(mercado).slice(0, MAX_MERCADO);
  return m ? acharOuCriar(d.mercados, m).id : undefined;
}

/**
 * The end of the opening: the profile, the first list with the chosen name, and the usual market
 * as the list's market (so "Fechar compra" already shows it). Assumes the name was checked.
 */
export function cadastrar(d: Dados, c: Cadastro) {
  const l = lista(d), mercadoId = mercadoDe(d, c.mercado);
  l.nome = limpo(c.lista).slice(0, MAX_LISTA) || LISTA_PADRAO;
  d.perfil = { nome: limpo(c.nome).slice(0, MAX_NOME), ...(mercadoId ? { mercadoId } : {}) };
  if (mercadoId && !l.ultimoMercadoId) l.ultimoMercadoId = mercadoId;
}

/** Ajustes > Você: name and usual market. An empty market removes it; lists keep their own last market. */
export function mudarPerfil(d: Dados, p: { nome: string; mercado: string }) {
  const mercadoId = mercadoDe(d, p.mercado);
  d.perfil = { nome: limpo(p.nome).slice(0, MAX_NOME), ...(mercadoId ? { mercadoId } : {}) };
}

/** Usual market, only if it still exists. */
export const mercadoHabitual = (d: Dados): string | null => {
  const id = d.perfil?.mercadoId;
  return id && d.mercados.some((m) => m.id === id) ? id : null;
};
/** Name of the usual market, for a form field. */
export const nomeMercadoHabitual = (d: Dados) => { const id = mercadoHabitual(d); return id ? d.mercados.find((m) => m.id === id)!.nome : ''; };
