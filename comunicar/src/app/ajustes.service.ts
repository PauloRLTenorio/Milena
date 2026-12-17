import { Injectable, computed, signal } from '@angular/core';

export type Voz = 'francisca' | 'thalita' | 'antonio' | 'tablet';
/** esperar = toque durante a fala é ignorado (como o TD Snap); interromper = corta e fala a nova. */
export type ModoFala = 'esperar' | 'interromper';

export interface Ajustes {
  voz: Voz;
  modo: ModoFala;
  /** Tempo mínimo entre dois toques aceitos (ms). Evita toque duplo sem querer. */
  protecao: number;
  /** Barra no topo com as figuras tocadas. */
  barra: boolean;
  /** Palavra escrita em cima da figura. */
  rotulos: boolean;
  /** Figuras escondidas (o lugar delas fica vazio, nada muda de posição). */
  escondidos: string[];
}

const CHAVE = 'comunicar.ajustes.v1';

export const PADRAO: Ajustes = {
  voz: 'francisca',
  modo: 'esperar',
  protecao: 300,
  barra: true,
  rotulos: true,
  escondidos: [],
};

@Injectable({ providedIn: 'root' })
export class AjustesService {
  readonly a = signal<Ajustes>(this.ler());
  readonly escondidos = computed(() => new Set(this.a().escondidos));

  mudar(parte: Partial<Ajustes>) {
    this.a.update((v) => ({ ...v, ...parte }));
    this.gravar();
  }

  alternarEscondido(id: string) {
    const s = new Set(this.a().escondidos);
    if (s.has(id)) s.delete(id);
    else s.add(id);
    this.mudar({ escondidos: [...s] });
  }

  restaurar() {
    this.a.set({ ...PADRAO });
    this.gravar();
  }

  private ler(): Ajustes {
    try {
      return { ...PADRAO, ...JSON.parse(localStorage.getItem(CHAVE) || '{}') };
    } catch {
      return { ...PADRAO };
    }
  }

  private gravar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(this.a()));
    } catch {
      /* armazenamento cheio ou bloqueado: segue sem gravar */
    }
  }
}
