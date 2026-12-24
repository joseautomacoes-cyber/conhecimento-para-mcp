import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { criarBusca, palavras } from '../src/busca.ts';
import { carregarConteudo, lerTrechos } from '../src/conteudo.ts';
import { PASTA_CONTEUDO } from '../src/servidor.ts';
import { calcularReceita } from '../src/tools/agir.ts';

let pasta: string;
beforeEach(async () => { pasta = await mkdtemp(join(tmpdir(), 'conteudo-')); await cp(PASTA_CONTEUDO, pasta, { recursive: true }); });
afterEach(() => rm(pasta, { recursive: true, force: true }));
const conceito = (cabecalho: string) => writeFile(join(pasta, 'conceitos', 'novo.md'), `---\n${cabecalho}\n---\nTexto.`);

it('recusa conceito que cita aula inexistente', async () => {
  await conceito('id: novo\ntitulo: Novo\nresumo: Um resumo\naulas: [aula-que-nao-existe]');
  await expect(carregarConteudo(pasta)).rejects.toThrow('a aula "aula-que-nao-existe" não existe');
});

it('recusa id repetido', async () => {
  await conceito('id: moagem\ntitulo: Outra\nresumo: Um resumo');
  await expect(carregarConteudo(pasta)).rejects.toThrow('aparece mais de uma vez');
});

it('diz em que arquivo falta o resumo', async () => {
  await conceito('id: novo\ntitulo: Novo');
  await expect(carregarConteudo(pasta)).rejects.toThrow('novo.md: resumo');
});

it('lê tempo com hora e recusa trecho sem tempo', () => {
  expect(lerTrechos('a.md', '[01:02:03] fala\ncontinua')).toEqual([{ inicio: '01:02:03', segundos: 3723, texto: 'fala continua' }]);
  expect(() => lerTrechos('a.md', 'fala solta')).toThrow('trecho sem tempo');
});

it('busca sem depender de acento, maiúscula ou plural', () => {
  expect(palavras('As Extrações do CAFÉ')).toEqual(['extracoe', 'cafe']);
  const buscar = criarBusca(['Moagem fina', 'Água quente'], [{ peso: 1, texto: (t) => t }]);
  expect(buscar('AGUAS', 5).map((a) => a.item)).toEqual(['Água quente']);
  expect(buscar('como faz', 5)).toEqual([]);
});

it('segue a receita dita na aula: 25 g para 400 g de água', () => {
  expect(calcularReceita(2, 200, 'equilibrado')).toEqual({ cafe_g: 25, agua_g: 400, pre_infusao_g: 50, proporcao: '1:16' });
});
