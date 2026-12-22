// F4: the list as text and as a link. Only names and quantities of what is still to buy; never prices or history.
import { useLayoutEffect, useRef, useState } from 'react';
import { S, depois } from '@/app/store';
import { $, fechar } from '@/app/navegacao';
import { Topo } from '@/app/FolhaHost';
import { itensDe, lista } from '@/shared/lib/model';
import { linkDaLista, paraEnviar, textoLista, tituloEnvio } from './lib/link';
import { copiar, podeEnviar } from '@/features/exports/lib/files';
import { LinkZap } from '@/features/exports/LinkZap';

/** This page's address without the hash: the link opens the same app, wherever it is published. */
const origem = () => location.href.split('#')[0];

export function CompartilharFolha() {
  const l = lista(S.dados), [msg, setMsg] = useState(''), [copiado, setCopiado] = useState<string | null>(null), previa = useRef<HTMLTextAreaElement>(null), linkP = useRef<HTMLParagraphElement>(null);
  const vazia = !paraEnviar(S.dados, l).length, texto = textoLista(S.dados, l), link = vazia ? '' : linkDaLista(S.dados, l, origem());
  // grows to the whole text once the sheet is open and laid out
  useLayoutEffect(() => { const id = requestAnimationFrame(() => { const p = previa.current; if (p?.scrollHeight) { p.style.height = 'auto'; p.style.height = p.scrollHeight + 'px'; } }); return () => cancelAnimationFrame(id); }, [texto]);
  if (vazia) return <>
    <Topo titulo={'Compartilhar ' + l.nome} />
    <div className="folha-corpo" id="folha-corpo">
      <p id="f4-vazio">{itensDe(S.dados).length ? 'Tudo já está no carrinho. Anote o que falta para compartilhar.' : 'A lista está vazia. Anote pelo menos um item para compartilhar.'}</p>
      <div className="envio"><button type="button" className="btn" onClick={() => fechar(() => depois(() => $('#novo')?.focus()), false)}>Anotar item</button></div>
    </div>
    <div className="folha-pe" id="folha-pe" />
  </>;
  const selecionarTexto = () => { previa.current?.focus(); previa.current?.select(); };
  const falhou = (alvo: 'texto' | 'link') => {
    setMsg('Não deu para copiar. Selecione e copie daqui.');
    if (alvo === 'texto') selecionarTexto();
    else if (linkP.current) { const s = getSelection(), g = document.createRange(); g.selectNodeContents(linkP.current); s?.removeAllRanges(); s?.addRange(g); }
  };
  const copia = (t: string, conteudo: string, alvo: 'texto' | 'link') => (
    <button type="button" className="btn-2" onClick={(e) => { const b = e.currentTarget; void copiar(conteudo).then((ok) => {
      if (!ok) { falhou(alvo); return; }
      setCopiado(t); setMsg(alvo === 'link' ? 'Link copiado.' : 'Texto copiado.'); b.focus(); setTimeout(() => setCopiado(null), 2000);
    }); }}>{copiado === t ? 'Copiado' : t}</button>);
  return <>
    <Topo titulo={'Compartilhar ' + l.nome} />
    <div className="folha-corpo" id="folha-corpo">
      <textarea ref={previa} className="previa" id="f4-previa" readOnly rows={texto.split('\n').length} aria-label="Texto que será enviado" value={texto} />
      <p className="apoio" style={{ marginTop: 8 }}>Vai uma cópia da lista, sem preços. O que cada um marcar não aparece para o outro.</p>
      <div className="envio">
        {podeEnviar()
          ? <button type="button" className="btn" onClick={() => { navigator.share({ title: tituloEnvio(S.dados, l), text: texto, url: link }).catch((e: unknown) => { if ((e as Error).name !== 'AbortError') { setMsg('Não deu para enviar. Copie o texto e cole na conversa.'); selecionarTexto(); } }); }}>Enviar</button>
          : <LinkZap texto={texto + '\n\n' + link} id="f4-zap" falhou={() => { setMsg('Não deu para abrir o WhatsApp daqui. Copie o texto e cole na conversa.'); selecionarTexto(); }} />}
        {copia('Copiar texto', texto, 'texto')}
        {copia('Copiar link', link, 'link')}
        <p className="apoio" role="status" id="f4-msg">{msg}</p>
      </div>
      <p className="link-ex" id="f4-link" ref={linkP}>{link}</p>
      <p className="apoio">Quem abrir o link vê a lista e pode salvar uma cópia no aparelho dele.</p>
    </div>
    <div className="folha-pe" id="folha-pe" />
  </>;
}
