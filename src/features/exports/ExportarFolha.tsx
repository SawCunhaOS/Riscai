// F5: spreadsheet (CSV) and text summary of the purchases in the filter (or all, from Ajustes).
import { useState } from 'react';
import { S, noExemplo } from '@/app/store';
import { tentarFechar } from '@/app/navegacao';
import { Topo } from '@/app/FolhaHost';
import type { F5 } from '@/app/folhas';
import { PERIODOS, filtrar } from '@/features/compras/lib/compras';
import { hoje, plural } from '@/shared/lib/format';
import { nomeMercado } from '@/shared/lib/model';
import { csvCompras, textoResumoCompras } from './lib/csv';
import { baixar, copiar, podeEnviar } from './lib/files';
import { LinkZap } from './LinkZap';
import { BlocoCopia } from './BlocoCopia';

export const escopo = (tudo: boolean) => tudo ? 'Todas as compras' : (S.periodo === 'tudo' ? 'Todo o período' : PERIODOS[S.periodo][0]) + ' · ' + (S.mercado === 'todos' ? 'todos os mercados' : S.mercado === 'sem' ? 'sem mercado' : nomeMercado(S.dados, S.mercado));

export function ExportarFolha(_: { f: F5 }) {
  const f = S.folha as F5, { cs } = filtrar(S.dados, S.periodo, S.mercado, f.tudo);
  const [msgC, setMsgC] = useState(''), [copiaCsv, setCopiaCsv] = useState(false), [msgT, setMsgT] = useState(''), [copiado, setCopiado] = useState(false);
  if (!cs.length) return <>
    <Topo titulo="Exportar" />
    <div className="folha-corpo" id="folha-corpo"><p>Nenhuma compra para exportar com esses filtros.</p><div className="envio"><button type="button" className="btn" onClick={() => tentarFechar()}>Fechar</button></div></div>
    <div className="folha-pe" id="folha-pe" />
  </>;
  const texto = textoResumoCompras(S.dados, cs, escopo(f.tudo), noExemplo()), csv = csvCompras(S.dados, cs), nome = (noExemplo() ? 'exemplo-' : '') + 'compras-' + hoje() + '.csv';
  const falhou = () => { setMsgT('Não deu para enviar daqui. Copie o texto e cole na conversa.'); const p = document.querySelector<HTMLTextAreaElement>('#f5-previa'); p?.focus(); p?.select(); };
  return <>
    <Topo titulo="Exportar" />
    <div className="folha-corpo" id="folha-corpo">
      <p className="apoio" id="f5-escopo">{escopo(f.tudo) + ' · ' + plural(cs.length, 'compra', 'compras')}</p>
      <section className="bloco">
        <h3>Planilha</h3>
        <p className="apoio">Arquivo CSV, uma linha por item. Abre no Excel e no Google Planilhas.</p>
        <div className="envio"><button type="button" className="btn" id="f5-csv" onClick={() => { if (baixar(nome, csv, 'text/csv;charset=utf-8')) setMsgC('Download iniciado: ' + nome); else setCopiaCsv(true); }}>Baixar planilha (CSV)</button></div>
        <p className="apoio" role="status" id="f5-msg">{msgC}</p>
        <div>{copiaCsv && <BlocoCopia texto={csv} rotulo="Conteúdo da planilha" />}</div>
      </section>
      <section className="bloco">
        <h3>Resumo em texto</h3>
        <textarea className="previa" id="f5-previa" readOnly rows={6} aria-label="Resumo que será enviado" value={texto} />
        <div className="envio">
          {podeEnviar()
            ? <button type="button" className="btn-2" onClick={() => { navigator.share({ title: 'Compras', text: texto }).catch((e: unknown) => { if ((e as Error).name !== 'AbortError') falhou(); }); }}>Enviar</button>
            : <LinkZap texto={texto} falhou={falhou} id="f5-zap" classe="btn-2" />}
          <button type="button" className="btn-2" onClick={(e) => { const b = e.currentTarget; void copiar(texto).then((ok) => { if (!ok) { falhou(); return; } setCopiado(true); setMsgT('Texto copiado.'); b.focus(); setTimeout(() => setCopiado(false), 2000); }); }}>{copiado ? 'Copiado' : 'Copiar texto'}</button>
        </div>
        <p className="apoio" role="status">{msgT}</p>
      </section>
    </div>
    <div className="folha-pe" id="folha-pe" />
  </>;
}
