import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'use letras minúsculas, números e hífen');

const Curso = z.object({
  titulo: z.string().min(1),
  descricao: z.string().min(1),
  publico: z.string().min(1),
});

const CabecalhoConceito = z.object({
  id,
  titulo: z.string().min(1),
  resumo: z.string().min(1).max(240),
  aulas: z.array(id).default([]),
  relacionados: z.array(id).default([]),
});

const CabecalhoAula = z.object({
  id,
  titulo: z.string().min(1),
  ordem: z.number().int().positive(),
  resumo: z.string().min(1).max(240),
  url: z.url().optional(),
});

export type Curso = z.infer<typeof Curso>;
export type Conceito = z.infer<typeof CabecalhoConceito> & { texto: string };
export type Trecho = { inicio: string; segundos: number; texto: string };
export type Aula = z.infer<typeof CabecalhoAula> & { trechos: Trecho[] };
export type Conteudo = { curso: Curso; conceitos: Conceito[]; aulas: Aula[] };

function separar(arquivo: string, bruto: string): { cabecalho: unknown; corpo: string } {
  const partes = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(bruto);
  if (!partes) throw new Error(`${arquivo}: falta o cabeçalho entre as linhas ---`);
  return { cabecalho: parse(partes[1]!), corpo: partes[2]!.trim() };
}

function validar<T>(arquivo: string, esquema: z.ZodType<T>, valor: unknown): T {
  const lido = esquema.safeParse(valor);
  if (lido.success) return lido.data;
  throw new Error(`${arquivo}: ${lido.error.issues.map((i) => `${i.path.join('.') || 'cabeçalho'} ${i.message}`).join('; ')}`);
}

/** Cada trecho da transcrição começa com o tempo: `[02:15] texto`. */
export function lerTrechos(arquivo: string, corpo: string): Trecho[] {
  const trechos = corpo
    .split(/\r?\n(?=\[)/)
    .map((bloco) => bloco.trim())
    .filter(Boolean)
    .map((bloco) => {
      const partes = /^\[(?:(\d+):)?(\d{1,2}):(\d{2})\]\s*([\s\S]+)$/.exec(bloco);
      if (!partes) throw new Error(`${arquivo}: trecho sem tempo no começo: "${bloco.slice(0, 40)}"`);
      const [, h, m, s, texto] = partes;
      return {
        inicio: [h, m, s].filter(Boolean).join(':'),
        segundos: Number(h ?? 0) * 3600 + Number(m) * 60 + Number(s),
        texto: texto!.replace(/\s+/g, ' ').trim(),
      };
    });
  if (trechos.length === 0) throw new Error(`${arquivo}: transcrição vazia`);
  return trechos;
}

async function lerPasta<T>(pasta: string, ler: (arquivo: string, bruto: string) => T): Promise<T[]> {
  const nomes = (await readdir(pasta)).filter((nome) => nome.endsWith('.md')).sort();
  return Promise.all(nomes.map(async (nome) => ler(nome, await readFile(join(pasta, nome), 'utf8'))));
}

function semRepetidos(tipo: string, itens: { id: string }[]): Set<string> {
  const vistos = new Set<string>();
  for (const item of itens) {
    if (vistos.has(item.id)) throw new Error(`${tipo}: o id "${item.id}" aparece mais de uma vez`);
    vistos.add(item.id);
  }
  return vistos;
}

export async function carregarConteudo(raiz: string): Promise<Conteudo> {
  const [cursoBruto, conceitos, aulas] = await Promise.all([
    readFile(join(raiz, 'curso.yaml'), 'utf8'),
    lerPasta(join(raiz, 'conceitos'), (arquivo, bruto): Conceito => {
      const { cabecalho, corpo } = separar(arquivo, bruto);
      if (!corpo) throw new Error(`${arquivo}: conceito sem texto`);
      return { ...validar(arquivo, CabecalhoConceito, cabecalho), texto: corpo };
    }),
    lerPasta(join(raiz, 'aulas'), (arquivo, bruto): Aula => {
      const { cabecalho, corpo } = separar(arquivo, bruto);
      return { ...validar(arquivo, CabecalhoAula, cabecalho), trechos: lerTrechos(arquivo, corpo) };
    }),
  ]);

  const idsConceitos = semRepetidos('conceitos', conceitos);
  const idsAulas = semRepetidos('aulas', aulas);
  for (const conceito of conceitos) {
    for (const aula of conceito.aulas) {
      if (!idsAulas.has(aula)) throw new Error(`conceito "${conceito.id}": a aula "${aula}" não existe`);
    }
    for (const outro of conceito.relacionados) {
      if (!idsConceitos.has(outro)) throw new Error(`conceito "${conceito.id}": o conceito "${outro}" não existe`);
    }
  }

  return {
    curso: validar('curso.yaml', Curso, parse(cursoBruto)),
    conceitos,
    aulas: aulas.sort((a, b) => a.ordem - b.ordem),
  };
}
