import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { AjustesService } from './ajustes.service';
import { Familia } from './familia/familia';
import { Item, PRANCHAS, figura } from './vocabulario';
import { VozService } from './voz.service';

@Component({
  selector: 'app-root',
  imports: [Familia],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly aj = inject(AjustesService);
  protected readonly voz = inject(VozService);
  protected readonly pranchas = PRANCHAS;
  protected readonly figura = figura;

  protected readonly atual = signal(PRANCHAS[0].id);
  protected readonly prancha = computed(() => PRANCHAS.find((p) => p.id === this.atual())!);
  protected readonly frase = signal<Item[]>([]);
  protected readonly editando = signal(false);
  protected readonly familia = signal(false);
  protected readonly segurando = signal(false);
  protected readonly dica = signal(false);

  private ultimoToque = 0;
  private timerSegurar?: ReturnType<typeof setTimeout>;
  private timerDica?: ReturnType<typeof setTimeout>;

  /** Primeiro toque em qualquer lugar libera o som e prepara as vozes. */
  @HostListener('document:pointerdown')
  liberarSom() {
    this.voz.desbloquear();
  }

  /** Botão "voltar" do Android fecha a área da família em vez de sair do app. */
  @HostListener('window:popstate')
  voltar() {
    if (this.familia()) this.familia.set(false);
  }

  tocar(item: Item) {
    this.voz.desbloquear();
    if (this.editando()) {
      this.aj.alternarEscondido(item.id);
      return;
    }
    const agora = performance.now();
    if (agora - this.ultimoToque < this.aj.a().protecao) return;
    if (!this.voz.falar(item)) return;
    this.ultimoToque = agora;
    navigator.vibrate?.(12);
    if (this.aj.a().barra) this.frase.update((f) => [...f, item].slice(-8));
  }

  irPara(id: string) {
    this.atual.set(id);
  }

  falarFrase() {
    this.voz.desbloquear();
    this.voz.falarFrase(this.frase());
  }

  apagarUltima() {
    this.frase.update((f) => f.slice(0, -1));
  }

  limpar() {
    this.voz.parar();
    this.frase.set([]);
  }

  // ---- área da família: segurar a engrenagem 1,5 s ----
  comecarSegurar(e: PointerEvent) {
    e.preventDefault();
    this.segurando.set(true);
    clearTimeout(this.timerSegurar);
    this.timerSegurar = setTimeout(() => {
      this.segurando.set(false);
      this.abrirFamilia();
    }, 1500);
  }

  pararSegurar() {
    if (!this.segurando()) return;
    clearTimeout(this.timerSegurar);
    this.segurando.set(false);
    this.dica.set(true);
    clearTimeout(this.timerDica);
    this.timerDica = setTimeout(() => this.dica.set(false), 2500);
  }

  abrirFamilia() {
    this.dica.set(false);
    this.voz.parar();
    this.familia.set(true);
    history.pushState({ familia: true }, '');
  }

  fecharFamilia() {
    if (history.state?.familia) history.back();
    else this.familia.set(false);
  }

  editarFiguras() {
    this.fecharFamilia();
    this.editando.set(true);
  }
}
