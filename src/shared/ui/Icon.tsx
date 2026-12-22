// Icons: one SVG sprite in the page, used by name. Decorative: the text next to them says what they do.
import type { CSSProperties } from 'react';

export type NomeIcone = 'ok' | 'baixo' | 'volta' | 'x' | 'mais' | 'menos' | 'enviar' | 'opcoes' | 'lapis' | 'lista' | 'receitas' | 'avulsas' | 'compras' | 'precos' | 'ajustes' | 'exportar' | 'busca' | 'dir' | 'tema' | 'marca';

export const Icone = ({ n }: { n: NomeIcone }) => <svg className="ic" aria-hidden="true"><use href={'#i-' + n} /></svg>;
/** The brand mark: square in the text colour, the R cut out. `cor` paints it grape. */
export const Marca = ({ classe = '', style }: { classe?: string; style?: CSSProperties }) => <svg className={'marca ' + classe} aria-hidden="true" style={style}><use href="#i-marca" /></svg>;

export function Sprite() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <symbol id="i-ok" viewBox="0 0 24 24"><path d="M5.5 12.5 10 17l8.5-10"/></symbol>
      <symbol id="i-baixo" viewBox="0 0 24 24"><path d="m6 9.5 6 6 6-6"/></symbol>
      <symbol id="i-volta" viewBox="0 0 24 24"><path d="m14.5 5.5-6.5 6.5 6.5 6.5"/></symbol>
      <symbol id="i-x" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>
      <symbol id="i-mais" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
      <symbol id="i-menos" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>
      <symbol id="i-enviar" viewBox="0 0 24 24"><path d="M12 15V3.5M7.5 7.5 12 3l4.500 4.500M6 11.500H5V20.500h14v-9h-1"/></symbol>
      <symbol id="i-opcoes" viewBox="0 0 24 24"><path d="M5.500 12h.01M12 12h.01M18.500 12h.01" strokeWidth="3"/></symbol>
      <symbol id="i-lapis" viewBox="0 0 24 24"><path d="m5 19 .8-4L16 4.800 19.200 8 9 18.200 5 19Z"/></symbol>
      <symbol id="i-lista" viewBox="0 0 24 24"><path d="M9.500 6H20M9.500 12H20M9.500 18H20M4.500 6h.01M4.500 12h.01M4.500 18h.01"/></symbol>
      <symbol id="i-receitas" viewBox="0 0 24 24"><path d="M12 6.500C10 5 7.500 4.500 3.500 4.500v13.500c4 0 6.500.5 8.500 2 2-1.500 4.500-2 8.500-2V4.500c-4 0-6.500.5-8.500 2ZM12 6.500V20"/></symbol>
      <symbol id="i-avulsas" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500"/><path d="M12 8v8M8 12h8"/></symbol>
      <symbol id="i-compras" viewBox="0 0 24 24"><path d="M5 20v-6M12 20V9M19 20V4"/></symbol>
      <symbol id="i-precos" viewBox="0 0 24 24"><path d="m3.500 17 5.500-5.500 4 4L20.500 8M15 7.500h5.500V13"/></symbol>
      <symbol id="i-ajustes" viewBox="0 0 24 24"><path d="M4 8h7M18 8h2M4 16h2M13 16h7"/><circle cx="14.500" cy="8" r="3"/><circle cx="9.500" cy="16" r="3"/></symbol>
      <symbol id="i-exportar" viewBox="0 0 24 24"><path d="M12 4v11M7.500 11 12 15.500l4.500-4.500M5 20h14"/></symbol>
      <symbol id="i-busca" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/></symbol>
      <symbol id="i-dir" viewBox="0 0 24 24"><path d="m9.500 5.500 6.500 6.500-6.500 6.500"/></symbol>
      <symbol id="i-tema" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></symbol>
      <symbol id="i-marca" viewBox="0 0 512 512"><path fill="currentColor" stroke="none" d="M116 0h280a116 116 0 0 1 116 116v280a116 116 0 0 1-116 116H116A116 116 0 0 1 0 396V116A116 116 0 0 1 116 0Z"/><path style={{ fill: 'var(--marca-r)' }} stroke="none" d="M112 124h84v46c22-30 56-46 100-46h216v84H300c-68 0-104 38-104 104v88h-84z"/></symbol>
    </svg>
  );
}
