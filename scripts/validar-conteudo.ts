import { readFile } from 'node:fs/promises';
import { conectar } from '../test/cliente.ts';
import { carregarConteudo } from '../src/conteudo.ts';
import { compararComTools, Mapa } from '../src/mapa.ts';
import { PASTA_CONTEUDO } from '../src/servidor.ts';

try {
  const { curso, conceitos, aulas } = await carregarConteudo(PASTA_CONTEUDO);
  const mapa = Mapa.parse(JSON.parse(await readFile(new URL('../mapa-do-conhecimento.json', import.meta.url), 'utf8')));
  const cliente = await conectar();
  const { tools } = await cliente.listTools();
  await cliente.close();
  const problemas = compararComTools(mapa, tools);
  if (problemas.length > 0) throw new Error(`mapa e tools não batem:\n- ${problemas.join('\n- ')}`);
  console.log(`${curso.titulo}: ${conceitos.length} conceitos, ${aulas.length} aulas, ${tools.length} tools. Tudo certo.`);
} catch (erro) {
  console.error(`Corrija antes de seguir: ${erro instanceof Error ? erro.message : String(erro)}`);
  process.exitCode = 1;
}
