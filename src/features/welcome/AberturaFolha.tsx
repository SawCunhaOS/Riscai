// F7, the opening, in steps: 1 what it is (the slogan is the demonstration, "Anotou, pegou, riscou."), 2 how to use,
// 3 the profile (first opening only). Also "Como funciona" in Ajustes (steps 1 and 2) and Ajustes > Você.
import type { KeyboardEvent } from 'react';
import { S, aplicar, anunciar, comDesfazer, depois, emit, porPrefs } from '@/app/store';
import { $, abrir, fechar, irPara, irPasso, tentarFechar } from '@/app/navegacao';
import { Topo } from '@/app/FolhaHost';
import type { F7, Voce } from '@/app/folhas';
import { Icone, Marca, type NomeIcone } from '@/shared/ui/Icon';
import { deixarExemplo } from './exemplo';
import { MAX_LISTA, MAX_MERCADO, MAX_NOME, cadastrar, erroNome, mudarPerfil, nomeCurto, nomeMercadoHabitual } from './lib/perfil';

const Passo = ({ classe, palavra, texto }: { classe: string; palavra: string; texto: string }) => (
  <li className={classe}><span className="bola" aria-hidden="true"><Icone n="ok" /></span><div><b className="palavra"><span>{palavra}</span></b><p>{texto}</p></div></li>
);

const USO: { ic: NomeIcone | 'bola'; t: string; s: string }[] = [
  { ic: 'lista', t: 'Em casa, anote o que falta.', s: 'Uma lista para o mês, outra para a feira.' },
  { ic: 'bola', t: 'No mercado, toque no item.', s: 'Ele fica riscado e vai para o carrinho.' },
  { ic: 'compras', t: 'Feche a compra com o mercado.', s: 'Compras e Preços mostram quanto gastou e o que subiu.' },
  { ic: 'avulsas', t: 'Comprou sem lista?', s: 'O pão, o gás: registre em Avulsas.' },
];

function ComoUsa() {
  return (
    <div className="passo-c">
      <h2 id="folha-h" tabIndex={-1}>Como usar</h2>
      <ul className="uso">
        {USO.map((u) => <li key={u.t}>
          <span className={'uso-ic' + (u.ic === 'bola' ? ' cheia' : '')} aria-hidden="true"><Icone n={u.ic === 'bola' ? 'ok' : u.ic} /></span>
          <span><b>{u.t}</b><span>{u.s}</span></span>
        </li>)}
      </ul>
    </div>
  );
}

/** Enter on a field goes to the next one; on the last, it sends the form. */
const enterAvanca = (proximo: string | null, enviar: () => void, validar?: () => boolean) => (e: KeyboardEvent<HTMLInputElement>) => {
  if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
  e.preventDefault();
  if (validar && !validar()) return;
  if (proximo) $(proximo)?.focus(); else enviar();
};

/** Name and usual market fields, shared by the opening and Ajustes > Você. */
function CamposPerfil({ p, enviar, comLista }: { p: string; enviar: () => void; comLista: boolean }) {
  const f = S.folha as F7 | Voce;
  const mudar = (k: 'nome' | 'lista' | 'mercado', v: string) => { Object.assign(f, { [k]: v }); if (k === 'nome' && f.erro) f.erro = ''; emit(); };
  const nomeOk = () => { f.erro = erroNome(f.nome); emit(); if (f.erro) depois(() => $('#' + p + '-nome')?.focus()); return !f.erro; };
  return <>
    <div className="cp">
      <label htmlFor={p + '-nome'}>Seu nome</label>
      <input type="text" id={p + '-nome'} value={f.nome} maxLength={MAX_NOME} autoComplete="given-name" autoCapitalize="words" enterKeyHint="next" spellCheck={false}
        aria-required="true" aria-invalid={f.erro ? 'true' : undefined} aria-describedby={f.erro ? p + '-erro' : undefined}
        onChange={(e) => mudar('nome', e.target.value)} onKeyDown={enterAvanca(comLista ? '#' + p + '-lista' : '#' + p + '-mercado', enviar, nomeOk)} />
      {f.erro && <p className="msg-erro" id={p + '-erro'}>{f.erro}</p>}
    </div>
    {comLista && 'lista' in f && <div className="cp">
      <label htmlFor={p + '-lista'}>Nome da primeira lista <span className="opc">(opcional)</span></label>
      <input type="text" id={p + '-lista'} value={f.lista} maxLength={MAX_LISTA} autoComplete="off" autoCapitalize="sentences" enterKeyHint="next"
        onChange={(e) => mudar('lista', e.target.value)} onKeyDown={enterAvanca('#' + p + '-mercado', enviar)} />
    </div>}
    <div className="cp">
      <label htmlFor={p + '-mercado'}>Mercado onde costuma ir <span className="opc">(opcional)</span></label>
      <input type="text" id={p + '-mercado'} value={f.mercado} maxLength={MAX_MERCADO} autoComplete="off" autoCapitalize="words" enterKeyHint="done" placeholder="Ex.: Mercado do bairro"
        onChange={(e) => mudar('mercado', e.target.value)} onKeyDown={enterAvanca(null, enviar)} />
    </div>
  </>;
}

