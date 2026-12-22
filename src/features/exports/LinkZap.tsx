// "Enviar pelo WhatsApp" where the device has no share menu. wa.me opens in another tab; if the page cannot open one, it says so.
import { emMoldura } from './lib/files';

export function LinkZap({ texto, id, falhou, classe = 'btn' }: { texto: string; id: string; falhou: () => void; classe?: string }) {
  return (
    <a className={classe} id={id} href={'https://wa.me/?text=' + encodeURIComponent(texto)} target="_blank" rel="noopener"
      onClick={(e) => { if (!emMoldura()) return; e.preventDefault(); let w: Window | null = null; try { w = window.open(e.currentTarget.href, '_blank'); } catch { /* blocked */ } if (w) w.opener = null; else falhou(); }}>Enviar pelo WhatsApp</a>
  );
}
