// The list screen: title (switch list), field to write down, "A comprar", "Não encontrados", "No carrinho" and the cart total.
import { S, grupoVisual } from '@/app/store';
import { abrir, mTablet, tentarFechar } from '@/app/navegacao';
import { qualAviso } from '@/app/Avisos';
import { Faixa } from '@/app/Layout';
import { Icone, Marca } from '@/shared/ui/Icon';
import { brl, plural } from '@/shared/lib/format';
import { ehEstimado, resumo, textoMeta, textoPreco, textoQtd, textoResumo, totalItem } from '@/shared/lib/calc';
import { comprasOrd, itensDe, lista, nomeItem, produto, type Item, type Status } from '@/shared/lib/model';
import { abrirF1 } from '@/features/item/item';
import { abrirF2 } from '@/features/fechar/fechar';
import { FaixaNome } from '@/features/welcome/AberturaFolha';
import { FaixaNovidades } from '@/features/settings/Novidades';
import { nomeCurto } from '@/features/welcome/lib/perfil';
import { pedeJaContado, textoPede } from '@/features/receitas/lib/receita';
import { lerQtd, sugestoes } from './lib/anotacao';
import { adicionar, alternar, limparListasUI, linhas, mudarCampo, textoCampo } from './lista';

export function CabLista() {
  const l = lista(S.dados);
  return (
    <div id="cab-lista" className="so-lista">
      <Marca classe="m28" />
      <div className="titulo" id="titulo">
        <h1>
          <button type="button" className="nome-lista" data-k="nome" aria-label={l.nome + ', trocar de lista'} aria-haspopup="dialog" onClick={(e) => { limparListasUI(); abrir({ tipo: 'f3' }, e.currentTarget); }}>
            <span>{l.nome}</span><Icone n="baixo" />
          </button>
          <span className="nome-fixo">{l.nome}</span>
        </h1>
      </div>
      <button className="btn-icone" id="b-compartilhar" type="button" aria-label="Compartilhar lista" onClick={(e) => { const o = e.currentTarget; tentarFechar(() => abrir({ tipo: 'f4' }, o)); }}>
        <Icone n="enviar" /><span className="rotulo-largo">Compartilhar</span>
      </button>
    </div>
  );
}

/** Names already used, while typing; a typed quantity goes along ("2 lei" and Leite: two). */
function Sugestoes({ texto }: { texto: string }) {
  const nomes = sugestoes(S.dados.produtos, texto, new Set(itensDe(S.dados).map((i) => i.produtoId))), { qtd } = lerQtd(texto);
  if (!nomes.length) return null;
  return <div className="sugere" role="group" aria-label="Sugestões">{nomes.map((n) => <button key={n} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => void adicionar((qtd ? qtd + ' ' : '') + n)}><Icone n="mais" />{n}</button>)}</div>;
}

export function Campo() {
  return (
    <div id="campo" className="so-lista">
      <label className="oculto" htmlFor="novo">Anotar item</label>
      <input id="novo" type="text" placeholder="Anotar item" autoComplete="off" autoCapitalize="sentences" enterKeyHint="done" maxLength={80}
        value={textoCampo()} onChange={(e) => mudarCampo(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); void adicionar(e.currentTarget.value); } }} />
      {/* without preventDefault the tap takes focus from the field and the keyboard blinks at every item */}
      <button className="btn" id="b-adicionar" type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => void adicionar(textoCampo())}>Adicionar</button>
      <Sugestoes texto={textoCampo()} />
    </div>
  );
}

function Linha({ i }: { i: Item }) {
  const nome = nomeItem(S.dados, i), pego = i.status === 'carrinho', umSo = i.modo === 'un' && i.qtdUn === 1 && !i.emb, pede = pedeJaContado(i) ? '' : textoPede(i.pede);
  return (
    <li className={'linha' + (pego ? ' pego' : '')} data-id={i.id} ref={(el) => { if (el) linhas.set(i.id, el); }}>
      <label className="marcar">
        <input type="checkbox" checked={pego} aria-label={nome + ', ' + textoQtd(i) + (pede ? ', ' + pede : '')} onChange={() => void alternar(i.id)} />
        <span className="bola"><Icone n="ok" /></span>
        <span className="txts" aria-hidden="true"><span className="nome"><span>{nome}</span></span>{!umSo && <span className="meta">{textoMeta(i)}</span>}{pede && <span className="meta pede">{pede}</span>}</span>
      </label>
      <button type="button" className={'preco' + (i.preco == null ? ' sem' : ehEstimado(i) ? ' est' : '')}
        aria-label={i.preco == null ? (pego ? 'Pôr preço em ' : 'Preço e quantidade de ') + nome : 'Editar ' + nome + ', ' + (ehEstimado(i) ? 'estimado ' : '') + brl(totalItem(i) ?? 0)}
        onClick={(e) => abrirF1({ tipo: 'item', id: i.id }, e.currentTarget)}><span>{i.preco == null && !pego ? 'Preço' : textoPreco(i)}</span></button>
    </li>
  );
}

