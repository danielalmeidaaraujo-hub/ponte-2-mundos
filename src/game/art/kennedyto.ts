import Phaser from 'phaser';
import { PALETTE } from '../theme';

/**
 * Kennedyto: cachorro holográfico com aura azul, comunicador e guia do jogador.
 * Desenhado com formas vetoriais para funcionar sem assets externos.
 */
export function buildKennedyto(
  scene: Phaser.Scene,
  x: number,
  y: number,
  scale = 1,
  withParticles = true,
): Phaser.GameObjects.Container {
  const root = scene.add.container(x, y);
  const cyan = PALETTE.ice;

  const base = scene.add.graphics();
  // base do projetor
  base.fillStyle(0x06121a, 0.9);
  base.fillEllipse(0, 198, 196, 44);
  base.lineStyle(2, cyan, 0.4);
  base.strokeEllipse(0, 198, 196, 44);
  base.lineStyle(1.5, cyan, 0.25);
  base.strokeEllipse(0, 198, 150, 28);
  base.fillStyle(cyan, 0.1);
  base.fillEllipse(0, 198, 120, 18);

  // cone de luz
  base.fillStyle(cyan, 0.05);
  base.fillPoints(
    [
      new Phaser.Math.Vector2(-74, 190),
      new Phaser.Math.Vector2(74, 190),
      new Phaser.Math.Vector2(42, -4),
      new Phaser.Math.Vector2(-42, -4),
    ],
    true,
  );
  base.lineStyle(1.5, cyan, 0.14);
  base.lineBetween(-74, 190, -42, -4);
  base.lineBetween(74, 190, 42, -4);

  root.add(base);

  const holo = scene.add.container(0, 0);

  const body = scene.add.graphics();
  // aura
  body.fillStyle(cyan, 0.07);
  body.fillCircle(0, -22, 96);
  body.fillStyle(cyan, 0.05);
  body.fillCircle(0, 92, 86);

  // corpo
  body.fillStyle(cyan, 0.12);
  body.fillRoundedRect(-42, 46, 84, 100, 32);
  body.lineStyle(2, cyan, 0.36);
  body.strokeRoundedRect(-42, 46, 84, 100, 32);

  // orelhas
  body.fillStyle(cyan, 0.16);
  body.fillTriangle(-58, -34, -74, 22, -30, -4);
  body.fillTriangle(58, -34, 74, 22, 30, -4);

  // cabeça
  body.fillStyle(cyan, 0.16);
  body.fillCircle(0, -22, 50);
  body.lineStyle(2, cyan, 0.5);
  body.strokeCircle(0, -22, 50);

  // focinho
  body.fillStyle(cyan, 0.1);
  body.fillEllipse(0, 6, 54, 38);
  body.lineStyle(1.5, cyan, 0.25);
  body.strokeEllipse(0, 6, 54, 38);

  // nariz
  body.fillStyle(cyan, 0.5);
  body.fillEllipse(0, -2, 16, 10);

  // olhos luminosos
  for (const ex of [-18, 18]) {
    body.fillStyle(cyan, 0.22);
    body.fillCircle(ex, -30, 12);
    body.fillStyle(0xe6ffff, 0.95);
    body.fillCircle(ex, -30, 5);
  }

  // linhas de varredura dentro da silhueta
  for (let sy = -70; sy <= 144; sy += 8) {
    let half = 0;
    if (sy < 28) {
      const dy = sy + 22;
      const chord = Math.sqrt(Math.max(0, 50 * 50 - dy * dy));
      half = chord;
    } else if (sy >= 46) {
      half = 40;
    }
    if (half > 2) {
      body.lineStyle(1, cyan, 0.07);
      body.lineBetween(-half, sy, half, sy);
    }
  }

  // anéis flutuantes
  body.lineStyle(2, cyan, 0.3);
  body.strokeEllipse(0, 150, 120, 26);
  body.lineStyle(1.5, cyan, 0.16);
  body.strokeEllipse(0, 150, 168, 38);

  holo.add(body);
  root.add(holo);

  if (withParticles && scene.textures.exists('mote')) {
    const emitter = scene.add.particles(0, 160, 'mote', {
      x: { min: -44, max: 44 },
      y: { min: -6, max: 6 },
      lifespan: 2400,
      speedY: { min: -95, max: -45 },
      speedX: { min: -12, max: 12 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.85, end: 0 },
      frequency: 180,
      blendMode: 'ADD',
      tint: 0x8df6e2,
    });
    root.add(emitter);
  }

  scene.tweens.add({
    targets: holo,
    y: -8,
    duration: 2600,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });

  scene.tweens.add({
    targets: holo,
    alpha: 0.9,
    duration: 140,
    yoyo: true,
    repeat: -1,
    repeatDelay: 2600,
    ease: 'Stepped',
  });

  root.setScale(scale);
  return root;
}
