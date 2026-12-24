# Ação que escreve: prévia e confirmação

O agente chama a tool uma vez para ver a prévia e outra para executar. O código da prévia garante que o que foi aprovado é o que vai ser gravado.

```ts
import { createHash } from 'node:crypto';

const codigoDaPrevia = (dados: unknown) => createHash('sha256').update(JSON.stringify(dados)).digest('hex').slice(0, 12);

servidor.registerTool(
  'registrar_preparo',
  {
    title: 'Registrar preparo',
    description:
      'Grava um preparo no diário da pessoa. Chame primeiro sem codigo_da_previa: a tool mostra o que será gravado e não grava nada. Mostre a prévia, espere a pessoa aprovar e chame de novo com o código recebido.',
    inputSchema: z.object({
      cafe_g: z.number().positive().describe('Gramas de café usadas.'),
      nota: z.number().int().min(1).max(5).describe('Nota que a pessoa deu, de 1 a 5.'),
      codigo_da_previa: z.string().optional().describe('Código devolvido pela prévia, só depois de a pessoa aprovar.'),
    }),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
  async ({ codigo_da_previa, ...preparo }) => {
    const codigo = codigoDaPrevia(preparo);
    if (!codigo_da_previa) {
      return responder(`Prévia, nada foi gravado: ${preparo.cafe_g} g, nota ${preparo.nota}. Código: ${codigo}`, { previa: preparo, codigo });
    }
    if (codigo_da_previa !== codigo) return orientar('Os dados mudaram depois da prévia. Mostre uma nova prévia antes de gravar.');
    await diario.gravar(preparo);
    return responder('Preparo gravado.', { gravado: preparo });
  },
);
```

O código não prova que uma pessoa aprovou: um agente pode chamar as duas vezes sozinho. Para pagamento, exclusão ou envio a terceiros, peça a confirmação também no sistema de destino.

Teste os três caminhos: a prévia não grava, o código certo grava uma vez e os dados trocados são recusados.
