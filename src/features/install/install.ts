// Installing: the browser's offer (Chrome, Edge, Samsung) is captured from the first moment; on iPhone, the steps.
import { S, avisar, emit, porPrefs } from '@/app/store';

/** Chromium browsers offer installation through this event. */
interface BeforeInstallPromptEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
let pedido: BeforeInstallPromptEvent | null = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pedido = e as BeforeInstallPromptEvent; emit(); });
addEventListener('appinstalled', () => { pedido = null; emit(); });

/** iPhone and iPad (iPadOS reports itself as a Mac with touch): no install event, only "Adicionar à Tela de Início". */
const ios = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
export type Situacao = 'instalado' | 'pode' | 'ios' | 'sem';
export function situacaoInstalar(): Situacao {
  if (matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true) return 'instalado';
  return pedido ? 'pode' : ios() ? 'ios' : 'sem';
}
/** Opens the browser's prompt; it can be used once. */
export async function instalar() {
  const p = pedido; if (!p) return;
  await p.prompt();
  const { outcome } = await p.userChoice;
  pedido = null; porPrefs({ faixaInstalar: 'vista' }); emit();
  if (outcome === 'accepted') avisar('Riscaí instalado.');
}
export const faixaInstalarVisivel = () => { const s = situacaoInstalar(); return S.modo !== 'exemplo' && !S.prefs.faixaInstalar && s !== 'instalado' && s !== 'sem'; };
