/** Busca por palavras (BM25), sem serviço externo. Ignora acento, maiúscula e plural simples. */

const VAZIAS = new Set(
  'a o as os um uma uns umas de do da dos das em no na nos nas por pelo pela para pra com sem e ou que se eu meu minha seu sua me voce ele ela isso esse essa este esta como qual quais quando onde quanto quanta porque ser e sao foi esta estou fica ficou ficar ter tem tenho fazer faz faco devo posso mais muito ao aos'.split(' '),
);

export function palavras(texto: string): string[] {
  return (texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter((palavra) => palavra.length > 1 && !VAZIAS.has(palavra))
    .map((palavra) => (palavra.length > 3 ? palavra.replace(/s$/, '') : palavra));
}

export type Campo<T> = { peso: number; texto: (item: T) => string };
export type Achado<T> = { item: T; pontos: number };

export function criarBusca<T>(itens: T[], campos: Campo<T>[]): (consulta: string, limite: number) => Achado<T>[] {
  const documentos = itens.map((item) => {
    const contagem = new Map<string, number>();
    let tamanho = 0;
    for (const campo of campos) {
      for (const palavra of palavras(campo.texto(item))) {
        contagem.set(palavra, (contagem.get(palavra) ?? 0) + campo.peso);
        tamanho += campo.peso;
      }
    }
    return { item, contagem, tamanho };
  });
  const media = documentos.reduce((soma, d) => soma + d.tamanho, 0) / Math.max(documentos.length, 1);
  const presenca = new Map<string, number>();
  for (const { contagem } of documentos) {
    for (const palavra of contagem.keys()) presenca.set(palavra, (presenca.get(palavra) ?? 0) + 1);
  }

  return (consulta, limite) => {
    const termos = [...new Set(palavras(consulta))];
    return documentos
      .map(({ item, contagem, tamanho }) => {
        let pontos = 0;
        for (const termo of termos) {
          const vezes = contagem.get(termo);
          if (!vezes) continue;
          const em = presenca.get(termo) ?? 0;
          const raridade = Math.log(1 + (documentos.length - em + 0.5) / (em + 0.5));
          pontos += (raridade * vezes * 2.2) / (vezes + 1.2 * (0.25 + (0.75 * tamanho) / media));
        }
        return { item, pontos };
      })
      .filter((achado) => achado.pontos > 0)
      .sort((a, b) => b.pontos - a.pontos)
      .slice(0, limite);
  };
}
