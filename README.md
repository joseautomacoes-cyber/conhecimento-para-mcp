# Conhecimento para MCP

[Read in English](README.en.md)

Transforme o que você sabe em um servidor MCP. Um agente de IA se conecta a ele para **agir** com as suas regras e **ensinar** com as suas aulas.

O projeto tem duas partes:

- **4 skills para o Claude Code**, que analisam o seu material, decidem o que vira tool e constroem o servidor com você.
- **Um servidor MCP em TypeScript**, feito com o SDK oficial (v2), que já funciona com um curso fictício de café filtrado. Você troca o conteúdo pelo seu.

## A ideia

Um curso inteiro jogado no contexto não faz um bom professor. Cada pedaço do conhecimento tem um destino:

| Destino | Quando | Exemplo no curso de café |
|---|---|---|
| **Agir** | A resposta é uma conta ou uma regra | `calcular_receita`, `ajustar_preparo` |
| **Ensinar** | A pessoa quer entender | `buscar_conceitos`, `buscar_transcricao_aula` |
| **Orientar** | É o jeito de conduzir a conversa | "Mude uma coisa por vez", nas instruções do servidor |
| **Fora** | É particular ou não pode sair | Contatos de fornecedores |

```mermaid
flowchart LR
  M["Seu material<br/>aulas, textos, planilhas"] --> A["mapear-conhecimento"]
  A --> P["preparar-conteudo"] --> T["criar-tools"] --> V["validar-mcp"]
  V --> S["Servidor MCP"]
  G["Agente de IA"] <--> S
```

## Tools do exemplo

| Tool | Tipo | O que faz |
|---|---|---|
| `listar_conceitos` | Ensinar | Mostra tudo o que dá para aprender |
| `buscar_conceitos` | Ensinar | Explica o conceito que responde à dúvida |
| `listar_aulas` | Ensinar | Mostra as aulas na ordem, com link |
| `buscar_transcricao_aula` | Ensinar | Acha o trecho da fala, com o minuto e o link |
| `calcular_receita` | Agir | Calcula café, água e pré-infusão |
| `ajustar_preparo` | Agir | Diz a única mudança a fazer, a partir do defeito |

## Rodar

Precisa do Node.js 22.18 ou mais novo.

```bash
git clone https://github.com/joseautomacoes-cyber/conhecimento-para-mcp.git
cd conhecimento-para-mcp
npm install
npm test
```

Abra a pasta no Claude Code e aceite o servidor `cafe-filtrado`, que já está em `.mcp.json`. Depois pergunte: "Meu café ficou azedo. O que eu mudo, e por quê?"

Para testar por HTTP no seu computador, use `npm run http`. O endereço é `http://localhost:3333/mcp`.

## Usar com o seu conhecimento

Abra a pasta no Claude Code e peça: **"Quero transformar meu curso em MCP"**. As skills seguem esta ordem:

1. **`mapear-conhecimento`** lê o material, separa o que é ação, ensino, orientação ou fora, e mostra a tabela para você aprovar.
2. **`preparar-conteudo`** transforma as transcrições em aulas com minuto e em conceitos curtos.
3. **`criar-tools`** escreve as suas ações em TypeScript, com teste.
4. **`validar-mcp`** faz perguntas reais e corrige onde o agente errou.

Conteúdo que não pode ir para o GitHub fica em `conteudo-privado/`, que o Git ignora. Aponte o servidor para lá com a variável `CONTEUDO`.

## Como está organizado

```
.claude/skills/              as 4 skills
conteudo/                    curso, conceitos e aulas (troque pelo seu)
mapa-do-conhecimento.json    o destino de cada conhecimento, aprovado por você
avaliacao/perguntas.json     perguntas reais e a resposta esperada
src/tools/ensinar.ts         tools de ensino, servem para qualquer curso
src/tools/agir.ts            tools de ação, uma por regra
src/servidor.ts              monta o servidor e as instruções
```

`npm run validar` confere se o conteúdo está completo e se as tools do servidor são as mesmas do mapa.

## Antes de pôr no ar

O servidor HTTP deste projeto **não tem login** e só atende no próprio computador. Para publicar, coloque OAuth na frente, limite o uso por pessoa e revise o que as tools devolvem: quem acessa pode copiar.

A busca é por palavras e não depende de serviço externo. Funciona bem com dezenas de aulas. Para um acervo grande, troque `src/busca.ts` por busca com embeddings, sem mexer nas tools.

## Licença

[MIT](LICENSE). O curso de café é fictício, e os links das aulas são de exemplo.
