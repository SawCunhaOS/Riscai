// Pieces shared by Avulsas, Compras, Preços and Ajustes: header, filters, empty screens, which detail shows beside the index.
import type { ReactNode } from 'react';
import { S, anunciar, depois, emit, noExemplo, type Det } from '@/app/store';
import { $, focarTela, irDetalhe, irPara, mDuplo } from '@/app/navegacao';
import { Icone, Marca } from '@/shared/ui/Icon';
import { brl, plural } from '@/shared/lib/format';
import { resumo } from '@/shared/lib/calc';
import { comprasOrd, nomeMercado } from '@/shared/lib/model';
import { PERIODOS, filtrar, mercadosUsados, type Periodo } from '@/features/compras/lib/compras';
import { linhasPrecos } from '@/features/precos/linhas';
import { verExemplo } from '@/features/welcome/exemplo';

/** Header of a tab; with a detail beside it on a wide screen the detail holds the h1. */
export const Cab = ({ titulo, children }: { titulo: string; children?: ReactNode }) => {
  const T = S.det.length && mDuplo.matches ? 'p' : 'h1';
  return <header className="cab"><Marca classe="m28" /><T className="tit">{titulo}</T>{children}</header>;
};

/** Without a choice, a wide screen shows the most recent purchase (Compras, Avulsas) or the first item (Preços). */
export function detalheAtual(): Det | null {
  const ultimo = S.det[S.det.length - 1]; if (ultimo) return ultimo;
  if (!mDuplo.matches) return null;
  if (S.tela === 'avulsas') { const c = comprasOrd(S.dados).find((x) => x.avulsa); return c ? { t: 'compra', id: c.id } : null; }
  if (S.tela === 'compras') { if (!S.dados.compras.length) return null; const c = filtrado().cs[0]; return c ? { t: 'compra', id: c.id } : null; }
  if (S.tela === 'precos') { if (!S.dados.compras.length) return null; const l = linhasPrecos().ls[0]; return l ? { t: 'produto', id: l.pid } : null; }
  return null;
}
export const atual = (x: Det) => { const at = mDuplo.matches && detalheAtual(); return at && at.t === x.t && at.id === x.id ? 'true' : undefined; };
export const abreLinha = (x: Det) => (e: React.MouseEvent<HTMLElement>) => { e.currentTarget.focus({ preventScroll: true }); irDetalhe(x, true); };

/** After a filter changes: says the new count and total, and keeps focus somewhere. */
export function aposFiltro() {
  if (S.mercado !== 'todos' && !mercadosUsados(S.dados).includes(S.mercado === 'sem' ? null : S.mercado)) S.mercado = 'todos';
  S.mes = null; emit();
  const { cs } = filtrado();
  anunciar(plural(cs.length, 'compra', 'compras') + ', ' + brl(resumo(cs.flatMap((c) => c.itens)).total));
  depois(() => { const a = document.activeElement; if (!a || a === document.body) focarTela($('#indice [data-k=fper]')); });
}

export const Seletor = ({ k, rotulo, valor, ops, mudar, extra = '' }: { k: string; rotulo: string; valor: string; ops: [string, string][]; mudar: (v: string) => void; extra?: string }) => (
  <span className={'sel' + extra}>
    <select data-k={k} aria-label={rotulo} value={valor} onChange={(e) => mudar(e.target.value)}>{ops.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
    <Icone n="baixo" />
  </span>
);

/** The market filter, back to all when that market no longer has purchases. */
export const mercadoEf = () => S.mercado !== 'todos' && !mercadosUsados(S.dados).includes(S.mercado === 'sem' ? null : S.mercado) ? 'todos' : S.mercado;
export const filtrado = () => filtrar(S.dados, S.periodo, mercadoEf());

export function Filtros() {
  const us = mercadosUsados(S.dados), merc = mercadoEf();
  return <>
    <div className={'filtros' + (us.length < 2 ? ' um' : '')}>
      <Seletor k="fper" rotulo="Período" valor={S.periodo} ops={(Object.keys(PERIODOS) as Periodo[]).map((k) => [k, PERIODOS[k][0]])} mudar={(v) => { S.periodo = v as Periodo; aposFiltro(); }} extra={S.periodo !== '3m' ? ' mudou' : ''} />
      {us.length > 1 && <Seletor k="fmer" rotulo="Mercado" valor={merc} ops={[['todos', 'Todos os mercados'], ...us.map((id): [string, string] => id ? [id, nomeMercado(S.dados, id)] : ['sem', 'Sem mercado'])]} mudar={(v) => { S.mercado = v; aposFiltro(); }} extra={merc !== 'todos' ? ' mudou' : ''} />}
    </div>
    {merc !== 'todos' && <div className="limpa-f"><button type="button" className="btn-txt" data-k="flimpa" onClick={() => { S.mercado = 'todos'; aposFiltro(); }}>Todos os mercados</button></div>}
  </>;
}

export const TelaVazia = ({ classe, titulo, texto }: { classe: 'colunas' | 'ponto'; titulo: string; texto: string }) => (
  <div className="vazio-tela">
    <span className={'espera ' + classe} aria-hidden="true">{classe === 'colunas' && <><i /><i /><i /></>}</span>
    <h2>{titulo}</h2><p>{texto}</p>
    <div className="fila">
      <button type="button" className="btn" data-k="v-lista" onClick={() => irPara('lista')}>Ir para a lista</button>
      {!noExemplo() && <button type="button" className="btn-2" data-k="v-ex" onClick={verExemplo}>Ver com dados de exemplo</button>}
    </div>
  </div>
);

export function NadaNoFiltro() {
  const m = mercadoEf(), n = m === 'todos' ? '' : m === 'sem' ? ' sem mercado' : ' no ' + nomeMercado(S.dados, m), p = PERIODOS[S.periodo][2];
  return <div className="vazio-tela"><h2>{'Nenhuma compra' + n + (p ? ' ' + p : '') + '.'}</h2>
    <div className="fila"><button type="button" className="btn" data-k="v-tudo" onClick={() => { S.periodo = 'tudo'; S.mercado = 'todos'; aposFiltro(); }}>Ver tudo</button></div></div>;
}
