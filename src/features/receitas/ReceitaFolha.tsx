// The recipe form: name, servings, ingredients one at a time (name, quantity, measure) and an optional method.
import { S, emit } from '@/app/store';
import { sair } from '@/app/navegacao';
import { Topo } from '@/app/FolhaHost';
import type { Rec } from '@/app/folhas';
import { Icone } from '@/shared/ui/Icon';
import { chaveDe, plural } from '@/shared/lib/format';
import { MEDIDAS, type Med } from '@/shared/lib/model';
import { sugestoes } from '@/features/lista/lib/anotacao';
import { MAX_PREPARO, NOME_MED, textoQuanto } from './lib/receita';
import { anotarIngrediente, cancelarLinha, editarIngrediente, folhaRec, mudouRec, salvarFolhaRec, tirarIngrediente } from './receitas';

/** Servings, from 1 to 99. */
export function Porcoes({ n, mudar, id }: { n: number; mudar: (n: number) => void; id: string }) {
  return (
    <div className="passo porcoes" id={id} role="group" aria-label="Porções">
      <button type="button" aria-label="Uma porção a menos" aria-disabled={n <= 1} onClick={() => { if (n > 1) mudar(n - 1); }}><Icone n="menos" /></button>
      <output aria-live="polite">{plural(n, 'porção', 'porções')}</output>
      <button type="button" aria-label="Uma porção a mais" aria-disabled={n >= 99} onClick={() => { if (n < 99) mudar(n + 1); }}><Icone n="mais" /></button>
    </div>
  );
}

