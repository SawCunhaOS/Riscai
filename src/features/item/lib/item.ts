// The item form (F1): draft of typed values and its reading into Valores, with the error messages.
import { brl, fmtKg, fmtNum, limpo } from '@/shared/lib/format';
import type { Item, ItemCompra, Valores } from '@/shared/lib/model';

export type UnEmb = 'g' | 'kg' | 'ml' | 'L' | 'un';
/** What the person typed, as text, so a half-typed value is never lost. */
export interface Rascunho { nome: string; modo: Valores['modo']; qtdUn: string; peso: string; embValor: string; embUn: UnEmb; preco: number | null; precoTocado: boolean; pesoTocado: boolean }
export type Erros = Partial<Record<'nome' | 'preco' | 'qtd' | 'emb', string | null>>;

/** In g, ml and units a dot is the thousands mark: 1.000 ml is one litre. */
export const milhar = (s: string) => /^\s*\d{1,3}(\.\d{3})+\s*$/.test(s) ? s.replace(/\./g, '') : s;
/** A decimal typed with comma or dot; NaN when it is not a plain number. */
export const numero = (s: string) => { s = s.trim().replace(',', '.'); return /^\d*\.?\d+$|^\d+\.$/.test(s) ? Number(s) : NaN; };

export function rascunhoDe(v: Valores, nome: string): Rascunho {
  const e = v.emb; let embValor = '', embUn: UnEmb = 'g';
  if (e) {
    const grande = e.tipo !== 'contagem' && e.base >= 1000;
    embValor = fmtNum.format(grande ? e.base / 1000 : e.base).replace(/\./g, '');
    embUn = e.tipo === 'massa' ? (grande ? 'kg' : 'g') : e.tipo === 'volume' ? (grande ? 'L' : 'ml') : 'un';
  }
  return { nome, modo: v.modo, qtdUn: String(v.qtdUn), peso: fmtKg.format(v.pesoG / 1000).replace(/\./g, ''), embValor, embUn, preco: v.preco, precoTocado: false, pesoTocado: false };
}

/**
 * Reads the draft over the original values. `repetido` says whether another item of the list already has that name.
 * The price counts as confirmed once typed, or when it already was and the way it is sold did not change.
 */
export function lerF1(r: Rascunho, o: Item | ItemCompra, repetido: boolean): { erros: Erros; v: Valores } {
  const erros: Erros = {}, v: Valores = { modo: r.modo, qtdUn: o.qtdUn, pesoG: o.pesoG, pesoConf: o.pesoConf, emb: null, preco: r.preco, precoConf: false };
  if (!limpo(r.nome)) erros.nome = 'Escreva o nome do item.';
  else if (repetido) erros.nome = 'Já tem ' + limpo(r.nome) + ' nesta lista.';
  if (r.preco === 0) erros.preco = 'Use um preço maior que zero ou deixe em branco.'; else if (r.preco != null && r.preco > 9999999) erros.preco = 'O máximo é R$ 99.999,99.';
  if (r.modo === 'un') {
    const q = numero(milhar(r.qtdUn));
    if (!(q >= 1) || q % 1) erros.qtd = 'Use um número inteiro, de 1 para cima.'; else if (q > 999) erros.qtd = 'O máximo é 999.'; else v.qtdUn = q;
    if (r.embValor.trim()) {
      const f = r.embUn === 'kg' || r.embUn === 'L' ? 1000 : 1, e = numero(f === 1 ? milhar(r.embValor) : r.embValor), base = Math.round(e * f);
      if (!(base > 0)) erros.emb = 'Use um tamanho maior que zero ou deixe em branco.';
      else if (base > 1e8) erros.emb = 'Tamanho grande demais. Confira a medida.';
      else v.emb = { tipo: r.embUn === 'un' ? 'contagem' : r.embUn === 'g' || r.embUn === 'kg' ? 'massa' : 'volume', base };
    }
  } else {
    const g = Math.round(numero(r.peso) * 1000);
    if (!(g > 0)) erros.qtd = 'Use um peso maior que zero.'; else if (g > 99999) erros.qtd = 'O máximo é 99,999 kg.'; else v.pesoG = g;
  }
  v.precoConf = v.preco != null && (r.precoTocado || (o.precoConf && o.modo === r.modo));
  v.pesoConf = r.modo === 'kg' && ((o.pesoConf && o.modo === 'kg') || r.pesoTocado);
  return { erros, v };
}

/** Typing "5" for five reais writes R$ 0,05: below 50 cents the app asks. */
export const poucoDemais = (preco: number) => preco > 0 && preco < 50;
export const avisoPouco = (preco: number) => `${brl(preco)} é bem pouco. Para ${brl(preco * 100)}, digite ${preco}00.`;

/**
 * A price typed like a till: digits push in from the right (7 digits at most, so R$ 99.999,99).
 * A pasted "12,5" or "1.234,56" keeps its decimals. Deleting down to zero empties the field.
 */
export function precoDigitado(valor: string, colou: boolean, apagou: boolean): number | null {
  let n: number | null;
  if (colou && /[.,]\d{1,2}\s*$/.test(valor)) n = Math.round(numero(valor.replace(/[^\d.,]/g, '').replace(/[.,](?=.*[.,])/g, '')) * 100);
  else { const s = valor.replace(/\D/g, '').slice(0, 7); n = s ? Number(s) * (colou ? 100 : 1) : null; }
  if (n != null && (Number.isNaN(n) || (n === 0 && apagou))) n = null;
  return n;
}
