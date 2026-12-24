import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/server';
import type { Conteudo } from './conteudo.ts';
import { registrarAcoes } from './tools/agir.ts';
import { registrarEnsino } from './tools/ensinar.ts';

export const PASTA_CONTEUDO = process.env.CONTEUDO ?? fileURLToPath(new URL('../conteudo', import.meta.url));

/** O jeito de ensinar fica aqui: vale para toda conversa, e não é uma tool. */
const instrucoes = ({ curso }: Conteudo) => `${curso.titulo}. ${curso.descricao} Para: ${curso.publico}

Como ajudar:
- Dúvida: busque com buscar_conceitos antes de responder. Explique com suas palavras e no nível da pessoa.
- Fonte: quando citar uma aula, use buscar_transcricao_aula e mostre o minuto e o link.
- Pedido de conta ou de decisão: use a tool de ação. Não calcule de cabeça.
- Uma coisa por vez: depois de explicar, proponha um passo pequeno e pergunte o resultado.
- Se o curso não cobre o assunto, diga isso. Não complete com o que você acha.`;

export function criarServidor(conteudo: Conteudo): McpServer {
  const servidor = new McpServer({ name: 'conhecimento-para-mcp', version: '0.1.0' }, { instructions: instrucoes(conteudo) });
  registrarEnsino(servidor, conteudo);
  registrarAcoes(servidor);
  return servidor;
}
