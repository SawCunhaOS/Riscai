// Example data kept apart from the person's own: entering and leaving the example, and the opening sheet.
import { S, anunciar, depois, emit, porPrefs, refazerExemplo, trocarModo } from '@/app/store';
import { $, abrir, fechar, limparVista, tentarFechar } from '@/app/navegacao';
import { navegar } from '@/app/rota';
import { itensDe } from '@/shared/lib/model';
import { linhas, limparListasUI } from '@/features/lista/lista';
import { LISTA_PADRAO } from './lib/perfil';

/** Back to a clean screen: filters, waiting rows, the lists panel and remembered scroll. */
export function zerarVista() {
  S.assentando.clear(); linhas.clear(); limparListasUI(); limparVista();
  Object.assign(S, { periodo: '3m', mercado: 'todos', busca: '', ordem: null, mes: null, toast: null, erroSalvar: null, edCompra: null, confExcluir: false, confDesmarcar: false });
  navegar(['lista']);
}
function irModo(m: 'proprio' | 'exemplo', ir: string[] = ['lista']) {
  trocarModo(m); zerarVista(); navegar(ir); emit();
  depois(() => { const r = $('#rolagem'); if (r) r.scrollTop = S.rasc.rolagem[S.dados.listaAtivaId] ?? 0; });
}

/** The opening; on the first one it ends with the profile, from Ajustes ("Como funciona") it shows steps 1 and 2. */
export const abrirF7 = (primeira: boolean, origem?: HTMLElement | null) => tentarFechar(() => abrir({ tipo: 'f7', primeira, passo: 1, nome: '', lista: LISTA_PADRAO, mercado: '', erro: '' }, origem));

/** Entering keeps the tab (Compras, Preços, Avulsas) so the example shows what that tab does. */
export function verExemplo() {
  const aba = ['avulsas', 'compras', 'precos'].includes(S.tela) ? ['lista', S.tela] : ['lista'];
  tentarFechar(() => { porPrefs({ viu: true }); void refazerExemplo().then(() => { irModo('exemplo', aba); anunciar('Agora com dados de exemplo'); }); });
}
/** With changes made in the example, leaving says they stay there. */
export function sairDoExemplo(origem?: HTMLElement | null) {
  porPrefs({});
  tentarFechar(() => { if (S.prefs.exemploMudou) abrir({ tipo: 'sair' }, origem); else deixarExemplo(); });
}
export function deixarExemplo() {
  const f = () => {
    irModo('proprio');
    if (S.primeira) abrirF7(true); else if (!itensDe(S.dados).length && !S.erroLeitura) depois(() => $('#novo')?.focus());
  };
  if (S.folha) fechar(f, false); else f();
}
