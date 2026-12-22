// Where a download is blocked: the content, to copy and keep by hand.
import { useEffect, useRef, useState } from 'react';
import { copiar } from './lib/files';

export function BlocoCopia({ texto, rotulo }: { texto: string; rotulo: string }) {
  const t = useRef<HTMLTextAreaElement>(null), [msg, setMsg] = useState('');
  useEffect(() => { t.current?.focus(); }, []);
  return (
    <div className="copia">
      <p><strong>Não deu para baixar aqui.</strong> Copie o conteúdo e guarde você mesmo.</p>
      <textarea ref={t} className="previa conteudo" readOnly rows={6} aria-label={rotulo} value={texto.replace(/^\uFEFF/, '')} />
      <button type="button" className="btn-2" onClick={(e) => { const b = e.currentTarget; void copiar(texto.replace(/^\uFEFF/, '')).then((ok) => {
        if (ok) { setMsg('Copiado. Cole em um arquivo de texto para guardar.'); b.focus(); } else { setMsg('Não deu para copiar. O texto está selecionado: copie daqui.'); t.current?.focus(); t.current?.select(); }
      }); }}>Copiar</button>
      <p className="apoio" role="status">{msg}</p>
    </div>
  );
}