/* a double tap on "Próximo" must not fall on the button of the next step, which shows up in the same place */
let passoEm = 0;
const cedo = () => Date.now() - passoEm < 350;
const avancar = (n: 2 | 3) => { if (cedo()) return; passoEm = Date.now(); irPasso(n); };

async function concluir() {
  const f = S.folha; if (f?.tipo !== 'f7' || cedo()) return;
  f.erro = erroNome(f.nome); f.falhou = false;
  if (f.erro) { emit(); depois(() => $('#f7-nome')?.focus()); return; }
  const c = { nome: f.nome, lista: f.lista, mercado: f.mercado };
  if (!await aplicar((d) => { cadastrar(d, c); }, { calado: true })) { f.falhou = true; emit(); return; }
  porPrefs({ faixaNome: 'vista' });
  fechar(() => depois(() => $('#novo')?.focus()), false);
  anunciar('Oi, ' + nomeCurto(c.nome) + '. Sua lista está pronta.', 400);
}

function Cadastro({ f }: { f: F7 }) {
  return (
    <form className="passo-c" id="f7-form" noValidate onSubmit={(e) => { e.preventDefault(); void concluir(); }}>
      <h2 id="folha-h" tabIndex={-1}>Seu cadastro</h2>
      <p className="apoio">Só o nome é obrigatório. Sem conta e sem senha. Tudo fica só neste aparelho.</p>
      <CamposPerfil p="f7" enviar={() => void concluir()} comLista />
      {f.falhou && <p className="msg-erro" role="alert">Não deu para salvar. Tente de novo.</p>}
    </form>
  );
}

const TITULOS = ['', 'O que é', 'Como usar', 'Seu cadastro'];
function Indicador({ passo, total }: { passo: number; total: number }) {
  return (
    <div className="passos">
      <ol aria-label={'Passo ' + passo + ' de ' + total}>
        {Array.from({ length: total }, (_, k) => <li key={k} aria-current={k + 1 === passo ? 'step' : undefined}><span className="oculto">{TITULOS[k + 1]}</span></li>)}
      </ol>
      <span aria-hidden="true">{passo + ' de ' + total}</span>
    </div>
  );
}

