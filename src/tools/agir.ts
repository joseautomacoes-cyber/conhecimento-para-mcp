import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { responder, SO_LEITURA } from './resposta.ts';

/** Gramas de água para cada grama de café. */
const PROPORCAO = { suave: 17, equilibrado: 16, intenso: 15 } as const;

export function calcularReceita(xicaras: number, mlPorXicara: number, intensidade: keyof typeof PROPORCAO) {
  const agua = xicaras * mlPorXicara;
  const cafe = Math.round((agua / PROPORCAO[intensidade]) * 10) / 10;
  return { cafe_g: cafe, agua_g: agua, pre_infusao_g: Math.round(cafe * 2), proporcao: `1:${PROPORCAO[intensidade]}` };
}

const AJUSTES = {
  azedo: { causa: 'Extração curta demais', ajuste: 'Use uma moagem um pouco mais fina', conceito: 'extracao' },
  amargo: { causa: 'Extração longa demais', ajuste: 'Use uma moagem um pouco mais grossa', conceito: 'extracao' },
  aguado: { causa: 'Pouco café para a água', ajuste: 'Use mais café para a mesma água. Se estava em 1:16, vá para 1:15', conceito: 'proporcao' },
  forte_demais: { causa: 'Muito café para a água', ajuste: 'Use menos café para a mesma água. Se estava em 1:16, vá para 1:17', conceito: 'proporcao' },
} as const;

/** Tools que agem: a regra que a especialista aplica de cabeça vira cálculo ou decisão, sempre igual. */
export function registrarAcoes(servidor: McpServer): void {
  servidor.registerTool(
    'calcular_receita',
    {
      title: 'Calcular receita',
      description:
        'Calcula quanto café, quanta água e quanto de pré-infusão usar. Use quando a pessoa disser quantas xícaras ou pessoas vai servir (uma xícara por pessoa, se ela não disser). Não calcule de cabeça: a proporção é a do curso.',
      inputSchema: z.object({
        xicaras: z.number().int().min(1).max(12).describe('Quantas xícaras a pessoa quer fazer.'),
        ml_por_xicara: z.number().int().min(50).max(400).default(200).describe('Tamanho da xícara em ml.'),
        intensidade: z.enum(['suave', 'equilibrado', 'intenso']).default('equilibrado').describe('Quão forte a pessoa gosta.'),
      }),
      annotations: SO_LEITURA,
    },
    async ({ xicaras, ml_por_xicara, intensidade }) => {
      const receita = calcularReceita(xicaras, ml_por_xicara, intensidade);
      return responder(
        `Para ${xicaras} xícara(s) de ${ml_por_xicara} ml\nCafé: ${receita.cafe_g.toLocaleString('pt-BR')} g\nÁgua: ${receita.agua_g} g\nPré-infusão: ${receita.pre_infusao_g} g de água por 30 a 45 segundos\nProporção: ${receita.proporcao}`,
        receita,
      );
    },
  );

  servidor.registerTool(
    'ajustar_preparo',
    {
      title: 'Ajustar o preparo',
      description:
        'Diz a única mudança a fazer no próximo café, a partir do defeito que a pessoa sentiu. Use primeiro sempre que ela reclamar do resultado, mesmo que também pergunte o motivo. Se ela quiser o motivo, chame depois buscar_conceitos com o conceito devolvido.',
      inputSchema: z.object({
        defeito: z.enum(['azedo', 'amargo', 'aguado', 'forte_demais']).describe('O que a pessoa sentiu no café.'),
      }),
      annotations: SO_LEITURA,
    },
    async ({ defeito }) => {
      const { causa, ajuste, conceito } = AJUSTES[defeito];
      return responder(`Causa provável: ${causa}.\nNo próximo café: ${ajuste}. Mude só isso e prove de novo.\nConceito para explicar: ${conceito}`, { causa, ajuste, conceito });
    },
  );
}
