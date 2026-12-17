import dados from './vocabulario.json';

/** Classe da palavra: define a cor da borda (chave de Fitzgerald, como no PODD). */
export type Classe = 'pessoa' | 'acao' | 'descreve' | 'coisa' | 'social' | 'nao' | 'lugar';

export interface Item {
  id: string;
  rotulo: string;
  classe: Classe;
  /** Texto falado, quando for diferente do rótulo. */
  fala?: string;
}

export interface Prancha {
  id: string;
  nome: string;
  /** id do item cuja figura aparece na aba. */
  icone: string;
  itens: Item[];
}

export const PRANCHAS = dados.pranchas as Prancha[];

export const ITENS = new Map<string, Item>(
  PRANCHAS.flatMap((p) => p.itens.map((i) => [i.id, i] as const)),
);

export const figura = (id: string) => `figuras/${id}.webp`;
