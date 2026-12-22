// F2: market, date, prices to check, what stays on the list; the purple bar with the total and "Fechar compra".
import { useEffect } from 'react';
import { S, avisar } from '@/app/store';
import { fechar } from '@/app/navegacao';
import { Topo } from '@/app/FolhaHost';
import type { F2 } from '@/app/folhas';
import { brl, dataLonga, hoje, plural } from '@/shared/lib/format';
import { ehEstimado, resumo, textoPreco, textoResumo, tudoSemPreco } from '@/shared/lib/calc';
import { itensDe, nomeItem } from '@/shared/lib/model';
import { abrirF1 } from '@/features/item/item';
import { CampoData, SeletorMercado } from './Campos';
import { confirmarEstimados, fecharCompra, mudouF2 } from './fechar';

const folha = () => S.folha as F2;

export function FecharFolha(_: { f: F2 }) {
  const f = folha(), its = itensDe(S.dados), car = its.filter((i) => i.status === 'carrinho'), resto = its.filter((i) => i.status !== 'carrinho').sort((a, b) => a.ordem - b.ordem), r = resumo(car);
  const vazio = !car.length;
  // the cart emptied (another tab, Undo): nothing left to close
  useEffect(() => { if (vazio && S.folha?.tipo === 'f2') { fechar(); avisar('Marque pelo menos um item para fechar a compra.'); } }, [vazio]);
  if (vazio) return null;
  const duv = car.filter((i) => i.preco == null || ehEstimado(i)).sort((a, b) => a.ordem - b.ordem);
  const mudou = () => mudouF2(folha());
  return <>
    <Topo titulo="Fechar compra" />
    <div className="folha-corpo" id="folha-corpo">
      {f.retomado && <p className="apoio" id="f2-retomado">Continuando o fechamento de antes.</p>}
      <SeletorMercado s={folha} prefixo="f2" mudou={mudou} />
      <CampoData s={folha} id="f2-data" mudou={mudou} />
      {f.data && f.data < hoje() && <p className="apoio" style={{ marginTop: 6 }}>{'Compra de ' + dataLonga(f.data) + ', não de hoje.'}</p>}
      {duv.length > 0 && <div className="cp">
        <span className="rot">Preços para conferir</span>
        {duv.map((i) => <button key={i.id} type="button" className="duvida" data-k={'duv' + i.id} onClick={() => abrirF1({ tipo: 'item', id: i.id }, null, { volta: 'f2', f2: folha() })}>
          <span>{nomeItem(S.dados, i)}</span><span className="v"><u>{textoPreco(i)}</u></span></button>)}
        {r.estimados > 0 && <button type="button" className="btn-2" style={{ marginTop: 4 }} onClick={() => void confirmarEstimados()}>{r.estimados === 1 ? 'O estimado está certo' : 'Os estimados estão certos'}</button>}
      </div>}
      {resto.length > 0 && <div className="cp">
        <span className="rot">O que faltou continua na lista</span>
        {resto.map((i) => <label key={i.id} className="fica">
          <input type="checkbox" data-k={'r' + i.id} checked={!f.tirar.has(i.id)} onChange={(e) => { const x = folha(); if (e.target.checked) x.tirar.delete(i.id); else x.tirar.add(i.id); mudou(); }} />
          <span>{nomeItem(S.dados, i)}</span><span className="st">{f.tirar.has(i.id) ? 'sai da lista' : ''}</span>
        </label>)}
      </div>}
    </div>
    <div className="folha-pe pe-barra" id="folha-pe">
      {f.erro && <p className="msg" role="alert">Não deu para salvar. O carrinho continua igual.</p>}
      <div className="pe-lin">
        <div className="tot-txt"><strong id="f2-total">{tudoSemPreco(car) ? plural(car.length, 'item', 'itens') : brl(r.total)}</strong><span>{tudoSemPreco(car) ? 'sem preço' : textoResumo(r) || plural(car.length, 'item', 'itens')}</span></div>
        <button type="button" id="f2-ok" data-k="f2ok" onClick={() => void fecharCompra()}>{f.erro ? 'Tentar de novo' : 'Fechar compra'}</button>
      </div>
    </div>
  </>;
}