export function ReceitaFolha({ f }: { f: Rec }) {
  const aoEnter = (e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); anotarIngrediente(); } };
  const usados = new Set(f.ings.map((i) => chaveDe(i.nome))), fora = new Set(S.dados.produtos.filter((p) => usados.has(p.chave)).map((p) => p.id));
  const dicas = f.editando ? [] : sugestoes(S.dados.produtos, f.linha.nome, fora), aGosto = f.linha.med === 'gosto';
  return <>
    <Topo titulo={f.id ? 'Editar receita' : 'Nova receita'} />
    <div className="folha-corpo" id="folha-corpo">
      <div className="cp" style={{ marginTop: 4 }}>
        <label htmlFor="rec-nome-c">Nome da receita</label>
        <input type="text" id="rec-nome-c" value={f.nome} maxLength={60} autoComplete="off" autoCapitalize="sentences" placeholder="Ex.: Bolo de cenoura" aria-invalid={f.erros.nome ? 'true' : undefined} aria-describedby="rec-e-nome"
          onChange={(e) => { const x = folhaRec(); x.nome = e.target.value; x.erros.nome = undefined; mudouRec(x); }} />
        <p className="msg-erro" id="rec-e-nome" role="alert" hidden={!f.erros.nome}>{f.erros.nome}</p>
      </div>
      <div className="cp"><span className="rot">Rende</span><Porcoes id="rec-porc" n={f.porcoes} mudar={(n) => { const x = folhaRec(); x.porcoes = n; mudouRec(x); }} /></div>
      <section className="cp" aria-labelledby="rec-h-ing">
        <h3 id="rec-h-ing">Ingredientes{f.ings.length > 0 && <span className="conta">{' ' + f.ings.length}</span>}</h3>
        {f.ings.length > 0 && <ul className="ings">{f.ings.map((i) => (
          <li key={i.id} data-ed={i.id === f.editando || undefined}>
            <button type="button" className="ing-b" aria-label={'Mudar ' + i.nome + ', ' + (textoQuanto(i.qtd, i.med) || 'sem quantidade')} onClick={() => editarIngrediente(i.id)}><b>{i.nome}</b><span>{textoQuanto(i.qtd, i.med)}</span></button>
            <button type="button" className="btn-icone" aria-label={'Tirar ' + i.nome} onClick={() => tirarIngrediente(i.id)}><Icone n="x" /></button>
          </li>))}</ul>}
        <div className="bloco ing-form" id="rec-linha">
          <label htmlFor="rec-ing">{f.editando ? 'Mudar ingrediente' : 'Ingrediente'}</label>
          <input type="text" id="rec-ing" value={f.linha.nome} maxLength={80} autoComplete="off" autoCapitalize="sentences" enterKeyHint="next" placeholder="Ex.: Farinha de trigo" aria-invalid={f.erros.ings || (f.erros.linha && !f.linha.nome.trim()) ? 'true' : undefined} aria-describedby="rec-e-linha" onKeyDown={aoEnter}
            onChange={(e) => { const x = folhaRec(); x.linha.nome = e.target.value; x.erros.linha = x.erros.ings = undefined; mudouRec(x); }} />
          {dicas.length > 0 && <div className="sugere" role="group" aria-label="Sugestões">{dicas.map((n) => <button key={n} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => { const x = folhaRec(); x.linha.nome = n; mudouRec(x); document.getElementById('rec-qtd')?.focus(); }}>{n}</button>)}</div>}
          <div className="ing-par">
            <div><label htmlFor="rec-qtd">Quantidade</label>
              <input type="text" id="rec-qtd" value={aGosto ? '' : f.linha.qtd} disabled={aGosto} maxLength={9} autoComplete="off" enterKeyHint="done" placeholder={aGosto ? '' : 'Ex.: 1/2'} aria-invalid={f.erros.linha && f.linha.nome.trim() ? 'true' : undefined} aria-describedby="rec-e-linha" onKeyDown={aoEnter}
                onChange={(e) => { const x = folhaRec(); x.linha.qtd = e.target.value; x.erros.linha = undefined; mudouRec(x); }} /></div>
            <div><label htmlFor="rec-med">Medida</label>
              <span className="sel"><select id="rec-med" value={f.linha.med} onChange={(e) => { const x = folhaRec(); x.linha.med = e.target.value as Med; x.erros.linha = undefined; mudouRec(x); }}>{MEDIDAS.map((m) => <option key={m} value={m}>{NOME_MED[m]}</option>)}</select><Icone n="baixo" /></span></div>
          </div>
          <p className="msg-erro" id="rec-e-linha" role="alert" hidden={!f.erros.linha && !f.erros.ings}>{f.erros.linha ?? f.erros.ings}</p>
          <div className="fila"><button type="button" className="btn-2" id="rec-add" onPointerDown={(e) => e.preventDefault()} onClick={() => anotarIngrediente()}>{f.editando ? 'Salvar ingrediente' : 'Adicionar ingrediente'}</button>
            {f.editando && <button type="button" className="btn-txt" onClick={cancelarLinha}>Cancelar</button>}</div>
        </div>
      </section>
      <div className="cp">
        <label htmlFor="rec-prep">Modo de preparo (opcional)</label>
        <textarea id="rec-prep" rows={6} maxLength={MAX_PREPARO} value={f.preparo} onChange={(e) => { const x = folhaRec(); x.preparo = e.target.value; mudouRec(x); }} />
      </div>
    </div>
    <div className="folha-pe" id="folha-pe">
      {f.pergunta ? <div className="pergunta" role="alert"><b>Salvar o que você escreveu?</b>
        <div className="fila"><button type="button" className="btn" onClick={() => { folhaRec().pergunta = false; emit(); void salvarFolhaRec(); }}>Salvar</button>
          <button type="button" className="btn-2" onClick={() => sair(folhaRec().depois ?? undefined)}>Descartar</button></div></div>
        : <>{f.erros.salvar && <p className="msg-erro" role="alert" style={{ margin: '0 0 8px' }}>{f.erros.salvar}</p>}
          <button type="button" className="btn largo" id="rec-salvar-f" onClick={() => void salvarFolhaRec()}>Salvar receita</button></>}
    </div>
  </>;
}
