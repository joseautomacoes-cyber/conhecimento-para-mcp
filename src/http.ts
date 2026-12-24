import { createServer } from 'node:http';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, hostHeaderValidationResponse, localhostAllowedHostnames, localhostAllowedOrigins, originValidationResponse } from '@modelcontextprotocol/server';
import { carregarConteudo } from './conteudo.ts';
import { criarServidor, PASTA_CONTEUDO } from './servidor.ts';

/** Só para testar no próprio computador: não tem login. Veja "Antes de pôr no ar" no README. */
const porta = Number(process.env.PORT ?? 3333);
const conteudo = await carregarConteudo(PASTA_CONTEUDO);
const mcp = createMcpHandler(() => criarServidor(conteudo));

const atender = toNodeHandler({
  fetch: async (pedido: Request) => {
    const recusado = hostHeaderValidationResponse(pedido, localhostAllowedHostnames()) ?? originValidationResponse(pedido, localhostAllowedOrigins());
    if (recusado) return recusado;
    if (new URL(pedido.url).pathname !== '/mcp') return new Response('Use /mcp', { status: 404 });
    return mcp.fetch(pedido);
  },
});

createServer(atender).listen(porta, '127.0.0.1', () => console.error(`MCP em http://localhost:${porta}/mcp`));
