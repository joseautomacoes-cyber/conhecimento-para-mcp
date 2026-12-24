import { readFile } from 'node:fs/promises';
import type { Client } from '@modelcontextprotocol/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { compararComTools, Mapa } from '../src/mapa.ts';
import { conectar, texto } from './cliente.ts';

let cliente: Client;
beforeAll(async () => { cliente = await conectar(); });
afterAll(async () => { await cliente.close(); });
const chamar = (name: string, args: Record<string, unknown> = {}) => cliente.callTool({ name, arguments: args });

describe('perguntas reais', async () => {
  const perguntas = JSON.parse(await readFile(new URL('../avaliacao/perguntas.json', import.meta.url), 'utf8')) as
    { pergunta: string; tool: string; argumentos: Record<string, unknown>; deve_conter: string }[];
  it.each(perguntas)('$pergunta', async ({ tool, argumentos, deve_conter }) => {
    const resposta = await chamar(tool, argumentos);
    expect(resposta.isError).toBeFalsy();
    expect(texto(resposta)).toContain(deve_conter);
  });
});

describe('contrato das tools', () => {
  it('bate com o mapa do conhecimento', async () => {
    const mapa = Mapa.parse(JSON.parse(await readFile(new URL('../mapa-do-conhecimento.json', import.meta.url), 'utf8')));
    expect(compararComTools(mapa, (await cliente.listTools()).tools)).toEqual([]);
  });

  it('acusa tool fora do mapa, tool que falta e escrita marcada como leitura', () => {
    const mapa = Mapa.parse({
      publico: 'x',
      itens: [
        { id: 'a', conhecimento: 'x', origem: 'x', motivo: 'x', destino: 'agir', tool: 'salvar_nota', efeito: 'escrita' },
        { id: 'b', conhecimento: 'x', origem: 'x', motivo: 'x', destino: 'ensinar', tool: 'buscar_nada' },
      ],
    });
    const problemas = compararComTools(mapa, [{ name: 'salvar_nota', annotations: { readOnlyHint: true } }, { name: 'sobrando' }]);
    expect(problemas).toHaveLength(3);
  });

  it('diz ao agente como ensinar', () => {
    expect(cliente.getInstructions()).toContain('Se o curso não cobre o assunto, diga isso');
  });

  it('descreve quando usar cada tool', async () => {
    for (const tool of (await cliente.listTools()).tools) expect(tool.description, tool.name).toMatch(/\bUse\b/);
  });
});

describe('transcrição', () => {
  it('fica só na aula pedida e manda para o segundo certo', async () => {
    const { structuredContent } = await chamar('buscar_transcricao_aula', { consulta: 'café moagem', aula_id: 'moagem-e-extracao', limite: 8 });
    const { trechos } = structuredContent as { trechos: { aula_id: string; inicio: string; link: string }[] };
    expect(trechos.length).toBeGreaterThan(0);
    expect(new Set(trechos.map((t) => t.aula_id))).toEqual(new Set(['moagem-e-extracao']));
    const trecho = trechos.find((t) => t.inicio === '02:25');
    expect(trecho?.link).toBe('https://example.com/aulas/moagem-e-extracao?t=145');
  });

  it('devolve os ids válidos quando a aula não existe', async () => {
    const resposta = await chamar('buscar_transcricao_aula', { consulta: 'moagem', aula_id: 'aula-99' });
    expect(resposta.isError).toBe(true);
    expect(texto(resposta)).toContain('despejar-a-agua');
  });
});
