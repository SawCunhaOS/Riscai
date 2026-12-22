// Preços: one row per item, with how much was bought, a mini chart, the last price and how it changed.
import { S, anunciar, depois, emit } from '@/app/store';
import { $ } from '@/app/navegacao';
import { FaixaCel } from '@/app/Layout';
import { Icone } from '@/shared/ui/Icon';
import { limpo, plural, chaveDe } from '@/shared/lib/format';
import { produto } from '@/shared/lib/model';
import { miniDesenho, type LinhaPreco } from '@/features/precos/lib/precos';
import { ORDENS, linhasPrecos, type Ordem } from '@/features/precos/linhas';
import { Cab, Filtros, NadaNoFiltro, Seletor, TelaVazia, abreLinha, aposFiltro, atual } from './comum';

function Mini({ l }: { l: LinhaPreco }) {
  const m = miniDesenho(l.mini);
  return <span className={'mini ' + l.classe} aria-hidden="true">{m && <><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d={m.d} /></svg><i style={{ top: m.topo.toFixed(1) + '%' }} /></>}</span>;
}

export function PrecosPage() {
  if (!S.dados.compras.length) return <><Cab titulo="Preços" /><FaixaCel /><TelaVazia classe="ponto" titulo="Aqui você vê o que subiu." texto="A comparação começa na segunda compra do mesmo item." /></>;
  const { cs, todos, temBusca, q, linhasP, ls, ordem } = linhasPrecos();
  const limparBusca = () => { S.busca = ''; emit(); depois(() => $('#busca')?.focus()); };
  const buscar = temBusca && <div className="busca">
    <Icone n="busca" />
    <input type="search" data-k="busca" id="busca" aria-label="Buscar item" placeholder="Buscar item" autoComplete="off" enterKeyHint="search" value={S.busca}
      onChange={(e) => { S.busca = e.target.value; emit(); depois(() => anunciar(plural(document.querySelectorAll('#indice .linha-preco').length, 'item', 'itens'), 500)); }}
      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
    {S.busca && <button type="button" className="btn-icone" aria-label="Limpar busca" data-k="busca-x" onClick={limparBusca}><Icone n="x" /></button>}
  </div>;
  let corpo;
  if (!cs.length && !q) corpo = <NadaNoFiltro />;
  else if (!ls.length) {
    const fora = [...todos].map((id) => produto(S.dados, id)).find((p) => chaveDe(p.nome).includes(q));
    corpo = <div className="vazio-tela"><h2>{fora ? fora.nome + ' aparece em outro período ou mercado.' : 'Você ainda não comprou ' + limpo(S.busca) + '.'}</h2>
      <div className="fila">{fora
        ? <button type="button" className="btn" data-k="v-tudo" onClick={() => { S.periodo = 'tudo'; S.mercado = 'todos'; aposFiltro(); }}>Ver tudo</button>
        : <button type="button" className="btn-2" data-k="v-busca" onClick={limparBusca}>Limpar busca</button>}</div></div>;
  } else corpo = <>
    <div className="tit-grupo ordena"><h2>{plural(ls.length, 'item', 'itens')}</h2>
      <span className="ordem"><span aria-hidden="true">Ordem:</span>
        <Seletor k="fordem" rotulo="Ordem" valor={ordem} ops={Object.entries(ORDENS)} mudar={(v) => { S.ordem = v as Ordem; emit(); anunciar('Ordem: ' + ORDENS[v as Ordem]); }} extra=" leve" /></span></div>
    {!linhasP.some((l) => l.va.tipo !== 'nenhuma') && <p className="nota">A variação aparece quando um item tiver preço confirmado em duas compras.</p>}
    <div className="grupo">
      <div className="cabeca-p" aria-hidden="true">{['Item', 'Você comprou', 'Preço no tempo', 'Último preço', 'Variação'].map((t) => <span key={t}>{t}</span>)}</div>
      {ls.map((l) => { const x = { t: 'produto' as const, id: l.pid };
        return <button key={l.pid} type="button" className="linha-preco" data-k={'item-' + l.pid} aria-label={l.nomeAc} aria-current={atual(x)} onClick={abreLinha(x)}>
          <span className="l1"><b>{l.nome}</b><small className="q-baixo">{l.qtd + ' em ' + plural(l.n, 'compra', 'compras')}</small></span>
          <span className="q-col">{l.qtd}<small>{plural(l.n, 'compra', 'compras')}</small></span>
          <Mini l={l} />
          <span className="pv"><span className={'p' + (l.preco.length > 11 ? ' longo' : '')}>{l.preco}</span><span className={'var ' + l.classe}>{l.curto}</span></span>
          <span className="v-col"><span className={'var ' + l.classe}>{l.curto}</span>{l.dif && <small>{l.dif}</small>}</span>
        </button>; })}
    </div>
  </>;
  return <><Cab titulo="Preços" /><FaixaCel />{buscar}<Filtros />{corpo}</>;
}
