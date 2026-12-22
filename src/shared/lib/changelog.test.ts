import { expect, it } from 'vitest';
import { VERSOES, lerChangelog } from './changelog';

it('a versão do package.json tem as novidades escritas, e é a primeira da lista', () => {
  expect(VERSOES[0].versao).toBe(__APP_VERSION__);
  for (const v of VERSOES) { expect(v.itens.length).toBeGreaterThan(0); expect(v.data).toMatch(/^\d\d\/\d\d\/\d{4}$/); }
});
it('lê versão, data e itens', () => {
  expect(lerChangelog('# x\n\n## 2.0.0 (01/02/2027)\n\n- a\n- b\n\n## 1.0.0 (22/12/2026)\n- c\n')).toEqual([
    { versao: '2.0.0', data: '01/02/2027', itens: ['a', 'b'] }, { versao: '1.0.0', data: '22/12/2026', itens: ['c'] }]);
});
