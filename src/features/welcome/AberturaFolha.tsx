// F7, the opening: the slogan is the demonstration ("Anotou, pegou, riscou."). Also "Como funciona" in Ajustes.
import { S } from '@/app/store';
import { fechar, tentarFechar } from '@/app/navegacao';
import { Topo } from '@/app/FolhaHost';
import type { F7 } from '@/app/folhas';
import { Icone, Marca } from '@/shared/ui/Icon';
import { deixarExemplo, verExemplo } from './exemplo';

const Passo = ({ classe, palavra, texto }: { classe: string; palavra: string; texto: string }) => (
  <li className={classe}><span className="bola" aria-hidden="true"><Icone n="ok" /></span><div><b className="palavra"><span>{palavra}</span></b><p>{texto}</p></div></li>
);

export function AberturaFolha(_: { f: F7 }) {
  const f = S.folha as F7;
  return <>
    <Topo titulo="Riscaí" antes={<Marca classe="m28" />} apos={<p className="slogan-topo">Pegou? Riscaí.</p>} />
    <div className="folha-corpo" id="folha-corpo">
      <ol className="gesto">
        <Passo classe="g1" palavra="Anotou," texto="Escreva o que falta em casa." />
        <Passo classe="g2" palavra="pegou," texto="No mercado, toque no item." />
        <Passo classe="g3" palavra="riscou." texto="Feche a compra e veja quanto gastou e o que subiu de preço." />
      </ol>
    </div>
    <div className="folha-pe" id="folha-pe">
      <p>Sem cadastro. Tudo fica só neste aparelho.</p>
      {f.primeira ? <>
        <button type="button" className="btn-claro" id="f7-comecar" onClick={() => tentarFechar()}>Começar minha lista</button>
        <button type="button" className="btn-ex" id="f7-exemplo" onClick={() => fechar(verExemplo, false)}>Ver com dados de exemplo</button>
      </> : <button type="button" className="btn-claro" id="f7-entendi" onClick={() => tentarFechar()}>Entendi</button>}
    </div>
  </>;
}

export function SairFolha() {
  return <>
    <Topo titulo="Sair do exemplo?" />
    <div className="folha-corpo" id="folha-corpo"><p>Suas mudanças no exemplo não vão para a sua lista. Se voltar ao exemplo, elas continuam lá.</p></div>
    <div className="folha-pe" id="folha-pe">
      <div className="fila"><button type="button" className="btn" id="sair-sim" onClick={deixarExemplo}>Sair do exemplo</button><button type="button" className="btn-2" onClick={() => tentarFechar()}>Continuar no exemplo</button></div>
    </div>
  </>;
}
