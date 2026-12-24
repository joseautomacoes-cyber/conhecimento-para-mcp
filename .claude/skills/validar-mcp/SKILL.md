---
name: validar-mcp
description: Testa se um agente escolhe a tool certa e ensina bem com este servidor MCP, usando perguntas reais, e revisa a segurança antes de publicar. Use depois de criar ou mudar tools ou conteúdo, quando o agente usar a tool errada, inventar resposta ou não achar algo, e antes de pôr o MCP no ar.
---

# Validar o MCP

São duas provas diferentes. A automática mostra que a tool devolve o certo. A conversa mostra que o agente escolhe a tool certa.

## 1. Prova automática

```bash
npm run typecheck && npm run validar && npm test
```

`npm test` faz as perguntas de `avaliacao/perguntas.json` por um cliente MCP de verdade.

## 2. Prova de conversa

Conecte o servidor (veja o README) e abra uma conversa nova, que não conheça o código. Faça as perguntas de `avaliacao/perguntas.json` com as palavras de quem pergunta, sem citar o nome da tool. Anote:

| Pergunta | Tool esperada | Tool usada | Respondeu certo? | Citou a fonte? |
|---|---|---|---|---|

Inclua a pergunta que o conteúdo não cobre. A resposta certa é dizer que não cobre.

## 3. Corrigir no lugar certo

| O que aconteceu | Onde mexer |
|---|---|
| Usou a tool errada | Descrição das duas tools: diga quando usar cada uma |
| Não chamou nenhuma e respondeu de memória | Instruções em `src/servidor.ts` |
| Chamou a certa e não achou | Conteúdo: faltam as palavras que a pessoa usa |
| Mandou um campo errado | `enum` ou `.describe()` do campo |
| Respondeu certo, mas ensinou mal | Texto do conceito ou instruções |

Mude uma coisa por vez e refaça **todas** as perguntas, porque melhorar uma descrição pode piorar outra. Transforme cada falha em uma pergunta nova no arquivo.

## 4. Antes de pôr no ar

- [ ] Nada do que o mapa marcou como `fora` aparece em `conteudo/`. Procure por nomes, e-mails, telefones e valores.
- [ ] Quem criou o conteúdo autorizou publicar, e a pessoa sabe que quem acessa pode copiar o que as tools devolvem.
- [ ] O endereço público tem login. `src/http.ts` não tem e só atende no próprio computador.
- [ ] Ações que escrevem têm prévia, e cada pessoa só alcança os próprios dados.
- [ ] Há limite de uso por pessoa.

Mostre o resultado das duas provas e o que ficou pendente. Não diga que está pronto se a prova de conversa não foi feita.
