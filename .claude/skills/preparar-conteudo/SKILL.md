---
name: preparar-conteudo
description: Transforma transcrições, textos e anotações nos arquivos de aulas e conceitos que o servidor MCP lê, com minuto e fonte. Use depois do mapa aprovado, quando houver transcrição, legenda, apostila ou texto para colocar no MCP, ou quando npm run validar acusar erro no conteúdo.
---

# Preparar o conteúdo

Entrega: `conteudo/curso.yaml`, `conteudo/aulas/*.md` e `conteudo/conceitos/*.md`, com `npm run validar` passando.

Trabalhe só com o que está em `mapa-do-conhecimento.json`. O que o mapa marcou como `fora` não entra em nenhum arquivo.

## Aulas

Um arquivo por aula. O corpo é a fala, dividida em trechos que começam com o tempo:

```markdown
---
id: moagem-e-extracao
titulo: Moagem e extração
ordem: 2
resumo: Por que o café fica azedo ou amargo e como corrigir pelo moedor.
url: https://seu-site.com/aulas/moagem
---
[00:40] Pensa num limão espremido de leve: sai só o azedinho.
[01:30] Agora pensa no saquinho de chá esquecido na xícara.
```

- Um trecho é uma ideia completa, com 20 a 90 segundos de fala. Curto demais perde o sentido, longo demais dilui a busca.
- Corrija erro de transcrição e tire vícios de fala. Não mude o que foi dito nem complete frases.
- Palavra que não deu para entender: confira com a pessoa. Nunca adivinhe nome, número ou medida.
- Tire nomes de alunos e clientes, contatos e valores particulares.

## Conceitos

Um arquivo por ideia, escrito para quem nunca viu a aula:

- `resumo`: uma linha que já responde "o que é". É o que aparece na lista.
- Corpo: de 80 a 250 palavras. O que é, por que importa, como aplicar e o erro comum.
- Use as palavras que os alunos usam, e não só o termo técnico. A busca é por palavra: se a pessoa diz "azedo", o texto precisa ter "azedo".
- `aulas`: ids das aulas de onde a ideia saiu. Conceito sem aula precisa ter outra origem anotada no mapa.
- Só entra o que está no material. Se faltar um pedaço, pergunte.

## Conferir

```bash
npm run validar
```

O comando aponta o arquivo e o campo com problema. Depois, compare dois conceitos e dois trechos com o original e mostre à pessoa antes de seguir.

Próximo passo: skill `criar-tools`.
