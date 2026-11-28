import Phaser from 'phaser';
import { SCENES } from '../theme';

/** Prepara texturas geradas em código e inicia o menu. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.boot);
  }

  create(): void {
    this.createMoteTexture();
    this.scene.start(SCENES.menu);
  }

  /** Partícula suave (usada nas luzes, hologramas e no mapa). */
  private createMoteTexture(): void {
    if (this.textures.exists('mote')) return;

    const canvas = this.textures.createCanvas('mote', 64, 64);
    if (!canvas) return;

    const ctx = canvas.getContext();
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.4, 'rgba(255,255,255,0.55)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    canvas.refresh();
  }
}
