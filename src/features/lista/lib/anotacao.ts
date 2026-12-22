// Reads what was typed in "Anotar item": "2 leite" is two of Leite; "café, açúcar e óleo" is three items. Pure functions.
import { chaveDe, limpo, maiuscula } from '@/shared/lib/format';
import type { Nome } from '@/shared/lib/model';

export interface Anotado { nome: string; qtd: number | null }

/** After the number, these are sizes, not things: "2 kg de tomate" and "1 L de leite" stay as typed. */
const MEDIDA = /^(kg|kilos?|quilos?|g|gr|gramas?|mg|l|lt|litros?|ml|cm|mm|m|metros?|duzias?|meia|em|por|%)(\s|$)/;

/** A leading 1 to 99 followed by a word is a quantity: "2 leite", "2x leite", "3 un de sabonete". */
export function lerQtd(texto: string): Anotado {
  const t = limpo(texto), m = /^(\d{1,2})(?:\s*x\s+|\s+)(?:(?:un|unid|unidades?)\s+(?:de\s+)?)?(\p{L}.*)$/iu.exec(t), n = m ? Number(m[1]) : 0;
  return m && n >= 1 && !MEDIDA.test(chaveDe(m[2])) ? { nome: maiuscula(m[2]), qtd: n } : { nome: t, qtd: null };
}

/** Items of what was typed. A comma between digits is a decimal ("1,5 L"); the last "e" only splits when there were commas. */
export function lerAnotacao(texto: string): Anotado[] {
  const partes = (texto.match(/(?:\d,(?=\d)|[^,;])+/g) ?? []).map(limpo).filter(Boolean);
  if (partes.length > 1) {
    const fim = partes.pop()!.replace(/^e\s+/i, ''), k = fim.search(/\s+e\s+/i);
    if (k < 0) partes.push(fim); else partes.push(fim.slice(0, k), fim.slice(k).replace(/^\s+e\s+/i, ''));
  }
  const vistos = new Set<string>();
  return partes.map(lerQtd).map((x) => (partes.length > 1 ? { ...x, nome: maiuscula(x.nome) } : x)).filter((x) => !vistos.has(chaveDe(x.nome)) && !!vistos.add(chaveDe(x.nome)));
}

/** "2 leites" is the Leite already known, when only that one exists. */
export function nomeConhecido(produtos: Nome[], x: Anotado): string {
  const chave = chaveDe(x.nome), acha = (c: string) => produtos.find((p) => p.chave === c)?.nome;
  return acha(chave) ?? ((x.qtd ?? 0) > 1 && chave.endsWith('s') ? acha(chave.slice(0, -1)) : undefined) ?? x.nome;
}

/** Up to `max` known names with a word that starts like the last thing typed; `fora` are names already on the list. */
export function sugestoes(produtos: Nome[], texto: string, fora: Set<string>, max = 3): string[] {
  const q = chaveDe(lerQtd(texto).nome);
  if (q.length < 2 || /[,;]/.test(texto)) return [];
  const comeca = (p: Nome) => p.chave.startsWith(q);
  return produtos.filter((p) => p.chave !== q && !fora.has(p.id) && (comeca(p) || p.chave.includes(' ' + q))).sort((a, b) => Number(comeca(b)) - Number(comeca(a))).slice(0, max).map((p) => p.nome);
}
