// Sharing a list: the text, and a link that carries the list compressed in the address (no server, no prices).
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import { textoQtd } from '@/shared/lib/calc';
import { chaveDe, fmtNum, limpo } from '@/shared/lib/format';
import { itensDe, nomeItem, type Dados, type Emb, type Lista, type Modo } from '@/shared/lib/model';

/** Only the list name, the items still to buy and their quantity. Prices and history never leave the device. */
export const paraEnviar = (d: Dados, l: Lista) => itensDe(d, l.id).filter((i) => i.status !== 'carrinho').sort((a, b) => a.ordem - b.ordem);
/** First line of the shared text: "Lista de Ana: Feira" when the profile has a name. */
export const tituloEnvio = (d: Dados, l: Lista) => d.perfil?.nome ? 'Lista de ' + d.perfil.nome + ': ' + l.nome : l.nome;
export const textoLista = (d: Dados, l: Lista) => [tituloEnvio(d, l), ...paraEnviar(d, l).map((i) => '- ' + nomeItem(d, i) + ' (' + (i.modo === 'kg' ? fmtNum.format(i.pesoG / 1000) + ' kg' : textoQtd(i)) + ')')].join('\n');

/** The route that opens a received list; the list goes in `l`, after the hash, so it never reaches a server. */
export const ROTA_RECEBIDA = '/recebida';
export interface ItemRecebido { nome: string; modo: Modo; qtdUn: number; pesoG: number; emb: Emb | null }
/** `de`: the sender's name, when their profile has one. */
export interface ListaRecebida { nome: string; de?: string; itens: ItemRecebido[] }
/** Wire format, version 1: { v, n: list name, p?: sender's name, i: items }; each item [name, mode, quantity (units or grams), packaging type, packaging base]. */
type Linha = [string, Modo, number] | [string, Modo, number, 'massa' | 'volume' | 'contagem', number];
const LIMITE = 30_000, MAX_ITENS = 300;

export function codificar(d: Dados, l: Lista): string {
  const i: Linha[] = paraEnviar(d, l).map((x) => {
    const base: [string, Modo, number] = [nomeItem(d, x), x.modo, x.modo === 'kg' ? x.pesoG : x.qtdUn];
    return x.modo === 'un' && x.emb ? [...base, x.emb.tipo, x.emb.base] : base;
  });
  const p = d.perfil?.nome;
  return compressToEncodedURIComponent(JSON.stringify({ v: 1, n: l.nome, ...(p ? { p } : {}), i }));
}
/** Full link to send: this page's address with the received-list route. */
export const linkDaLista = (d: Dados, l: Lista, origem: string) => origem + '#' + ROTA_RECEBIDA + '?l=' + codificar(d, l);

const inteiro = (v: unknown, a: number, z: number) => Number.isInteger(v) && (v as number) >= a && (v as number) <= z;
/** Decodes a received list; null when the link is damaged or not ours. */
export function decodificar(codigo: string | null): ListaRecebida | null {
  if (!codigo || codigo.length > LIMITE) return null;
  let o: unknown;
  try { o = JSON.parse(decompressFromEncodedURIComponent(codigo) || 'null'); } catch { return null; }
  if (!o || typeof o !== 'object') return null;
  const { v, n, p, i } = o as { v?: unknown; n?: unknown; p?: unknown; i?: unknown };
  if (v !== 1 || typeof n !== 'string' || !limpo(n) || n.length > 40 || !Array.isArray(i) || !i.length || i.length > MAX_ITENS) return null;
  const itens: ItemRecebido[] = [], vistos = new Set<string>();
  for (const x of i as unknown[]) {
    if (!Array.isArray(x)) return null;
    const [nome, modo, q, tipo, base] = x as unknown[];
    if (typeof nome !== 'string' || !limpo(nome) || nome.length > 80 || (modo !== 'un' && modo !== 'kg')) return null;
    if (modo === 'un' ? !inteiro(q, 1, 999) : !inteiro(q, 1, 99999)) return null;
    let emb: Emb | null = null;
    if (tipo != null) {
      if (modo !== 'un' || !['massa', 'volume', 'contagem'].includes(tipo as string) || !inteiro(base, 1, 1e8)) return null;
      emb = { tipo: tipo as Emb['tipo'], base: base as number };
    }
    const k = chaveDe(nome); if (vistos.has(k)) continue; vistos.add(k);
    itens.push({ nome: limpo(nome), modo, qtdUn: modo === 'un' ? q as number : 1, pesoG: modo === 'kg' ? q as number : 1000, emb });
  }
  // a damaged sender name is just left out: the list itself is fine
  const de = typeof p === 'string' && limpo(p) && p.length <= 40 ? limpo(p) : undefined;
  return { nome: limpo(n), ...(de ? { de } : {}), itens };
}

/** "Feira" becomes "Feira (2)" when that name is taken, then "(3)"... */
export function nomeLivre(nome: string, usados: string[]) {
  const ks = new Set(usados.map(chaveDe));
  if (!ks.has(chaveDe(nome))) return nome;
  for (let k = 2; ; k++) { const s = (nome.length > 34 ? nome.slice(0, 34).trim() : nome) + ' (' + k + ')'; if (!ks.has(chaveDe(s))) return s; }
}
