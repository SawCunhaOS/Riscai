// Files and sending: download, copy, the device's share menu.

/* Inside a frame the browser blocks downloads and the share menu without a word: there the content is shown to copy. */
export const emMoldura = () => window !== window.parent;
export const podeEnviar = () => typeof navigator.share === 'function' && !emMoldura();

/** Starts a download; false where it cannot (inside a frame). */
export function baixar(nome: string, texto: string, tipo: string) {
  if (emMoldura()) return false;
  const u = URL.createObjectURL(new Blob([texto], { type: tipo })), a = document.createElement('a');
  a.href = u; a.download = nome; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
  return true;
}

/** Copies to the clipboard; false when the browser refuses (then the text is selected for the person to copy). */
export async function copiar(texto: string) {
  try { await navigator.clipboard.writeText(texto); return true; } catch { return false; }
}
