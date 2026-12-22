// Actions of the recipe form: open, write ingredients one at a time, save. Pure rules live in lib/receita.ts.
import { S, aplicar, avisar, depois, emit } from '@/app/store';
import { $, abrir, aoTentarFechar, fechar } from '@/app/navegacao';
import type { Rec } from '@/app/folhas';
import { navegar } from '@/app/rota';
import { limpo, maiuscula, uid } from '@/shared/lib/format';
import type { Receita } from '@/shared/lib/model';
import { MAX_ING, lerQuanto, mesmoNome, receita, salvarReceita, textoNumero } from './lib/receita';

const linhaVazia = (): Rec['linha'] => ({ nome: '', qtd: '', med: 'un' });
const retrato = (f: Rec) => JSON.stringify([f.nome, f.porcoes, f.ings, f.preparo, f.linha.nome, f.linha.qtd]);
export const folhaRec = () => S.folha as Rec;
export function mudouRec(f: Rec) { f.pergunta = false; emit(); }

export function abrirReceita(id: string | null, origem?: HTMLElement | null) {
  const r = id ? receita(S.dados, id) : undefined;
  const f: Rec = { tipo: 'rec', id: r?.id ?? null, nome: r?.nome ?? '', porcoes: r?.porcoes ?? 4, ings: structuredClone(r?.ingredientes ?? []), preparo: r?.preparo ?? '', linha: linhaVazia(), editando: null, erros: {}, base: '', pergunta: false, depois: null };
  f.base = retrato(f); abrir(f, origem);
  if (!r) depois(() => $('#rec-nome-c')?.focus());
}

/** Closing with something written asks first; Back during the question returns to editing. */
aoTentarFechar((f, depoisDe) => {
  if (f.tipo !== 'rec') return false;
  if (f.pergunta && !depoisDe) { f.pergunta = false; emit(); depois(() => $('#rec-salvar-f')?.focus()); return true; }
  if (retrato(f) === f.base) return false;
  f.pergunta = true; f.depois = depoisDe ?? null; emit(); depois(() => $('#folha-pe button')?.focus()); return true;
});

/** Puts the written ingredient in the recipe. False when something in it needs fixing. */
export function anotarIngrediente(focar = true): boolean {
  const f = folhaRec(), nome = limpo(f.linha.nome), q = limpo(f.linha.qtd), qtd = q && f.linha.med !== 'gosto' ? lerQuanto(q) : null;
  const erro = !nome ? 'Escreva o ingrediente.' : q && f.linha.med !== 'gosto' && qtd == null ? 'Use um número, como 2, 0,5 ou 1/2.' : !f.editando && f.ings.length >= MAX_ING ? 'A receita já tem ' + MAX_ING + ' ingredientes.' : '';
  f.erros = { ...f.erros, linha: erro || undefined, ings: undefined };
  if (erro) { mudouRec(f); depois(() => $(nome ? '#rec-qtd' : '#rec-ing')?.focus()); return false; }
  const novo = { id: f.editando ?? uid(), nome: maiuscula(nome), qtd, med: f.linha.med }, k = f.ings.findIndex((i) => i.id === f.editando);
  if (k >= 0) f.ings[k] = novo; else f.ings.push(novo);
  f.linha = linhaVazia(); f.editando = null;
  if (focar) $('#rec-ing')?.focus(); // before rendering: iOS only keeps the keyboard inside the tap
  mudouRec(f); depois(() => $('#rec-ing')?.scrollIntoView({ block: 'nearest' }));
  return true;
}
export function editarIngrediente(id: string) {
  const f = folhaRec(), i = f.ings.find((x) => x.id === id); if (!i) return;
  f.linha = { nome: i.nome, qtd: i.qtd == null ? '' : textoNumero(i.qtd), med: i.med }; f.editando = id; f.erros.linha = undefined; mudouRec(f);
  depois(() => { $('#rec-linha')?.scrollIntoView({ block: 'nearest' }); $('#rec-qtd')?.focus(); });
}
export function cancelarLinha() { const f = folhaRec(); f.linha = linhaVazia(); f.editando = null; f.erros.linha = undefined; mudouRec(f); }
export function tirarIngrediente(id: string) { const f = folhaRec(); f.ings = f.ings.filter((i) => i.id !== id); if (f.editando === id) cancelarLinha(); else mudouRec(f); depois(() => $('#rec-ing')?.focus({ preventScroll: true })); }

export async function salvarFolhaRec() {
  const f = folhaRec();
  if (limpo(f.linha.nome) && !anotarIngrediente(false)) return; // an ingredient written and not added goes along
  const nome = limpo(f.nome);
  f.erros = { nome: !nome ? 'Dê um nome para a receita.' : mesmoNome(S.dados, nome, f.id ?? undefined) ? 'Já existe uma receita com esse nome.' : undefined, ings: f.ings.length ? undefined : 'Ponha pelo menos um ingrediente.' };
  if (f.erros.nome || f.erros.ings) { mudouRec(f); depois(() => $(f.erros.nome ? '#rec-nome-c' : '#rec-ing')?.focus()); return; }
  const r: Receita = { id: f.id ?? uid(), nome, porcoes: f.porcoes, ingredientes: f.ings, preparo: f.preparo.trim() }, seguir = f.depois, nova = !f.id;
  if (!await aplicar((d) => { salvarReceita(d, r); }, { calado: true })) { f.erros.salvar = 'Não deu para salvar. Tente de novo.'; f.pergunta = false; emit(); return; }
  fechar(() => { if (seguir) seguir(); else if (nova) navegar(['lista', 'receitas', 'receita-' + r.id]); }, !nova);
  avisar(nova ? 'Receita salva.' : 'Receita corrigida.');
}
