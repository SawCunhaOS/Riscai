// Ajustes: theme, install, data (export, backup, restore), help, about and privacy, "Apagar tudo".
import type { ReactNode } from 'react';
import { S, depois, noExemplo } from '@/app/store';
import { $, abrir, tentarFechar } from '@/app/navegacao';
import { FaixaCel } from '@/app/Layout';
import { Icone, Marca } from '@/shared/ui/Icon';
import { dataHora } from '@/shared/lib/format';
import { temDados } from '@/shared/lib/model';
import { TEMAS, mudarTema, type Tema } from '@/features/settings/tema';
import { instalar, situacaoInstalar } from '@/features/install/install';
import { backupDosAjustes } from '@/features/exports/BackupFolhas';
import { abrirF7, sairDoExemplo, verExemplo } from '@/features/welcome/exemplo';
import { abrirVoce } from '@/features/welcome/AberturaFolha';
import { nomeMercadoHabitual } from '@/features/welcome/lib/perfil';
import { abrirNovidades } from '@/features/settings/Novidades';
import { abrirF5 } from './ComprasPage';
import { Cab } from './comum';

function Linha({ t, estado, fazer, k, seta = true, classe = '' }: { t: string; estado?: string | null; fazer?: (el: HTMLElement) => void; k?: string; seta?: boolean; classe?: string }) {
  if (!fazer) return <div className="aj" id={k && 'aj-' + k}><span className="l1"><b>{t}</b><small>{estado}</small></span></div>;
  return <button type="button" className={'aj' + classe} data-k={'aj-' + k} id={'aj-' + k} onClick={(e) => fazer(e.currentTarget)}>
    <span className="l1"><b>{t}</b>{estado && <small>{estado}</small>}</span>{seta && <Icone n="dir" />}</button>;
}
const REPO = 'https://github.com/SawCunhaOS/Riscai';
const LINKS = [['Código no GitHub', 'github.com/SawCunhaOS/Riscai, licença Apache 2.0', REPO], ['Relatar erro ou dar ideia', 'Abre uma conversa pública no GitHub', REPO + '/issues']] as const;
const Grupo = ({ t, children }: { t: string; children: ReactNode }) => <section className="grupo-aj"><div className="tit-grupo"><h2>{t}</h2></div><div className="grupo">{children}</div></section>;

const abrirF6 = (o: HTMLElement) => tentarFechar(() => abrir({ tipo: 'f6', bk: null, erro: '', cola: '' }, o));
const abrirApagar = (o: HTMLElement) => tentarFechar(() => { abrir({ tipo: 'apagar' }, o); depois(() => $('#apagar-nao')?.focus()); });

