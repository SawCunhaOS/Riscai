import { describe, expect, it } from 'vitest';
import { cadastrar, erroNome, mercadoHabitual, mudarPerfil, nomeCurto } from './perfil';
import { codificar, decodificar, textoLista } from '@/features/compartilhar/lib/link';
import { exemplo } from '@/shared/lib/exemplo';
import { lista, novoEstado } from '@/shared/lib/model';

describe('nome do cadastro', () => {
  it('obrigatório, sem só espaços, até 40', () => {
    expect(erroNome('')).toBe('Escreva seu nome.');
    expect(erroNome('   ')).toBe('Escreva seu nome.');
    expect(erroNome(' Saw ')).toBe('');
    expect(erroNome('a'.repeat(40))).toBe('');
    expect(erroNome('a'.repeat(41))).toBe('Use até 40 letras.');
  });
  it('primeiro nome só quando o nome é longo', () => {
    expect(nomeCurto('Ana Maria')).toBe('Ana Maria');
    expect(nomeCurto('Maria Aparecida dos Santos')).toBe('Maria');
    expect(nomeCurto('Bartholomeuzinhoooo Silva')).toBe('Bartholomeuzinh…');
  });
});

describe('cadastrar', () => {
  it('cria a primeira lista com o nome escolhido e o mercado como mercado da lista', () => {
    const d = novoEstado();
    cadastrar(d, { nome: '  Saw  Cunha ', lista: ' Feira  do sábado ', mercado: 'Sacolão  Central' });
    expect(d.perfil?.nome).toBe('Saw Cunha');
    expect(lista(d).nome).toBe('Feira do sábado');
    expect(d.mercados).toEqual([{ id: d.perfil?.mercadoId, nome: 'Sacolão Central', chave: 'sacolao central' }]);
    expect(lista(d).ultimoMercadoId).toBe(d.perfil?.mercadoId);
    expect(mercadoHabitual(d)).toBe(d.perfil?.mercadoId);
  });
  it('sem lista e sem mercado: "Compra do mês" e nenhum mercado', () => {
    const d = novoEstado();
    cadastrar(d, { nome: 'Ana', lista: '  ', mercado: '' });
    expect(d.perfil).toEqual({ nome: 'Ana' });
    expect(lista(d).nome).toBe('Compra do mês');
    expect(lista(d).ultimoMercadoId).toBeNull();
    expect(d.mercados).toEqual([]);
    expect(mercadoHabitual(d)).toBeNull();
  });
  it('mercado já conhecido não duplica; Ajustes troca e tira o mercado', () => {
    const d = exemplo(), n = d.mercados.length, nome = d.mercados[0].nome;
    mudarPerfil(d, { nome: 'Ana', mercado: nome.toUpperCase() });
    expect(d.mercados).toHaveLength(n);
    expect(d.perfil).toEqual({ nome: 'Ana', mercadoId: d.mercados[0].id });
    mudarPerfil(d, { nome: 'Ana B', mercado: '' });
    expect(d.perfil).toEqual({ nome: 'Ana B' });
  });
});

describe('compartilhar com o nome', () => {
  it('texto começa com "Lista de <nome>: <lista>"; sem perfil, só a lista', () => {
    const d = exemplo(), l = lista(d);
    expect(textoLista(d, l).split('\n')[0]).toBe(l.nome);
    d.perfil = { nome: 'Saw' };
    expect(textoLista(d, l).split('\n')[0]).toBe('Lista de Saw: ' + l.nome);
  });
  it('o link leva o nome de quem enviou, nunca o mercado', () => {
    const d = exemplo(), l = lista(d);
    d.perfil = { nome: '<b>Saw</b>', mercadoId: d.mercados[0].id };
    const r = decodificar(codificar(d, l))!;
    expect(r.de).toBe('<b>Saw</b>'); // shown as text by React, never as HTML
    expect(JSON.stringify(r)).not.toContain(d.mercados[0].nome);
    delete d.perfil;
    expect('de' in decodificar(codificar(d, l))!).toBe(false);
  });
});
