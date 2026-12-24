---
name: criar-tools
description: Escreve em TypeScript, com o SDK do MCP, as tools de ação e de ensino definidas no mapa do conhecimento. Use quando o mapa e o conteúdo estiverem prontos, ou quando pedirem para criar, mudar, juntar ou remover uma tool deste servidor.
---

# Criar as tools

Entrega: tools em `src/tools/`, cada uma com teste, e `npm run typecheck`, `npm run validar` e `npm test` passando.

As quatro tools de ensino já estão em `src/tools/ensinar.ts` e leem qualquer conteúdo válido. Normalmente você só muda `src/tools/agir.ts`, trocando as ações de exemplo pelas do mapa.

## Antes de escrever

Consulte os tipos do pacote instalado (`node_modules/@modelcontextprotocol/server/dist`). O SDK v2 mudou nomes e imports em relação à v1, e exemplos antigos da internet não funcionam.

## Regras de uma boa tool

1. **Nome** `verbo_objeto`, com as palavras de quem usa.
2. **Descrição** com três partes: o que faz, quando usar e, se houver uma vizinha parecida, quando usar a outra. O agente escolhe só por esse texto.
3. **Entradas** poucas e fechadas. Prefira `enum`, número com mínimo e máximo e valor padrão. Todo campo tem `.describe()`.
4. **Saída** curta. Listas trazem id e resumo, buscas trazem poucos resultados. Nunca devolva a aula inteira.
5. **Erro** que diz como acertar: "esse id não existe, os ids são...".
6. **Vazio não é erro.** Diga que não achou e o que tentar.
7. **Anotações** verdadeiras: `readOnlyHint: true` só para quem não altera nada.

A regra de negócio fica numa função pura, separada do registro da tool, para ser testada sozinha.

## Ações que escrevem

Toda ação que cria, envia, altera ou apaga segue dois passos: a prévia, que mostra o que vai acontecer, e a confirmação, que executa. O modelo está em [references/acao-com-previa.md](references/acao-com-previa.md).

## Orientações

O que o mapa marcou como `orientar` vai para `instrucoes`, em `src/servidor.ts`. Mantenha curto: esse texto entra em toda conversa.

## Conferir

```bash
npm run typecheck
npm run validar
npm test
```

`validar` falha se uma tool do mapa não existe ou se existe uma tool fora do mapa. Se a mudança faz sentido, atualize o mapa com o ok da pessoa.

Próximo passo: skill `validar-mcp`.
