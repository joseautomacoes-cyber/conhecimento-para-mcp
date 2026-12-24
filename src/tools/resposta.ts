import type { CallToolResult } from '@modelcontextprotocol/server';

/** O texto é para o modelo ler; os dados são para quem integra por código. */
export function responder(texto: string, dados: Record<string, unknown>): CallToolResult {
  return { content: [{ type: 'text', text: texto }], structuredContent: dados };
}

/** Erro que ensina o agente a acertar na próxima chamada. */
export function orientar(texto: string): CallToolResult {
  return { content: [{ type: 'text', text: texto }], isError: true };
}

export const SO_LEITURA = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;
