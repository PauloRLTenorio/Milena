import { Component, input } from '@angular/core';

export type FormaBoca = 'labios' | 'dentes-labio' | 'lingua-cima' | 'lingua-fundo' | 'dentes-juntos' | 'a' | 'i' | 'o' | 'u';

/** Desenho simples da boca (vista de frente) para cada grupo de sons. */
@Component({
  selector: 'app-boca',
  template: `
    <svg viewBox="0 0 200 140" role="img" [attr.aria-label]="'Boca: ' + forma()">
      <rect x="0" y="0" width="200" height="140" rx="22" fill="#fbe3d2" />
      @switch (forma()) {
        @case ('labios') {
          <path d="M38 72 Q68 50 100 60 Q132 50 162 72 Q100 80 38 72Z" fill="#cf5a55" />
          <path d="M38 72 Q100 80 162 72 Q134 104 100 104 Q66 104 38 72Z" fill="#e0736d" />
          <path d="M38 72 Q100 80 162 72" stroke="#8c2f2c" stroke-width="3" fill="none" />
        }
        @case ('dentes-labio') {
          <path d="M40 62 Q70 38 100 48 Q130 38 160 62 Q100 58 40 62Z" fill="#cf5a55" />
          <rect x="66" y="58" width="68" height="22" rx="4" fill="#fff" stroke="#d8d2c8" />
          <path d="M84 58v22M100 58v22M116 58v22" stroke="#e2ddd4" stroke-width="2" />
          <path d="M40 76 Q100 70 160 76 Q132 108 100 108 Q68 108 40 76Z" fill="#e0736d" />
          <path d="M66 76 L134 76 L134 82 L66 82Z" fill="#fff" />
        }
        @case ('lingua-cima') {
          <ellipse cx="100" cy="72" rx="56" ry="36" fill="#5a1d1d" />
          <rect x="64" y="38" width="72" height="14" rx="4" fill="#fff" />
          <path d="M62 104 Q64 70 100 50 Q136 70 138 104Z" fill="#ef8f9c" />
          <path d="M100 56 V96" stroke="#d76d7c" stroke-width="2" />
          <ellipse cx="100" cy="72" rx="56" ry="36" fill="none" stroke="#d1605a" stroke-width="12" />
        }
        @case ('lingua-fundo') {
          <ellipse cx="100" cy="72" rx="56" ry="38" fill="#5a1d1d" />
          <rect x="64" y="36" width="72" height="13" rx="4" fill="#fff" />
          <path d="M58 106 Q64 84 82 92 Q100 60 118 92 Q136 84 142 106Z" fill="#ef8f9c" />
          <ellipse cx="100" cy="72" rx="56" ry="38" fill="none" stroke="#d1605a" stroke-width="12" />
          <path d="M100 30 v-14 M93 23 l7 -8 7 8" stroke="#6b5bd6" stroke-width="3" fill="none" />
        }
        @case ('dentes-juntos') {
          <ellipse cx="100" cy="72" rx="66" ry="20" fill="#5a1d1d" />
          <rect x="50" y="58" width="100" height="14" rx="4" fill="#fff" />
          <rect x="54" y="72" width="92" height="13" rx="4" fill="#f3f0ea" />
          <ellipse cx="100" cy="72" rx="66" ry="20" fill="none" stroke="#d1605a" stroke-width="10" />
          <path d="M172 64 h18 M174 74 h22 M172 84 h18" stroke="#6b5bd6" stroke-width="3" stroke-linecap="round" />
        }
        @case ('a') {
          <ellipse cx="100" cy="72" rx="50" ry="44" fill="#5a1d1d" />
          <rect x="70" y="30" width="60" height="12" rx="4" fill="#fff" />
          <ellipse cx="100" cy="104" rx="34" ry="12" fill="#ef8f9c" />
          <ellipse cx="100" cy="72" rx="50" ry="44" fill="none" stroke="#d1605a" stroke-width="11" />
        }
        @case ('i') {
          <ellipse cx="100" cy="72" rx="68" ry="16" fill="#5a1d1d" />
          <rect x="48" y="60" width="104" height="10" rx="4" fill="#fff" />
          <ellipse cx="100" cy="72" rx="68" ry="16" fill="none" stroke="#d1605a" stroke-width="10" />
          <path d="M26 64 q-6 8 2 14 M174 64 q6 8 -2 14" stroke="#c98d72" stroke-width="3" fill="none" />
        }
        @case ('o') {
          <ellipse cx="100" cy="72" rx="28" ry="32" fill="#5a1d1d" />
          <ellipse cx="100" cy="72" rx="28" ry="32" fill="none" stroke="#d1605a" stroke-width="15" />
        }
        @case ('u') {
          <ellipse cx="100" cy="72" rx="26" ry="22" fill="#cf5a55" />
          <ellipse cx="100" cy="72" rx="9" ry="8" fill="#5a1d1d" />
          <path d="M82 58 l6 6 M118 58 l-6 6 M82 86 l6 -6 M118 86 l-6 -6 M76 72 h8 M116 72 h8" stroke="#8c2f2c" stroke-width="2.5" />
          <path d="M40 72 h18 M142 72 h18" stroke="#6b5bd6" stroke-width="3" />
          <path d="M52 66 l6 6 -6 6 M148 66 l-6 6 6 6" stroke="#6b5bd6" stroke-width="3" fill="none" />
        }
      }
    </svg>
  `,
  styles: `
    :host { display: block; }
    svg { width: 100%; height: auto; display: block; }
  `,
})
export class Boca {
  readonly forma = input.required<FormaBoca>();
}
