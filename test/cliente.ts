import { Client, InMemoryTransport } from '@modelcontextprotocol/client';
import { carregarConteudo } from '../src/conteudo.ts';
import { criarServidor, PASTA_CONTEUDO } from '../src/servidor.ts';

/** Liga um cliente MCP de verdade ao servidor, dentro do mesmo processo. */
export async function conectar() {
  const [ladoCliente, ladoServidor] = InMemoryTransport.createLinkedPair();
  const servidor = criarServidor(await carregarConteudo(PASTA_CONTEUDO));
  const cliente = new Client({ name: 'teste', version: '1.0.0' });
  await Promise.all([servidor.connect(ladoServidor), cliente.connect(ladoCliente)]);
  return cliente;
}

export function texto(resultado: { content?: unknown }): string {
  return ((resultado.content ?? []) as { type: string; text?: string }[]).map((c) => c.text ?? '').join('\n');
}
