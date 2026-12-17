import { Injectable, inject, signal } from '@angular/core';
import { AjustesService, Voz } from './ajustes.service';
import { ITENS, Item } from './vocabulario';

/**
 * Fala das figuras.
 * As vozes gravadas (MP3 de voz neural) tocam pelo Web Audio: resposta
 * imediata e sem internet (o app guarda os arquivos no tablet).
 * "tablet" usa a voz do próprio aparelho (como no site VJ), e ela também
 * é a reserva se um arquivo faltar.
 */
@Injectable({ providedIn: 'root' })
export class VozService {
  private ajustes = inject(AjustesService);
  private ctx?: AudioContext;
  private buffers = new Map<string, AudioBuffer>();
  private carregando = new Map<string, Promise<AudioBuffer | null>>();
  private fonte?: AudioBufferSourceNode;
  private vez = 0;
  private frase = 0;
  private reserva?: ReturnType<typeof setTimeout>;

  /** id da figura que está sendo falada agora (ou null). */
  readonly falando = signal<string | null>(null);

  /** Chamar dentro de um toque: o navegador só libera o som depois de um gesto. */
  desbloquear() {
    if (!this.ctx) {
      const C = window.AudioContext || (window as any).webkitAudioContext;
      if (C) {
        this.ctx = new C();
        this.preparar();
      }
    }
    if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }

  /** Decodifica todas as falas da voz escolhida (fica pronto para responder na hora). */
  preparar(voz: Voz = this.ajustes.a().voz) {
    if (voz === 'tablet' || !this.ctx) return;
    for (const id of ITENS.keys()) this.carregar(voz, id);
  }

  /** Fala a figura. Devolve false se o toque foi ignorado (modo "esperar terminar"). */
  falar(item: Item): boolean {
    if (this.falando() && this.ajustes.a().modo === 'esperar') return false;
    this.parar();
    this.tocar(item, this.ajustes.a().voz);
    return true;
  }

  /** Fala a frase inteira, uma figura depois da outra. */
  async falarFrase(itens: Item[]) {
    if (!itens.length) return;
    if (this.falando() && this.ajustes.a().modo === 'esperar') return;
    this.parar();
    const minha = this.frase;
    for (const it of itens) {
      if (minha !== this.frase) return;
      await this.tocar(it, this.ajustes.a().voz);
      await new Promise((r) => setTimeout(r, 180));
    }
  }

  /** Amostra de uma voz (área da família). */
  amostra(voz: Voz) {
    this.desbloquear();
    this.parar();
    this.preparar(voz);
    this.tocar(ITENS.get('feliz')!, voz);
  }

  parar() {
    this.vez++;
    this.frase++;
    clearTimeout(this.reserva);
    try {
      this.fonte?.stop();
    } catch {
      /* já tinha parado */
    }
    this.fonte = undefined;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    this.falando.set(null);
  }

  private tocar(item: Item, voz: Voz): Promise<void> {
    const minha = ++this.vez;
    this.falando.set(item.id);
    return new Promise<void>((resolve) => {
      let feito = false;
      const terminar = () => {
        if (feito) return;
        feito = true;
        clearTimeout(this.reserva);
        if (this.vez === minha) this.falando.set(null);
        resolve();
      };
      const sintetizar = () => this.sintetizar(item.fala ?? item.rotulo, terminar);

      if (voz === 'tablet' || !this.ctx) return sintetizar();
      this.carregar(voz, item.id).then((buf) => {
        if (this.vez !== minha) return terminar();
        if (!buf || !this.ctx) return sintetizar();
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.ctx.destination);
        src.onended = terminar;
        this.fonte = src;
        src.start();
        // Se o aparelho não avisar o fim, libera mesmo assim.
        this.reserva = setTimeout(terminar, buf.duration * 1000 + 800);
      });
    });
  }

  private carregar(voz: Voz, id: string): Promise<AudioBuffer | null> {
    const k = `${voz}/${id}`;
    const pronto = this.buffers.get(k);
    if (pronto) return Promise.resolve(pronto);
    const andamento = this.carregando.get(k);
    if (andamento) return andamento;
    const p = fetch(`voz/${k}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
      .then((b) => this.ctx!.decodeAudioData(b))
      .then((buf) => {
        this.buffers.set(k, buf);
        return buf;
      })
      .catch(() => null)
      .finally(() => this.carregando.delete(k));
    this.carregando.set(k, p);
    return p;
  }

  private sintetizar(texto: string, fim: () => void) {
    if (!('speechSynthesis' in window)) return fim();
    const vs = speechSynthesis.getVoices().filter((v) => /^pt/i.test(v.lang));
    const v =
      vs.find((v) => /pt[-_]BR/i.test(v.lang) && /google|luciana|felipe|francisca|microsoft/i.test(v.name)) ||
      vs.find((v) => /pt[-_]BR/i.test(v.lang)) ||
      vs[0];
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = v?.lang || 'pt-BR';
    if (v) u.voice = v;
    u.rate = 0.9;
    u.onend = fim;
    u.onerror = fim;
    speechSynthesis.speak(u);
    this.reserva = setTimeout(fim, 4000);
  }
}