export function AberturaFolha(_: { f: F7 }) {
  const f = S.folha as F7, total = f.primeira ? 3 : 2, ultimo = f.passo === total;
  const primario = f.passo === 3 ? <button key="comecar" type="submit" form="f7-form" className="btn-claro" id="f7-comecar">Começar minha lista</button>
    : ultimo ? <button type="button" className="btn-claro" id="f7-entendi" onClick={() => { if (!cedo()) tentarFechar(); }}>Entendi</button>
      : <button type="button" className="btn-claro" id="f7-proximo" onClick={() => avancar(f.passo + 1 as 2 | 3)}>Próximo</button>;
  return <>
    <div className="folha-topo" id="folha-topo">
      <Marca classe="m28" />
      {f.passo === 1 ? <h2 id="folha-h" tabIndex={-1}>Riscaí</h2> : <p className="nome-app">Riscaí</p>}
      <p className="slogan-topo">Pegou? Riscaí.</p>
      {!f.primeira && <button type="button" className="btn-icone" aria-label="Fechar" onClick={() => tentarFechar()}><Icone n="x" /></button>}
    </div>
    <div className="folha-corpo" id="folha-corpo" data-passo={f.passo}>
      {/* the demonstration: step 1 on phone and tablet; on a computer it stays on the left of every step */}
      <ol className="gesto" aria-hidden={f.passo > 1 ? 'true' : undefined}>
        <Passo classe="g1" palavra="Anotou," texto="Escreva o que falta em casa." />
        <Passo classe="g2" palavra="pegou," texto="No mercado, toque no item." />
        <Passo classe="g3" palavra="riscou." texto="Feche a compra e veja quanto gastou e o que subiu de preço." />
      </ol>
      {f.passo === 2 && <ComoUsa />}
      {f.passo === 3 && <Cadastro f={f} />}
    </div>
    <div className="folha-pe" id="folha-pe">
      {f.passo === 1 && <p className="o-que-e">Sua lista de compras do mercado, do jeito que você já faz no papel.</p>}
      <Indicador passo={f.passo} total={total} />
      {primario}
      {f.passo > 1 && <button type="button" className="btn-ex" id="f7-voltar" onClick={() => irPasso(f.passo - 1 as 1 | 2)}>Voltar</button>}
    </div>
  </>;
}

/* ---------- Ajustes > Você ---------- */
export const abrirVoce = (origem?: HTMLElement | null, foco: 'nome' | 'mercado' = 'nome') => tentarFechar(() => {
  abrir({ tipo: 'voce', nome: S.dados.perfil?.nome ?? '', mercado: nomeMercadoHabitual(S.dados), erro: '' }, origem);
  if (foco === 'mercado') depois(() => $('#voce-mercado')?.focus());
});

async function salvarVoce() {
  const f = S.folha; if (f?.tipo !== 'voce') return;
  f.erro = erroNome(f.nome); f.falhou = false;
  if (f.erro) { emit(); depois(() => $('#voce-nome')?.focus()); return; }
  const p = { nome: f.nome, mercado: f.mercado };
  porPrefs({ faixaNome: 'vista' });
  if (!await comDesfazer('Seu nome e mercado foram salvos.', (d) => { mudarPerfil(d, p); }, { calado: true })) { f.falhou = true; emit(); return; }
  if (S.folha?.tipo === 'voce') fechar();
}

export function VoceFolha(_: { f: Voce }) {
  const f = S.folha as Voce;
  return <>
    <Topo titulo="Você" />
    <form className="folha-corpo" id="folha-corpo" noValidate onSubmit={(e) => { e.preventDefault(); void salvarVoce(); }}>
      <p className="apoio">Seu nome aparece na lista e em quem recebe uma lista sua. O mercado já vem escolhido ao fechar uma compra nova.</p>
      <CamposPerfil p="voce" enviar={() => void salvarVoce()} comLista={false} />
      {f.falhou && <p className="msg-erro" role="alert">Não deu para salvar. Tente de novo.</p>}
    </form>
    <div className="folha-pe" id="folha-pe">
      <div className="fila"><button type="button" className="btn" id="voce-salvar" onClick={() => void salvarVoce()}>Salvar</button><button type="button" className="btn-2" onClick={() => tentarFechar()}>Cancelar</button></div>
    </div>
  </>;
}

/** Own data saved before the profile existed: asked once, never forced. */
export function FaixaNome() {
  if (S.modo !== 'proprio' || S.dados.perfil || S.primeira || S.erroLeitura || S.prefs.faixaNome) return null;
  const some = () => porPrefs({ faixaNome: 'vista' });
  return (
    <div className="grupo instalar faixa-nome" id="faixa-nome">
      <span className="l1">Como você quer ser chamado?</span>
      <button type="button" className="btn-txt" data-k="nome-ir" onClick={() => { some(); irPara('ajustes'); depois(() => abrirVoce($('#aj-voce'))); }}>Dizer meu nome</button>
      <button type="button" className="btn-icone" aria-label="Dispensar" data-k="nome-x" onClick={() => { some(); emit(); depois(() => $('#novo')?.focus()); }}><Icone n="x" /></button>
    </div>
  );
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
