import { describe, expect, it } from 'vitest';
import { lerBackup, textoBackup } from '@/features/exports/lib/backup';
import { registrarAvulsa } from '@/features/lista/lib/acoes';
import { exemploCompleto } from '@/shared/lib/exemplo';
import { hoje } from '@/shared/lib/format';
import { itensDe } from '@/shared/lib/model';
import { acabou, aindaTem, jaTem, mapaCasa, marcarSempre, textoCasa } from './casa';

describe('em casa', () => {
  it('diz há quantos dias foi comprado e esquece compras antigas', () => {
    const m = mapaCasa(exemploCompleto());
    expect([textoCasa(m.get('tomate')), textoCasa(m.get('gelo')), textoCasa(m.get('sal')), textoCasa(m.get('sabonete'))]).toEqual(['comprado há 12 dias', 'comprado ontem', 'sempre tenho', '']);
    expect([jaTem(m.get('sal')), jaTem(m.get('tomate')), jaTem(undefined)]).toEqual([true, false, false]);
  });
  it('acabou vai para a lista uma vez só e dura até comprar de novo', () => {
    const d = exemploCompleto(), n = itensDe(d).length;
    expect([acabou(d, 'Sal', 1000), acabou(d, 'sal', 1000), itensDe(d).length]).toEqual([true, false, n + 1]);
    expect([textoCasa(mapaCasa(d).get('sal')), jaTem(mapaCasa(d).get('sal'))]).toEqual(['acabou', false]);
    registrarAvulsa(d, { nome: 'Sal', preco: 300, data: hoje(), mercadoId: null, novo: null }, 'x', 2000);
    expect(textoCasa(mapaCasa(d).get('sal'))).toBe('sempre tenho');
    acabou(d, 'Leite', 3000); aindaTem(d, 'Leite'); expect(textoCasa(mapaCasa(d).get('leite'))).toBe('comprado há 12 dias');
  });
  it('desmarcar limpa e o backup leva junto', () => {
    const d = exemploCompleto(); marcarSempre(d, 'azeite', false); acabou(d, 'Café', 5);
    expect(d.casa).toEqual([{ nome: 'Sal', sempre: true }, { nome: 'Café', acabouEm: 5 }]);
    const b = lerBackup(textoBackup(d)); expect(b.ok && b.dados.casa).toEqual(d.casa);
  });
});
