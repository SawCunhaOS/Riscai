// The one <dialog> of the app and the sheet in it.
import type { ReactNode } from 'react';
import { S } from './store';
import { ligarDialogo, tentarFechar } from './navegacao';
import { Icone } from '@/shared/ui/Icon';
import { ItemFolha } from '@/features/item/ItemFolha';
import { FecharFolha } from '@/features/fechar/FecharFolha';
import { ListasPainel } from '@/features/listas/ListasPainel';
import { ReceitaFolha } from '@/features/receitas/ReceitaFolha';
import { CompartilharFolha, CompartilharReceita } from '@/features/compartilhar/CompartilharFolha';
import { ExportarFolha } from '@/features/exports/ExportarFolha';
import { ApagarFolha, ConteudoFolha, RestaurarFolha } from '@/features/exports/BackupFolhas';
import { NovidadesFolha } from '@/features/settings/Novidades';
import { AberturaFolha, SairFolha, VoceFolha } from '@/features/welcome/AberturaFolha';

export function Topo({ titulo, voltar, extra, antes, apos }: { titulo: string; voltar?: string | null; extra?: ReactNode; antes?: ReactNode; apos?: ReactNode }) {
  return (
    <div className={'folha-topo' + (voltar ? ' volta' : '')} id="folha-topo">
      {antes}
      {voltar && <button type="button" className="btn-icone" aria-label={voltar} onClick={() => tentarFechar()}><Icone n="volta" /></button>}
      <h2 id="folha-h" tabIndex={-1}>{titulo}</h2>
      {apos}{extra}
      <button type="button" className="btn-icone" aria-label="Fechar" onClick={() => tentarFechar()}><Icone n="x" /></button>
    </div>
  );
}

function Conteudo() {
  const f = S.folha;
  switch (f?.tipo) {
    case 'f1': return <ItemFolha f={f} />;
    case 'f2': return <FecharFolha f={f} />;
    case 'f3': return <><Topo titulo="Suas listas" /><div className="folha-corpo" id="folha-corpo"><ListasPainel /></div><div className="folha-pe" id="folha-pe" /></>;
    case 'f4': return f.receitaId ? <CompartilharReceita id={f.receitaId} /> : <CompartilharFolha />;
    case 'f5': return <ExportarFolha f={f} />;
    case 'f6': return <RestaurarFolha f={f} />;
    case 'f7': return <AberturaFolha f={f} />;
    case 'rec': return <ReceitaFolha f={f} />;
    case 'voce': return <VoceFolha f={f} />;
    case 'sair': return <SairFolha />;
    case 'apagar': return <ApagarFolha f={f} />;
    case 'conteudo': return <ConteudoFolha />;
    case 'novidades': return <NovidadesFolha />;
    default: return null;
  }
}

export function FolhaHost() {
  return <dialog id="folha" aria-labelledby="folha-h" ref={ligarDialogo}><Conteudo /></dialog>;
}
