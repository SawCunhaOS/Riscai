import source from '../../../CHANGELOG.md?raw';

export interface Versao { versao: string; data: string; itens: string[] }
/** CHANGELOG.md is the only place where the news are written: the app, the repository and the releases read it. */
export const lerChangelog = (texto: string): Versao[] => texto.split(/^## /m).slice(1).map((parte) => {
  const [topo, ...linhas] = parte.split('\n'), m = /^(\S+)\s*\((.+)\)/.exec(topo);
  return { versao: m?.[1] ?? topo.trim(), data: m?.[2] ?? '', itens: linhas.filter((l) => l.startsWith('- ')).map((l) => l.slice(2).trim()) };
});
export const VERSOES = lerChangelog(source);

const CHAVE = 'riscai:versao';
let novidade: boolean | null = null;
/** True once after an update, for who already uses the app; the first answer holds for the visit. */
export function temNovidade(usa: boolean): boolean {
  if (novidade != null) return novidade;
  try { if (!usa) { localStorage.setItem(CHAVE, __APP_VERSION__); novidade = false; } else novidade = localStorage.getItem(CHAVE) !== __APP_VERSION__; } catch { novidade = false; }
  return novidade;
}
export const novidadeVista = () => { novidade = false; try { localStorage.setItem(CHAVE, __APP_VERSION__); } catch { /* the notice just shows again */ } };