export function AjustesPage() {
  const ex = noExemplo(), erro = S.erroLeitura, tem = temDados(S.dados), inst = situacaoInstalar();
  const quando = S.prefs.ultimoBackup ? 'Último backup: ' + dataHora(new Date(S.prefs.ultimoBackup)) : 'Nenhum backup ainda';
  const estadoInst = { ios: 'No Safari, toque em Compartilhar e em Adicionar à Tela de Início.' + (tem && !ex ? ' Baixe um backup antes: o app instalado pode começar vazio.' : ''), sem: 'Este navegador não instala. Você pode usar por aqui.' };
  return (
    <div className="ajustes">
      <Cab titulo="Ajustes" /><FaixaCel />
      {!ex && !erro && <Grupo t="Você">
        <Linha t="Seu nome" estado={S.dados.perfil?.nome ?? 'Ainda não informado'} fazer={(o) => abrirVoce(o)} k="voce" />
        <Linha t="Mercado onde costuma ir" estado={nomeMercadoHabitual(S.dados) || 'Nenhum'} fazer={(o) => abrirVoce(o, 'mercado')} k="voce-mercado" />
      </Grupo>}
      <Grupo t="Aparência">
        <div className="aj aj-tema"><span className="l1" id="l-tema"><b>Tema</b></span>
          <div className="duas tres" role="radiogroup" aria-labelledby="l-tema">
            {(Object.keys(TEMAS) as Tema[]).map((k) => <label key={k}><input type="radio" name="tema" data-k={'tema-' + k} checked={S.tema === k} onChange={() => mudarTema(k)} />{TEMAS[k]}</label>)}
          </div></div>
      </Grupo>
      <Grupo t="No seu aparelho">
        {inst !== 'instalado' && (inst === 'pode' ? <Linha t="Instalar o Riscaí" estado="Abre direto da tela inicial." fazer={() => void instalar()} k="instalar" seta={false} /> : <Linha t="Instalar o Riscaí" estado={estadoInst[inst]} k="instalar" />)}
        <Linha t="Sem internet" estado="Com o app aberto, funciona sem internet." />
      </Grupo>
      <Grupo t="Seus dados">
        {erro ? <>
          <Linha t="Baixar o que está salvo" estado="Não deu para ler seus dados. Guarde uma cópia antes de mexer." fazer={backupDosAjustes} k="backup" seta={false} />
          <Linha t="Restaurar backup" estado="Substitui o que está salvo." fazer={abrirF6} k="restaurar" />
        </> : <>
          {S.dados.compras.length ? <Linha t="Exportar compras" estado="Planilha ou resumo em texto" fazer={(o) => abrirF5(true, o)} k="exportar" /> : <Linha t="Exportar compras" estado="Ainda não há dados. Feche uma compra primeiro." />}
          {ex ? <div className="aj" id="aj-exemplo"><span className="l1"><b>Backup, restaurar e apagar</b><small>Só valem para os seus dados. Saia do exemplo para usar.</small></span></div> : <>
            {tem ? <Linha t="Baixar backup" estado={quando} fazer={backupDosAjustes} k="backup" seta={false} /> : <Linha t="Baixar backup" estado="Ainda não há dados." />}
            <Linha t="Restaurar backup" estado="De um arquivo que você baixou aqui" fazer={abrirF6} k="restaurar" />
          </>}
        </>}
      </Grupo>
      <Grupo t="Ajuda">
        <Linha t="Como funciona" fazer={(o) => abrirF7(false, o)} k="como" />
        {ex ? <Linha t="Sair do exemplo" estado="Volta para a sua lista" fazer={sairDoExemplo} k="sair" seta={false} /> : <Linha t="Ver com dados de exemplo" estado="Sua lista fica guardada" fazer={verExemplo} k="exemplo" seta={false} />}
      </Grupo>
      <section className="sobre"><Marca classe="m40 cor" />
        <div><h2>Riscaí</h2><p className="slogan">Pegou? Riscaí.</p><p className="apoio">{'Versão ' + __APP_VERSION__ + '.'}</p>
          <p className="apoio">Sem conta e sem senha. Tudo fica só neste aparelho; quem limpar os dados do navegador apaga tudo. O backup não tem senha: quem tiver o arquivo lê suas compras.</p>
          <p className="apoio dev">Desenvolvedor principal<br /><b>Samuel Gonçalves Cunha</b><br /><a href="https://github.com/SawCunhaOS" target="_blank" rel="noopener noreferrer">SawCunha Open System no GitHub</a></p></div>
      </section>
      <div className="grupo links-sobre">
        <Linha t="Novidades" estado={'Versão ' + __APP_VERSION__ + ': o que mudou'} fazer={abrirNovidades} k="novidades" />
        {LINKS.map(([t, sub, href]) => <a key={href} className="aj" href={href} target="_blank" rel="noopener noreferrer"><span className="l1"><b>{t}</b><small>{sub}</small></span><Icone n="dir" /></a>)}
      </div>
      {!ex && (tem || erro) && <div className="grupo apagar"><Linha t="Apagar tudo" estado={erro ? 'Começar do zero' : 'Listas, compras, preços e seu nome'} fazer={abrirApagar} k="apagar" seta={false} classe=" perigo" /></div>}
    </div>
  );
}
