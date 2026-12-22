// The index column of the tabs other than the list.
import { S } from '@/app/store';
import { AvulsasPage } from './AvulsasPage';
import { ReceitasPage } from './ReceitasPage';
import { ComprasPage } from './ComprasPage';
import { PrecosPage } from './PrecosPage';
import { AjustesPage } from './AjustesPage';
import { RecebidaPage } from './RecebidaPage';

export function Indice() {
  switch (S.tela) {
    case 'avulsas': return <AvulsasPage />;
    case 'receitas': return <ReceitasPage />;
    case 'compras': return <ComprasPage />;
    case 'precos': return <PrecosPage />;
    case 'ajustes': return <AjustesPage />;
    case 'recebida': return <RecebidaPage />;
    default: return null;
  }
}
