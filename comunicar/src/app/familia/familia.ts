import { Component, inject, output, signal } from '@angular/core';
import { AjustesService, Voz } from '../ajustes.service';
import { VozService } from '../voz.service';
import { Boca, FormaBoca } from './boca';

type Secao = 'ajustes' | 'usar' | 'fala' | 'instalar' | 'sobre';

interface GrupoSom {
  sons: string;
  forma: FormaBoca;
  como: string;
  palavras: string;
  pista: string;
}

@Component({
  selector: 'app-familia',
  imports: [Boca],
  templateUrl: './familia.html',
  styleUrl: './familia.css',
})
export class Familia {
  protected readonly aj = inject(AjustesService);
  protected readonly voz = inject(VozService);
  readonly fechar = output<void>();
  readonly editar = output<void>();

  protected readonly secao = signal<Secao>('ajustes');
  protected readonly secoes: { id: Secao; nome: string }[] = [
    { id: 'ajustes', nome: 'Ajustes' },
    { id: 'usar', nome: 'Como usar' },
    { id: 'fala', nome: 'Apoio à fala' },
    { id: 'instalar', nome: 'Instalar' },
    { id: 'sobre', nome: 'Sobre' },
  ];

  protected readonly vozes: { id: Voz; nome: string; nota: string }[] = [
    { id: 'francisca', nome: 'Francisca', nota: 'feminina, calma e clara (padrão)' },
    { id: 'thalita', nome: 'Thalita', nota: 'feminina, mais jovem' },
    { id: 'antonio', nome: 'Antônio', nota: 'masculina' },
    { id: 'tablet', nome: 'Voz do tablet', nota: 'a do próprio aparelho; muda de um tablet para outro' },
  ];

  protected readonly protecoes = [
    { ms: 0, nome: 'Desligada' },
    { ms: 300, nome: 'Leve' },
    { ms: 700, nome: 'Média' },
    { ms: 1200, nome: 'Forte' },
  ];

  protected readonly grupos: GrupoSom[] = [
    {
      sons: 'P, B, M',
      forma: 'labios',
      como: 'Os lábios se fecham e depois se abrem. No M, ficam fechados enquanto o som sai pelo nariz ("mmm" de comida gostosa).',
      palavras: 'papai, mamãe, bebê, bola, mais, pão',
      pista: 'Toque leve com o dedo nos dois lábios juntos, logo antes do som.',
    },
    {
      sons: 'F, V',
      forma: 'dentes-labio',
      como: 'Os dentes de cima encostam no lábio de baixo e o ar sai devagar, como soprar uma vela sem apagar.',
      palavras: 'faca, fofo, vovó, vovô, vai',
      pista: 'Mostre no espelho os dentes "mordendo" o lábio de baixo.',
    },
    {
      sons: 'T, D, N, L',
      forma: 'lingua-cima',
      como: 'A ponta da língua sobe e toca logo atrás dos dentes de cima. É o som de "nana".',
      palavras: 'tia, dá, nana, não, lua, leite',
      pista: 'Encoste um pouco de algo gostoso (ou o dedo limpo) atrás dos dentes de cima para mostrar onde a língua vai.',
    },
    {
      sons: 'K (C, QU), G',
      forma: 'lingua-fundo',
      como: 'A parte de trás da língua sobe e toca o céu da boca, lá no fundo. A ponta da língua fica embaixo.',
      palavras: 'casa, cocô, gato, água, aqui',
      pista: 'Toque leve no pescoço, embaixo do queixo, para ela sentir que o som sai "lá de trás".',
    },
    {
      sons: 'S, Z',
      forma: 'dentes-juntos',
      como: 'Os dentes ficam quase juntos, num sorriso, e o ar passa pelo meio fazendo "sss", como cobrinha.',
      palavras: 'sim, suco, sapo, zebra',
      pista: 'Passe o dedo devagar do canto da boca para fora enquanto faz "sss".',
    },
    {
      sons: 'A',
      forma: 'a',
      como: 'Boca bem aberta, queixo para baixo.',
      palavras: 'água, aí, já, dá',
      pista: 'Dedo leve embaixo do queixo acompanhando a boca abrir.',
    },
    {
      sons: 'I, E',
      forma: 'i',
      como: 'Lábios esticados para os lados, como um sorriso.',
      palavras: 'aqui, tia, ei, é',
      pista: 'Dedos nos cantos da boca puxando bem de leve para os lados.',
    },
    {
      sons: 'O',
      forma: 'o',
      como: 'Lábios em forma de roda, boca meio aberta.',
      palavras: 'olha, oi, bola, vovó',
      pista: 'Faça uma roda com os dedos perto da boca como modelo.',
    },
    {
      sons: 'U',
      forma: 'u',
      como: 'Biquinho: lábios para frente e bem fechadinhos.',
      palavras: 'uva, suco, tchau, tutu',
      pista: 'Dedos nas bochechas empurrando bem de leve para frente.',
    },
  ];

  falarAmostra(v: Voz) {
    this.aj.mudar({ voz: v });
    this.voz.amostra(v);
  }

  restaurar() {
    if (confirm('Voltar todos os ajustes ao padrão e mostrar todas as figuras?')) this.aj.restaurar();
  }
}
