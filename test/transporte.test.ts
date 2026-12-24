import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { expect, it } from 'vitest';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const novoCliente = () => new Client({ name: 'teste', version: '1.0.0' });

it('atende por stdio, como no Claude Code', async () => {
  const cliente = novoCliente();
  await cliente.connect(new StdioClientTransport({ command: process.execPath, args: ['src/stdio.ts'], cwd: raiz }));
  expect((await cliente.listTools()).tools).toHaveLength(6);
  await cliente.close();
}, 20_000);

it('atende por HTTP e recusa outro host', async () => {
  const porta = 20_000 + Math.floor(Math.random() * 20_000);
  const processo = spawn(process.execPath, ['src/http.ts'], { cwd: raiz, env: { ...process.env, PORT: String(porta) } });
  try {
    await new Promise<void>((pronto, falhou) => {
      processo.stderr.on('data', (dado) => String(dado).includes('MCP em') && pronto());
      processo.once('exit', () => falhou(new Error('o servidor fechou antes de atender')));
    });
    const cliente = novoCliente();
    await cliente.connect(new StreamableHTTPClientTransport(new URL(`http://localhost:${porta}/mcp`)));
    const resposta = await cliente.callTool({ name: 'calcular_receita', arguments: { xicaras: 2 } });
    expect(resposta.structuredContent).toMatchObject({ cafe_g: 25, agua_g: 400 });
    await cliente.close();

    const deFora = await fetch(`http://127.0.0.1:${porta}/mcp`, { method: 'POST', headers: { origin: 'https://site-de-fora.com', 'content-type': 'application/json' }, body: '{}' });
    expect(deFora.status).toBe(403);
  } finally {
    processo.kill();
  }
}, 20_000);
