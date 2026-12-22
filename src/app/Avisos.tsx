// One notice at a time, the most serious first: unreadable data, a failed save, storage refused, an old open purchase, offline.
import { S, aplicar, carregar, comDesfazer, emit, gravarRasc, tentarSalvarDeNovo } from './store';
import { irPara } from './navegacao';
import { plural, dataCurta, hoje } from '@/shared/lib/format';
import { itensDe, lista } from '@/shared/lib/model';
import { abrirF2 } from '@/features/fechar/fechar';

export type QualAviso = 'leitura' | 'salvar' | 'cofre' | 'aberta' | 'offline' | null;
export function qualAviso(): QualAviso {
  const l = lista(S.dados), n = itensDe(S.dados).filter((i) => i.status === 'carrinho').length, ab = l.compraAberta;
  if (S.erroLeitura) return S.tela !== 'ajustes' ? 'leitura' : null;
  if (S.erroSalvar) return 'salvar';
  if (!S.cofreOk) return 'cofre';
  if (S.tela === 'lista' && ab && n && ab.data !== hoje() && ab.avisoVistoEm !== hoje()) return 'aberta';
  if (!S.online) return 'offline';
  return null;
}

const Tentar = ({ t, k, f }: { t: string; k: string; f: (el: HTMLButtonElement) => void }) => <button type="button" className="btn-txt" data-k={k} onClick={(e) => f(e.currentTarget)}>{t}</button>;

export function Avisos() {
  const a = qualAviso();
  if (a === 'leitura') return (
    <div className="aviso ruim" role="alert">Não deu para ler suas listas. Nada foi apagado.
      <div className="fila"><Tentar t="Tentar de novo" k="av-ler" f={() => { carregar(); emit(); }} /><Tentar t="Ver o que fazer" k="av-aj" f={() => irPara('ajustes')} /></div>
    </div>);
  if (a === 'salvar') return (
    <div className="aviso ruim" role="alert">Não deu para salvar. A última mudança não valeu.
      <div className="fila"><Tentar t="Tentar de novo" k="av-salvar" f={() => S.erroSalvar?.tentar()} /></div>
    </div>);
  if (a === 'cofre') return (
    <div className="aviso">Este aparelho não está deixando salvar. Se fechar o app, a lista se perde.
      <div className="fila"><Tentar t="Tentar de novo" k="av-mem" f={() => void tentarSalvarDeNovo()} /></div>
    </div>);
  if (a === 'aberta') {
    const l = lista(S.dados), n = itensDe(S.dados).filter((i) => i.status === 'carrinho').length;
    return (
      <div className="aviso" id="aviso-aberta">
        {S.confDesmarcar ? <>
          <span>{'Desmarcar ' + plural(n, 'item', 'itens') + '? Quantidades e preços ficam na lista.'}</span>
          <div className="fila">
            <Tentar t="Desmarcar" k="av1" f={() => {
              S.confDesmarcar = false; S.assentando.clear(); delete S.rasc.f2[l.id]; gravarRasc();
              void comDesfazer('Tudo de volta em A comprar.', (d) => { const L = lista(d); itensDe(d, L.id).forEach((i) => { if (i.status === 'carrinho') { i.status = 'pendente'; delete i.marcadoEm; } }); L.compraAberta = null; });
            }} />
            <Tentar t="Cancelar" k="av2" f={() => { S.confDesmarcar = false; emit(); }} />
          </div>
        </> : <>
          <span>{'Compra de ' + dataCurta(l.compraAberta!.data) + ' ainda aberta, ' + plural(n, 'item', 'itens') + ' no carrinho.'}</span>
          <div className="fila">
            <Tentar t="Fechar com essa data" k="av0" f={(el) => abrirF2(el)} />
            <Tentar t="Continuar" k="av2" f={() => void aplicar((d) => { lista(d).compraAberta!.avisoVistoEm = hoje(); }, { leve: true })} />
            <Tentar t="Desmarcar tudo" k="av1" f={() => { S.confDesmarcar = true; emit(); }} />
          </div>
        </>}
      </div>);
  }
  if (a === 'offline') return <div className="aviso">Sem internet. Sua lista continua salva neste aparelho.</div>;
  return null;
}
