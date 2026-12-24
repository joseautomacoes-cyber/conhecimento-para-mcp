# Agir ou ensinar?

| O que a pessoa especialista faz | Destino | Por quê |
|---|---|---|
| Calcula preço, dose, prazo ou meta com uma fórmula | `agir` | O modelo erra conta. O código não. |
| Olha um sintoma e diz o que mudar, com poucos casos | `agir` | É uma tabela de decisão. |
| Preenche um modelo com dados da pessoa | `agir` | O formato precisa sair igual sempre. |
| Cria, envia ou altera algo em outro sistema | `agir`, com efeito `escrita` | Precisa de prévia e confirmação. |
| Explica por que algo acontece | `ensinar` | A explicação muda com quem pergunta. |
| Conta uma história ou uma comparação | `ensinar` | O valor está na fala original. |
| Avalia um texto ou uma ideia com julgamento | `ensinar` | Entregue os critérios e deixe o modelo aplicar. |
| Pergunta antes de responder, dá um passo por vez | `orientar` | É postura, não consulta. |
| Cita cliente, preço interno ou material de terceiros | `fora` | Um agente repete o que recebe. |

## Sinais de que a classificação está errada

- A tool de ação precisa de um campo de texto livre chamado "contexto". Provavelmente é `ensinar`.
- O conceito tem uma tabela de números que a pessoa sempre consulta. A tabela é `agir`.
- A regra tem mais exceções do que casos. Ainda não é regra: ensine os critérios.
- Você não consegue dizer que pergunta real chama aquela tool. Tire do mapa.