const Conta = ({ n }: { n: number }) => n > 0 ? <span className="conta">{' ' + n}</span> : null;

export function Rolagem() {
  const its = itensDe(S.dados).sort((a, b) => a.ordem - b.ordem);
  const grupos: Record<Status, Item[]> = { pendente: [], nao_encontrado: [], carrinho: [] };
  its.forEach((i) => grupos[grupoVisual(i)].push(i));
  grupos.carrinho.sort((a, b) => (b.marcadoEm ?? 0) - (a.marcadoEm ?? 0));
  const vivos = new Set(its.map((i) => i.id));
  for (const id of [...linhas.keys()]) if (!vivos.has(id)) linhas.delete(id);
  const noCar = its.some((i) => i.status === 'carrinho'), cel = !mTablet.matches, aviso = qualAviso() != null;
  return (
    <main id="rolagem" className="so-lista">
      <div id="faixa-lista">{cel && !aviso && <Faixa />}</div>
      <section id="colA">
        <FaixaNome />
        <FaixaNovidades />
        <div className="grupo-topo"><h2 id="h-comprar">A comprar<Conta n={its.filter((i) => i.status === 'pendente').length} /></h2><span className="selo" id="selo" hidden={!(S.modo === 'exemplo' && cel && aviso)}>Dados de exemplo</span></div>
        <div id="vazioA"><Vazio its={its} pend={grupos.pendente.length} ne={grupos.nao_encontrado.length} noCar={noCar} /></div>
        <ul className="linhas" id="g-pendente" aria-labelledby="h-comprar">{grupos.pendente.map((i) => <Linha key={i.id} i={i} />)}</ul>
        {its.length > 0 && !noCar && <Repor its={its} />}
        <div id="blocoNE" hidden={!grupos.nao_encontrado.length}>
          <div className="grupo-topo"><h2 id="h-ne">Não encontrados</h2></div>
          <ul className="linhas" id="g-nao_encontrado" aria-labelledby="h-ne">{grupos.nao_encontrado.map((i) => <Linha key={i.id} i={i} />)}</ul>
        </div>
      </section>
      <section id="colB">
        <div className="grupo-topo"><h2 id="h-carrinho">No carrinho<Conta n={its.filter((i) => i.status === 'carrinho').length} /></h2></div>
        <p id="vazioB" className="apoio">Toque em um item para riscar. Ele vem para cá.</p>
        <ul className="linhas" id="g-carrinho" aria-labelledby="h-carrinho">{grupos.carrinho.map((i) => <Linha key={i.id} i={i} />)}</ul>
      </section>
    </main>
  );
}

/** Bought before and not on the list, latest first. Stays while the list is being made; in the store (cart in use) it leaves. */
function Repor({ its }: { its: Item[] }) {
  const vistos = new Set(its.map((i) => i.produtoId)), repor = comprasOrd(S.dados).flatMap((c) => c.itens).filter((i) => !vistos.has(i.produtoId) && !!vistos.add(i.produtoId)).slice(0, 8);
  if (!repor.length) return null;
  return <div className={'repor' + (its.length ? ' na-lista' : '')}><p className="apoio">Repor o que você já comprou</p>
    <div className="fila">{repor.map((i) => { const n = produto(S.dados, i.produtoId).nome; return <button key={i.produtoId} type="button" onClick={() => void adicionar(n, false)}><Icone n="mais" />{n}</button>; })}</div></div>;
}

function Vazio({ its, pend, ne, noCar }: { its: Item[]; pend: number; ne: number; noCar: boolean }) {
  if (!its.length) {
    return (
      <div className="vazio inicio">
        <span className="bola" aria-hidden="true" />
        <b>{S.dados.compras.length ? 'Lista vazia.' : (S.dados.perfil ? 'Oi, ' + nomeCurto(S.dados.perfil.nome) + '. ' : '') + 'Sua lista está pronta.'}</b>
        <p>Anote o que falta em casa. No mercado, toque no item para riscar.</p>
        <Repor its={its} />
      </div>);
  }
  if (!pend) return <div className="vazio">{noCar && !ne ? <><b>Tudo no carrinho</b><p>Confira o total e feche a compra.</p></> : <p>Nada mais por aqui.</p>}</div>;
  return null;
}

export function Total() {
  const car = itensDe(S.dados).filter((i) => i.status === 'carrinho'), r = resumo(car);
  const nada = car.length > 0 && r.semPreco === car.length; // R$ 0,00 would look free
  return (
    <div id="total" className="so-lista">
      <div className="tot-txt">
        <strong id="tot-valor">{nada ? plural(car.length, 'item', 'itens') : brl(r.total)}</strong>
        <span id="tot-apoio">{nada ? 'sem preço ainda' : car.length ? textoResumo(r) || plural(car.length, 'item', 'itens') : 'Carrinho vazio'}</span>
      </div>
      <button type="button" id="b-fechar" onClick={(e) => abrirF2(e.currentTarget)}>Fechar compra</button>
    </div>
  );
}
