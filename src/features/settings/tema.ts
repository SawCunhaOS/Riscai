// Theme: automatic (follows the device), light or dark. Read before the first paint (index.html) and kept on this device.
import { S, emit } from '@/app/store';

export const TEMAS = { auto: 'Automático', claro: 'Claro', escuro: 'Escuro' } as const;
export type Tema = keyof typeof TEMAS;
const CHAVE = 'riscai:tema';

export function lerTema(): Tema {
  try { const t = localStorage.getItem(CHAVE); return t === 'claro' || t === 'escuro' ? t : 'auto'; } catch { return 'auto'; }
}
/** Paints the theme and the colour of the system bar (top of the app in each theme). */
export function pintarTema() {
  const r = document.documentElement;
  if (S.tema === 'auto') delete r.dataset.tema; else r.dataset.tema = S.tema;
  document.querySelectorAll<HTMLMetaElement>('meta[name=theme-color]').forEach((m, i) => { m.content = (S.tema === 'auto' ? i === 0 : S.tema === 'claro') ? '#FFFFFF' : '#201B1E'; });
}
export function mudarTema(t: Tema) {
  S.tema = t;
  try { if (t === 'auto') localStorage.removeItem(CHAVE); else localStorage.setItem(CHAVE, t); } catch { /* the theme still changes for this visit */ }
  pintarTema(); emit();
}
/* another tab changed the theme */
addEventListener('storage', (e) => { if (e.key === CHAVE || e.key === null) { S.tema = lerTema(); pintarTema(); emit(); } });
