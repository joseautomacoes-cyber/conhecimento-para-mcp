# Knowledge to MCP

[Leia em português](README.md)

Turn what you know into an MCP server. An AI agent connects to it to **act** with your rules and **teach** with your lessons.

The project has two parts:

- **4 Claude Code skills** that analyze your material, decide what should become a tool and build the server with you.
- **An MCP server in TypeScript**, built with the official SDK (v2). It already runs with a fictional course on filter coffee. Replace the content with your own.

The skills, tool names and sample content are in Portuguese.

## The idea

Dumping a whole course into the context does not make a good teacher. Each piece of knowledge gets a destination:

| Destination | When | Example from the coffee course |
|---|---|---|
| **Act** | The answer is a calculation or a rule | `calcular_receita`, `ajustar_preparo` |
| **Teach** | The person wants to understand | `buscar_conceitos`, `buscar_transcricao_aula` |
| **Guide** | It is how the conversation should run | "Change one thing at a time", in the server instructions |
| **Leave out** | It is private or cannot be shared | Supplier contacts |

## Tools in the example

| Tool | Type | What it does |
|---|---|---|
| `listar_conceitos` | Teach | Lists everything there is to learn |
| `buscar_conceitos` | Teach | Explains the concept that answers a question |
| `listar_aulas` | Teach | Lists the lessons in order, with links |
| `buscar_transcricao_aula` | Teach | Finds the passage in a lesson, with timestamp and link |
| `calcular_receita` | Act | Calculates coffee, water and bloom |
| `ajustar_preparo` | Act | Gives the single change to make, based on the defect |

## Run it

Requires Node.js 22.18 or newer.

```bash
git clone https://github.com/joseautomacoes-cyber/conhecimento-para-mcp.git
cd conhecimento-para-mcp
npm install
npm test
```

Open the folder in Claude Code and accept the `cafe-filtrado` server, already set up in `.mcp.json`. Then ask: "Meu café ficou azedo. O que eu mudo, e por quê?" ("My coffee turned out sour. What should I change, and why?")

## Use it with your own knowledge

Open the folder in Claude Code and ask to turn your course into an MCP. The skills run in this order:

1. **`mapear-conhecimento`** reads the material, sorts it into act, teach, guide or leave out, and shows a table for you to approve.
2. **`preparar-conteudo`** turns transcripts into timestamped lessons and short concepts.
3. **`criar-tools`** writes your actions in TypeScript, with tests.
4. **`validar-mcp`** asks real questions and fixes what the agent got wrong.

## How it is checked

- `npm run validar` checks that the content is complete and that the server tools match the approved knowledge map.
- `npm test` asks the questions in `avaliacao/perguntas.json` through a real MCP client, over in-memory, stdio and HTTP transports.

## Before going live

The HTTP server in this project **has no login** and only answers on your own computer. To publish it, put OAuth in front, limit usage per person and review what the tools return: anyone with access can copy it.

Search is keyword-based (BM25) and needs no external service. For a large library, replace `src/busca.ts` with embedding search. The tools stay the same.

## License

[MIT](LICENSE). The coffee course is fictional and the lesson links are examples.
