import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { FORMATO, lerBackup, textoBackup } from './backup';
import { celula, csvCompras, textoResumoCompras } from './csv';
import { filtrar } from '@/features/compras/lib/compras';
import { resumo } from '@/shared/lib/calc';
import { exemplo, exemploCompleto } from '@/shared/lib/exemplo';
import { novoEstado } from '@/shared/lib/model';

beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 22, 15)); });
afterAll(() => vi.useRealTimers());

describe('CSV', () => {
  it('42: BOM, uma linha por item, soma igual ao total, só do filtro', () => {
    const d = exemplo(), { cs } = filtrar(d, '3m', 'mA'), t = csvCompras(d, cs), L = t.split('\r\n').slice(1, -1);
    expect(t.charCodeAt(0)).toBe(0xFEFF);
    expect(L).toHaveLength(cs.flatMap((c) => c.itens).length);
    expect(L.every((l) => l.includes('Mercado Exemplo A'))).toBe(true);
    const soma = L.reduce((s, l) => s + Math.round(+(l.split(';')[8] || '0').replace(',', '.') * 100), 0);
    expect(soma).toBe(resumo(cs.flatMap((c) => c.itens)).total);
  });
  it('célula com = + - @ vira texto; aspas e ponto e vírgula vão entre aspas', () => {
    expect(celula('=SOMA(A1)')).toBe("'=SOMA(A1)");
    expect(celula('-2')).toBe("'-2");
    expect(celula('@x')).toBe("'@x");
    expect(celula('a;b')).toBe('"a;b"');
    expect(celula('diz "oi"')).toBe('"diz ""oi"""');
    expect(celula(null)).toBe('');
  });
  it('quilo com três casas, estimado e sem preço', () => {
    const d = exemplo(); d.compras = [{ id: 'x', listaId: 'l1', listaNome: 'L', mercadoId: null, data: '2026-12-01', fechadaEm: 1, itens: [{ ...d.itens[1], nome: 'Tomate' }, { ...d.itens[3], nome: 'Café' }] }];
    const L = csvCompras(d, d.compras).split('\r\n');
    expect(L[1]).toBe('01/12/2026;Sem mercado;L;Tomate;0,800;kg;;8,00;6,40;estimado');
    expect(L[2]).toBe('01/12/2026;Sem mercado;L;Café;1;un;;;;sem preço');
  });
  it('resumo em texto com o mesmo total', () => {
    const d = exemplo(), { cs } = filtrar(d, 'tudo', 'mB'), t = textoResumoCompras(d, cs, 'Todo o período · Mercado Exemplo B', false);
    expect(t.split('\n').slice(0, 2)).toEqual(['Compras: todo o período, mercado exemplo b', 'Total: R$ 16,90 em 1 compra']);
    expect(t).toContain('1 preço estimado incluído.');
  });
});

describe('backup', () => {
  it('ida e volta sem perder nada, com avulsas', () => {
    const d = exemploCompleto(); d.exemplo = false;
    const b = lerBackup(textoBackup(d));
    expect(b.ok).toBe(true);
    if (b.ok) { expect(b.dados).toEqual(d); expect(b.dados.compras.filter((c) => c.avulsa)).toHaveLength(6); }
  });
  it('restaura um backup feito no protótipo', () => {
    const t = readFileSync(new URL('./fixtures/backup-prototipo.json', import.meta.url), 'utf8'), b = lerBackup(t);
    expect(b.ok).toBe(true);
    if (!b.ok) return;
    expect(b.dados.listas.map((l) => l.nome)).toEqual(['Compra do mês', 'Feira']);
    expect(b.dados.compras).toHaveLength(13);
    expect(b.dados.compras.filter((c) => c.avulsa)).toHaveLength(6);
    expect(b.dados.itens).toHaveLength(7);
    expect(b.dados.exemplo).toBe(false);
    expect((JSON.parse(textoBackup(b.dados)) as { dados: unknown }).dados).toEqual((JSON.parse(t) as { dados: unknown }).dados);
  });
  it('44: motivos de recusa', () => {
    const t = textoBackup(exemplo());
    expect(lerBackup('oi')).toEqual({ ok: false, motivo: 'nao_e_backup' });
    expect(lerBackup('')).toEqual({ ok: false, motivo: 'nao_e_backup' });
    expect(lerBackup(t.slice(0, 900))).toEqual({ ok: false, motivo: 'danificado' });
    expect(lerBackup(t.replace('"versao":1', '"versao":9'))).toEqual({ ok: false, motivo: 'versao_nova' });
    expect(lerBackup(JSON.stringify({ formato: FORMATO, versao: 1, criadoEm: new Date().toISOString(), dados: novoEstado() }))).toEqual({ ok: false, motivo: 'vazio' });
    expect(lerBackup('\uFEFF' + t).ok).toBe(true);
  });
  it('nada vem sem conferir: id inexistente, preço fora do limite, data antes de 2000 válida mas inexistente recusada', () => {
    const base = JSON.parse(textoBackup(exemplo())) as { dados: ReturnType<typeof exemplo> };
    const com = (f: (d: ReturnType<typeof exemplo>) => void) => { const c = structuredClone(base); f(c.dados); return lerBackup(JSON.stringify(c)); };
    expect(com((d) => { d.itens[0].produtoId = 'zz'; })).toEqual({ ok: false, motivo: 'danificado' });
    expect(com((d) => { d.itens[0].preco = 10000000; })).toEqual({ ok: false, motivo: 'danificado' });
    expect(com((d) => { d.itens[0].preco = 9999999; }).ok).toBe(true);
    expect(com((d) => { d.compras[0].data = '2026-02-30'; })).toEqual({ ok: false, motivo: 'danificado' });
    expect(com((d) => { d.compras[0].data = '1999-05-10'; }).ok).toBe(true);
    expect(com((d) => { d.listas[1].compraAberta = null; })).toEqual({ ok: false, motivo: 'danificado' });
    expect(com((d) => { d.itens[0].qtdUn = 1.5; })).toEqual({ ok: false, motivo: 'danificado' });
  });
});
