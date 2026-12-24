import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { criarBusca } from '../busca.ts';
import type { Aula, Conteudo, Trecho } from '../conteudo.ts';
import { orientar, responder, SO_LEITURA } from './resposta.ts';

const limite = (padrao: number, maximo: number) =>
  z.number().int().min(1).max(maximo).default(padrao).describe(`Quantos resultados trazer (padrão ${padrao}, máximo ${maximo}).`);

function linkDoTrecho(aula: Aula, trecho: Trecho): string | undefined {
  if (!aula.url) return undefined;
  const link = new URL(aula.url);
  link.searchParams.set('t', String(trecho.segundos));
  return link.toString();
}

/** Tools que ensinam: levam ao agente o que a pessoa especialista explica, com a fonte. */
export function registrarEnsino(servidor: McpServer, { conceitos, aulas }: Conteudo): void {
  const buscarConceitos = criarBusca(conceitos, [
    { peso: 3, texto: (c) => c.titulo },
    { peso: 2, texto: (c) => c.resumo },
    { peso: 1, texto: (c) => c.texto },
  ]);
  const todosTrechos = aulas.flatMap((aula) => aula.trechos.map((trecho, posicao) => ({ aula, trecho, posicao })));
  const buscarTrechos = criarBusca(todosTrechos, [
    { peso: 1, texto: (t) => t.trecho.texto },
    { peso: 0.5, texto: (t) => t.aula.titulo },
  ]);

  servidor.registerTool(
    'listar_conceitos',
    {
      title: 'Listar conceitos',
      description:
        'Lista todos os conceitos do curso, com id e resumo de uma linha. Use para mostrar o que dá para aprender ou para montar um plano de estudo. Para responder uma dúvida, use buscar_conceitos.',
      inputSchema: z.object({}),
      annotations: SO_LEITURA,
    },
    async () =>
      responder(conceitos.map((c) => `- ${c.titulo} (id: ${c.id}): ${c.resumo}`).join('\n'), {
        conceitos: conceitos.map(({ id, titulo, resumo }) => ({ id, titulo, resumo })),
      }),
  );

  servidor.registerTool(
    'buscar_conceitos',
    {
      title: 'Buscar conceitos',
      description:
        'Procura os conceitos que respondem uma dúvida e devolve a explicação completa de cada um, com as aulas em que aparece. Use sempre que a pessoa perguntar "o que é", "por que" ou "como funciona". Se ela reclamar de um resultado, comece pela tool de ação. Para saber em que momento da aula algo foi dito, use buscar_transcricao_aula.',
      inputSchema: z.object({
        consulta: z.string().min(2).describe('A dúvida em palavras-chave, por exemplo "café amargo moagem".'),
        limite: limite(3, 5),
      }),
      annotations: SO_LEITURA,
    },
    async ({ consulta, limite }) => {
      const achados = buscarConceitos(consulta, limite).map(({ item }) => item);
      if (achados.length === 0) {
        return responder(`Nenhum conceito trata de "${consulta}". Tente outras palavras ou veja listar_conceitos. Se não houver, diga que o curso não cobre o assunto.`, { conceitos: [] });
      }
      return responder(
        achados
          .map((c) => `## ${c.titulo} (id: ${c.id})\n${c.texto}\n\nAulas: ${c.aulas.join(', ') || 'nenhuma'}\nRelacionados: ${c.relacionados.join(', ') || 'nenhum'}`)
          .join('\n\n'),
        { conceitos: achados },
      );
    },
  );

  servidor.registerTool(
    'listar_aulas',
    {
      title: 'Listar aulas',
      description:
        'Lista as aulas na ordem do curso, com id, resumo e link. Use para indicar por onde começar ou qual aula assistir. Não traz a transcrição.',
      inputSchema: z.object({}),
      annotations: SO_LEITURA,
    },
    async () =>
      responder(aulas.map((a) => `${a.ordem}. ${a.titulo} (id: ${a.id}): ${a.resumo}${a.url ? ` ${a.url}` : ''}`).join('\n'), {
        aulas: aulas.map(({ trechos: _, ...aula }) => aula),
      }),
  );

  servidor.registerTool(
    'buscar_transcricao_aula',
    {
      title: 'Buscar na transcrição das aulas',
      description:
        'Procura na fala das aulas e devolve os trechos com o minuto e o link. Use para citar a fonte, achar um exemplo dito em aula ou mandar a pessoa para o ponto exato do vídeo. Devolve só trechos, nunca a aula inteira.',
      inputSchema: z.object({
        consulta: z.string().min(2).describe('O que procurar na fala, em palavras-chave.'),
        aula_id: z.string().optional().describe('Id de uma aula, vindo de listar_aulas, para procurar só nela.'),
        limite: limite(3, 8),
      }),
      annotations: SO_LEITURA,
    },
    async ({ consulta, aula_id, limite }) => {
      if (aula_id && !aulas.some((a) => a.id === aula_id)) {
        return orientar(`Não existe aula com o id "${aula_id}". Os ids são: ${aulas.map((a) => a.id).join(', ')}.`);
      }
      const achados = buscarTrechos(consulta, todosTrechos.length)
        .filter(({ item }) => !aula_id || item.aula.id === aula_id)
        .slice(0, limite)
        .map(({ item: { aula, trecho } }) => ({
          aula_id: aula.id,
          aula: aula.titulo,
          inicio: trecho.inicio,
          texto: trecho.texto,
          link: linkDoTrecho(aula, trecho),
        }));
      if (achados.length === 0) {
        return responder(`Nenhum trecho fala de "${consulta}". Tente outras palavras ou buscar_conceitos.`, { trechos: [] });
      }
      return responder(achados.map((t) => `[${t.aula}, ${t.inicio}] ${t.texto}${t.link ? `\n${t.link}` : ''}`).join('\n\n'), { trechos: achados });
    },
  );
}
