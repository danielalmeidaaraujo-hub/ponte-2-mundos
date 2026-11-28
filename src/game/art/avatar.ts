import Phaser from 'phaser';
import { PALETTE, darken, lighten } from '../theme';
import type { PlayerLook } from '../state';

export interface FurOption {
  name: string;
  base: number;
  shade: number;
  muzzle: number;
  inner: number;
}

export const FUR_OPTIONS: FurOption[] = [
  { name: 'Caramelo', base: 0xd79a5f, shade: 0xb5793f, muzzle: 0xf3dfc4, inner: 0xe8b3a8 },
  { name: 'Chocolate', base: 0x8a5a3c, shade: 0x6b4229, muzzle: 0xe4cdb4, inner: 0xd9a99e },
  { name: 'Creme', base: 0xe8d3ae, shade: 0xc9b089, muzzle: 0xfaf0dd, inner: 0xe3b8ac },
  { name: 'Carvão', base: 0x4a5560, shade: 0x333c46, muzzle: 0xc9d3d8, inner: 0xc79a95 },
  { name: 'Prata', base: 0xa9b8c4, shade: 0x8494a2, muzzle: 0xe8eff3, inner: 0xd7a9a4 },
  { name: 'Ruivo', base: 0xc86a3e, shade: 0x9f4c28, muzzle: 0xf0d6bd, inner: 0xdd9d8f },
];

export const ACCESSORY_COLORS: number[] = [PALETTE.teal, PALETTE.gold, PALETTE.orchid, PALETTE.magma];

const OUTLINE = 0x1b2530;

