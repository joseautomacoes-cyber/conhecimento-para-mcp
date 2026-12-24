import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { carregarConteudo } from './conteudo.ts';
import { criarServidor, PASTA_CONTEUDO } from './servidor.ts';

const conteudo = await carregarConteudo(PASTA_CONTEUDO);
serveStdio(() => criarServidor(conteudo));
