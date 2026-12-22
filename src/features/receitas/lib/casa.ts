// What is at home, without counting stock: "always have" (said once), "bought N days ago" (from the purchases) and "ran out" (until bought again). Pure functions.
import { chaveDe, hoje, limpo, paraData } from '@/shared/lib/format';
import { acharOuCriar, comprasOrd, itensDe, lista, produto, type Dados, type EmCasa } from '@/shared/lib/model';
import { anotar } from '@/features/lista/lib/acoes';

/** Older purchases say little about what is still in the cupboard. */
export const DIAS_CASA = 60;
export interface Situacao { sempre: boolean; acabou: boolean; dias: number | null }
export interface LinhaCasa extends Situacao { nome: string; chave: string }

const diasDesde = (data: string, dia = hoje()) => Math.max(0, Math.round((paraData(dia).getTime() - paraData(data).getTime()) / 864e5));
export const textoDias = (n: number) => n === 0 ? 'comprado hoje' : n === 1 ? 'comprado ontem' : 'comprado há ' + n + ' dias';

/** Every product with something to say, by key. "Ran out" ends at the next purchase recorded after it. */
export function mapaCasa(d: Dados, dia = hoje()): Map<string, LinhaCasa> {
  const m = new Map<string, LinhaCasa>(), quando = new Map<string, number>();
  for (const c of comprasOrd(d)) for (const i of c.itens) {
    const p = produto(d, i.produtoId), dias = diasDesde(c.data, dia);
    quando.set(p.chave, Math.max(quando.get(p.chave) ?? 0, c.fechadaEm));
    if (dias <= DIAS_CASA && !m.has(p.chave)) m.set(p.chave, { nome: p.nome, chave: p.chave, sempre: false, acabou: false, dias });
  }
  for (const e of d.casa ?? []) {
    const chave = chaveDe(e.nome), x = m.get(chave) ?? { nome: e.nome, chave, sempre: false, acabou: false, dias: null };
    x.sempre = !!e.sempre; x.acabou = e.acabouEm != null && (quando.get(chave) ?? 0) <= e.acabouEm;
    if (x.sempre || x.acabou || x.dias != null) m.set(chave, x);
  }
  return m;
}
export const textoCasa = (s: Situacao | undefined) => !s ? '' : s.acabou ? 'acabou' : s.sempre ? 'sempre tenho' : s.dias != null ? textoDias(s.dias) : '';
/** In a recipe, only what the person said they always have starts unticked; a purchase is a hint, not a certainty. */
export const jaTem = (s: Situacao | undefined) => !!s?.sempre && !s.acabou;

function mudar(d: Dados, nome: string, f: (e: EmCasa) => void) {
  const col = d.casa ??= [], chave = chaveDe(nome);
  let e = col.find((x) => chaveDe(x.nome) === chave);
  if (!e) col.push(e = { nome: limpo(nome) });
  f(e);
  d.casa = col.filter((x) => x.sempre || x.acabouEm != null);
}
export const marcarSempre = (d: Dados, nome: string, sempre: boolean) => { mudar(d, nome, (e) => { if (sempre) { e.sempre = true; delete e.acabouEm; } else delete e.sempre; }); };
export const aindaTem = (d: Dados, nome: string) => { mudar(d, nome, (e) => { delete e.acabouEm; }); };
/** Ran out: it goes to the active list, unless it is there already. Returns whether it was added. */
export function acabou(d: Dados, nome: string, agora: number): boolean {
  mudar(d, nome, (e) => { e.acabouEm = agora; });
  const p = acharOuCriar(d.produtos, nome);
  if (itensDe(d).some((i) => i.produtoId === p.id)) return false;
  anotar(d, lista(d).id, p.nome); return true;
}
