import { z } from 'zod';

const base = {
  id: z.string().min(1),
  conhecimento: z.string().min(1),
  origem: z.string().min(1),
  motivo: z.string().min(1),
};
const tool = z.string().regex(/^[a-z]+(_[a-z]+)*$/, 'use verbo_objeto em minúsculas');

export const Mapa = z.object({
  publico: z.string().min(1),
  itens: z
    .array(
      z.discriminatedUnion('destino', [
        z.strictObject({ ...base, destino: z.literal('ensinar'), tool }),
        z.strictObject({ ...base, destino: z.literal('agir'), tool, efeito: z.enum(['leitura', 'escrita']) }),
        z.strictObject({ ...base, destino: z.literal('orientar') }),
        z.strictObject({ ...base, destino: z.literal('fora') }),
      ]),
    )
    .min(1),
});
export type Mapa = z.infer<typeof Mapa>;

/** Confere se o mapa aprovado e as tools do servidor contam a mesma história. */
export function compararComTools(mapa: Mapa, tools: { name: string; annotations?: { readOnlyHint?: boolean } }[]): string[] {
  const problemas: string[] = [];
  const noServidor = new Map(tools.map((t) => [t.name, t]));
  const noMapa = new Set<string>();
  for (const item of mapa.itens) {
    if (item.destino !== 'ensinar' && item.destino !== 'agir') continue;
    noMapa.add(item.tool);
    const existente = noServidor.get(item.tool);
    if (!existente) problemas.push(`"${item.id}" pede a tool ${item.tool}, que não existe no servidor`);
    else if (item.destino === 'agir' && item.efeito === 'escrita' && existente.annotations?.readOnlyHint) {
      problemas.push(`${item.tool} escreve, mas está marcada como só leitura`);
    }
  }
  for (const nome of noServidor.keys()) if (!noMapa.has(nome)) problemas.push(`a tool ${nome} não está no mapa do conhecimento`);
  return problemas;
}
