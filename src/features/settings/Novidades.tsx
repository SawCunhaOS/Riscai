// Ajustes > Novidades, and the one-time notice after an update.
import { S, depois, emit } from '@/app/store';
import { $, abrir } from '@/app/navegacao';
import { Topo } from '@/app/FolhaHost';
import { Icone } from '@/shared/ui/Icon';
import { VERSOES, novidadeVista, temNovidade } from '@/shared/lib/changelog';
import { temDados } from '@/shared/lib/model';

export const abrirNovidades = (origem?: HTMLElement | null) => { novidadeVista(); abrir({ tipo: 'novidades' }, origem); };

export function NovidadesFolha() {
  return <>
    <Topo titulo="Novidades" />
    <div className="folha-corpo" id="folha-corpo">
      {VERSOES.map((v, i) => <section key={v.versao} className="versao">
        <h3>Versão {v.versao}{i === 0 && ' (atual)'}</h3><p className="apoio">{v.data}</p>
        <ul className="novidades">{v.itens.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>)}
    </div>
    <div className="folha-pe" id="folha-pe" />
  </>;
}

/** Shown once on the list after the app was updated, only to who already used it. */
export function FaixaNovidades() {
  if (S.modo !== 'proprio' || S.primeira || S.erroLeitura) return null;
  if (!temNovidade(!!S.dados.perfil || temDados(S.dados))) return null;
  return (
    <div className="grupo instalar faixa-nome" id="faixa-novidades">
      <span className="l1">O Riscaí foi atualizado para a versão {__APP_VERSION__}</span>
      <button type="button" className="btn-txt" data-k="novidades-ir" onClick={(e) => abrirNovidades(e.currentTarget)}>O que mudou</button>
      <button type="button" className="btn-icone" aria-label="Dispensar" data-k="novidades-x" onClick={() => { novidadeVista(); emit(); depois(() => $('#novo')?.focus()); }}><Icone n="x" /></button>
    </div>
  );
}
