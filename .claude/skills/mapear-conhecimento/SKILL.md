---
name: mapear-conhecimento
description: Analisa o conhecimento de uma pessoa (curso, aulas, textos, planilhas, processo de trabalho) e separa o que vira ação, o que vira ensino, o que vira orientação e o que fica fora de um servidor MCP. Use como primeiro passo, quando pedirem para transformar conhecimento, curso, método ou aula em MCP, ou perguntarem o que dá para virar tool.
---

# Mapear o conhecimento

Entrega: `mapa-do-conhecimento.json` aprovado pela pessoa e `avaliacao/perguntas.json` com perguntas reais. Nenhuma tool é escrita nesta etapa.

## 1. Entender o uso

Pergunte só o que o material não responde:

- Quem vai conversar com o agente e o que essa pessoa já sabe?
- Que perguntas ela faz hoje para quem ensina? Peça exemplos reais, com as palavras dela.
- O que a pessoa especialista faz de cabeça e os outros não conseguem repetir?
- O que não pode sair daqui? (dados de clientes, material de terceiros, conteúdo pago, método reservado)

## 2. Quebrar o material em unidades

Leia tudo antes de classificar. Uma unidade é uma ideia que se sustenta sozinha: um conceito, um passo a passo, uma regra, uma conta, um exemplo. Anote a origem de cada uma (arquivo, aula e minuto).

## 3. Dar um destino a cada unidade

Faça as perguntas nesta ordem e pare no primeiro "sim":

1. **Pode expor alguém, um cliente ou um segredo do negócio?** → `fora`
2. **Com as mesmas entradas, a resposta é sempre a mesma, ou muda algo em outro sistema?** → `agir`
3. **É o jeito de conduzir a conversa, e vale para qualquer assunto?** → `orientar` (vai para as instruções do servidor)
4. **Ajuda a pessoa a entender?** → `ensinar`

A mesma aula costuma render mais de um destino. "Use 16 g de água por grama de café" vira conta (`agir`), e o motivo disso vira conceito (`ensinar`).

Em dúvida entre agir e ensinar, leia [references/criterios.md](references/criterios.md).

## 4. Escolher as tools

Para ensinar, quatro tools cobrem quase todo curso:

| Tool | Responde a |
|---|---|
| `listar_conceitos` | O que dá para aprender aqui? |
| `buscar_conceitos` | O que é, por que e como funciona? |
| `listar_aulas` | Por onde começo? Qual aula assisto? |
| `buscar_transcricao_aula` | Onde isso foi dito? Tem um exemplo? |

Para agir, crie uma tool por decisão ou conta, com nome `verbo_objeto`. Marque `efeito` como `leitura` ou `escrita`.

Junte tools que sempre seriam chamadas em sequência. Se duas descrições ficarem parecidas, o agente vai errar entre elas: una as duas.

## 5. Validar com a pessoa

Mostre uma tabela com conhecimento, destino, tool e motivo. Destaque:

- o que ficou fora e por quê;
- as ações que escrevem em algum sistema;
- as perguntas reais que nenhuma tool responde.

Só grave `mapa-do-conhecimento.json` depois do ok. O formato está em `src/mapa.ts`, e o arquivo atual é um exemplo.

## 6. Guardar as perguntas

Grave de 10 a 20 perguntas em `avaliacao/perguntas.json`, com a tool esperada e um trecho que a resposta precisa ter. Inclua pelo menos uma que o conteúdo **não** responde: o agente precisa saber dizer "o curso não cobre isso".

Próximo passo: skill `preparar-conteudo`.