/** Desenha o cachorro humanoide do jogador em um Graphics centrado na origem. */
function drawAvatar(g: Phaser.GameObjects.Graphics, look: PlayerLook): void {
  const fur = FUR_OPTIONS[look.fur] ?? FUR_OPTIONS[0];

  // sombra no chão
  g.fillStyle(0x000000, 0.22);
  g.fillEllipse(0, 214, 168, 30);

  // orelhas (atrás da cabeça)
  if (look.ear === 'floppy') {
    g.fillStyle(fur.shade, 1);
    g.fillEllipse(-86, -4, 46, 120);
    g.fillEllipse(86, -4, 46, 120);
    g.fillStyle(fur.inner, 0.9);
    g.fillEllipse(-86, 2, 26, 84);
    g.fillEllipse(86, 2, 26, 84);
  } else {
    g.fillStyle(fur.shade, 1);
    g.fillTriangle(-92, -70, -34, -132, -16, -62);
    g.fillTriangle(92, -70, 34, -132, 16, -62);
    g.fillStyle(fur.inner, 0.85);
    g.fillTriangle(-80, -72, -44, -116, -32, -68);
    g.fillTriangle(80, -72, 44, -116, 32, -68);
  }

  // braços
  g.fillStyle(fur.shade, 1);
  g.fillRoundedRect(-100, 78, 44, 100, 22);
  g.fillRoundedRect(56, 78, 44, 100, 22);

  // tronco
  g.fillStyle(fur.base, 1);
  g.fillRoundedRect(-64, 50, 128, 148, 46);
  g.lineStyle(4, OUTLINE, 0.22);
  g.strokeRoundedRect(-64, 50, 128, 148, 46);

  // peito claro
  g.fillStyle(fur.muzzle, 0.95);
  g.fillEllipse(0, 126, 78, 96);

  // cabeça
  g.fillStyle(fur.base, 1);
  g.fillCircle(0, -42, 84);
  g.lineStyle(4, OUTLINE, 0.22);
  g.strokeCircle(0, -42, 84);

  // luz de contorno
  g.lineStyle(6, lighten(fur.base, 0.35), 0.32);
  g.beginPath();
  g.arc(0, -42, 78, Math.PI * 1.05, Math.PI * 1.45);
  g.strokePath();

  // tufo de pelo
  g.fillStyle(fur.base, 1);
  g.fillTriangle(-26, -114, -8, -150, 8, -112);
  g.fillTriangle(-4, -118, 14, -146, 26, -110);

  // focinho
  g.fillStyle(fur.muzzle, 1);
  g.fillEllipse(0, 2, 100, 70);

  // olhos
  g.fillStyle(0x1d2730, 1);
  g.fillEllipse(-33, -54, 22, 26);
  g.fillEllipse(33, -54, 22, 26);
  g.fillStyle(0xffffff, 0.95);
  g.fillCircle(-37, -60, 5);
  g.fillCircle(29, -60, 5);

  // sobrancelhas
  g.fillStyle(fur.shade, 0.9);
  g.fillRoundedRect(-48, -80, 30, 8, 4);
  g.fillRoundedRect(18, -80, 30, 8, 4);

  // nariz
  g.fillStyle(0x2a1d1c, 1);
  g.fillEllipse(0, -12, 36, 26);
  g.fillStyle(0xffffff, 0.45);
  g.fillEllipse(-8, -18, 10, 6);

  // boca
  g.lineStyle(3, 0x4a3330, 0.5);
  g.beginPath();
  g.moveTo(0, -2);
  g.lineTo(0, 8);
  g.strokePath();
  g.beginPath();
  g.arc(-10, 6, 11, 0.1 * Math.PI, 0.8 * Math.PI);
  g.strokePath();
  g.beginPath();
  g.arc(10, 6, 11, 0.2 * Math.PI, 0.9 * Math.PI);
  g.strokePath();

  // acessórios
  const color = look.accessoryColor;
  if (look.accessory === 'collar') {
    g.fillStyle(darken(color, 0.28), 1);
    g.fillRoundedRect(-44, 36, 88, 22, 11);
    g.fillStyle(color, 1);
    g.fillRoundedRect(-44, 34, 88, 18, 9);
    g.fillStyle(PALETTE.gold, 1);
    g.fillCircle(0, 58, 9);
    g.fillStyle(0xffffff, 0.5);
    g.fillCircle(-3, 55, 3);
  } else if (look.accessory === 'scarf') {
    g.fillStyle(darken(color, 0.2), 1);
    g.fillTriangle(28, 48, 80, 98, 22, 90);
    g.fillStyle(darken(color, 0.08), 1);
    g.fillTriangle(14, 48, 56, 102, 4, 92);
    g.fillStyle(color, 1);
    g.fillRoundedRect(-54, 30, 108, 24, 12);
    g.fillStyle(0xffffff, 0.16);
    g.fillRoundedRect(-54, 37, 108, 5, 2);
  } else if (look.accessory === 'goggles') {
    g.fillStyle(0x1d2b33, 1);
    g.fillRoundedRect(-72, -104, 144, 14, 7);
    g.fillStyle(color, 1);
    g.fillCircle(-34, -97, 26);
    g.fillCircle(34, -97, 26);
    g.fillStyle(0x0b2233, 1);
    g.fillCircle(-34, -97, 19);
    g.fillCircle(34, -97, 19);
    g.fillStyle(PALETTE.ice, 0.4);
    g.fillCircle(-34, -97, 14);
    g.fillCircle(34, -97, 14);
    g.fillStyle(0xffffff, 0.55);
    g.fillEllipse(-40, -103, 9, 6);
    g.fillEllipse(28, -103, 9, 6);
    g.fillStyle(color, 1);
    g.fillRoundedRect(-12, -101, 24, 8, 4);
  }
}

/** Cria o avatar completo, já pronto para ser posicionado e escalado. */
export function buildAvatar(
  scene: Phaser.Scene,
  x: number,
  y: number,
  look: PlayerLook,
  scale = 1,
): Phaser.GameObjects.Container {
  const g = scene.add.graphics();
  drawAvatar(g, look);
  const container = scene.add.container(x, y, [g]);
  container.setScale(scale);
  return container;
}
