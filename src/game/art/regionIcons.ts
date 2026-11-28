import Phaser from 'phaser';
import { PALETTE } from '../theme';
import type { RegionId } from '../regions';

/** Cadeado simples usado nos nós bloqueados do mapa. */
export function drawPadlock(g: Phaser.GameObjects.Graphics, x: number, y: number, scale = 1): void {
  g.lineStyle(3 * scale, 0xdbe9ee, 0.9);
  g.beginPath();
  g.arc(x, y - 3 * scale, 7 * scale, Math.PI, Math.PI * 2);
  g.strokePath();
  g.fillStyle(0xdbe9ee, 0.95);
  g.fillRoundedRect(x - 10 * scale, y - 3 * scale, 20 * scale, 16 * scale, 4 * scale);
  g.fillStyle(0x13232c, 1);
  g.fillCircle(x, y + 4 * scale, 2.6 * scale);
}

function plate(g: Phaser.GameObjects.Graphics, base: number, accent: number): void {
  g.fillStyle(0x081820, 1);
  g.fillCircle(0, 0, 44);
  g.fillStyle(base, 1);
  g.fillCircle(0, 0, 42);
  g.fillStyle(accent, 0.1);
  g.fillCircle(0, 8, 34);
  g.lineStyle(2, accent, 0.5);
  g.strokeCircle(0, 0, 42);
}

/** Desenha o brasão de uma região, sempre centrado na origem e com raio 44. */
export function drawRegionIcon(g: Phaser.GameObjects.Graphics, id: RegionId): void {
  switch (id) {
    case 'cidade-tecnologica': {
      plate(g, 0x0e2b3a, PALETTE.teal);
      g.fillStyle(PALETTE.teal, 0.12);
      g.fillCircle(0, 10, 30);
      const towers = [
        { x: -26, w: 14, h: 38 },
        { x: -8, w: 16, h: 58 },
        { x: 12, w: 12, h: 32 },
        { x: 28, w: 9, h: 22 },
      ];
      for (const t of towers) {
        g.fillStyle(0x1d4f62, 1);
        g.fillRoundedRect(t.x, 26 - t.h, t.w, t.h, 3);
        g.fillStyle(PALETTE.gold, 0.75);
        for (let wy = 26 - t.h + 6; wy < 20; wy += 9) {
          g.fillRect(t.x + 4, wy, 2.5, 3.5);
          g.fillRect(t.x + t.w - 7, wy, 2.5, 3.5);
        }
      }
      g.lineStyle(2, PALETTE.tealSoft, 0.9);
      g.lineBetween(-8 + 8, 26 - 58, -8 + 8, 26 - 70);
      g.fillStyle(PALETTE.tealSoft, 1);
      g.fillCircle(0, 26 - 72, 2.6);
      g.fillStyle(0x0a2230, 1);
      g.fillRoundedRect(-40, 24, 80, 12, 6);
      break;
    }

    case 'ponte-agachurisso': {
      plate(g, 0x122b33, PALETTE.gold);
      g.fillStyle(0x16465a, 0.9);
      g.fillRoundedRect(-38, 16, 76, 22, 8);
      g.lineStyle(2, 0x3f8ba0, 0.55);
      g.lineBetween(-28, 27, -8, 27);
      g.lineBetween(4, 31, 24, 31);
      g.fillStyle(0xc9a97a, 1);
      g.fillRoundedRect(-40, -2, 80, 9, 4);
      g.lineStyle(7, PALETTE.sand, 1);
      g.beginPath();
      g.arc(0, 30, 30, Math.PI * 1.12, Math.PI * 1.88);
      g.strokePath();
      g.fillStyle(0xa98a63, 1);
      g.fillRect(-34, 4, 8, 20);
      g.fillRect(26, 4, 8, 20);
      g.lineStyle(2, 0xe8d3a8, 0.8);
      g.lineBetween(-36, -12, 36, -12);
      for (let px = -28; px <= 28; px += 14) {
        g.lineBetween(px, -12, px, -2);
      }
      break;
    }

    case 'construcoes-antigas': {
      plate(g, 0x2b2820, PALETTE.sand);
      g.fillStyle(0xbfa176, 1);
      g.fillRoundedRect(-38, 22, 76, 8, 3);
      g.fillRoundedRect(-32, 14, 64, 8, 3);
      for (const cx of [-24, -8, 8, 24]) {
        g.fillStyle(0xd9bd93, 1);
        g.fillRect(cx - 4, -16, 8, 30);
        g.fillStyle(0xe8d3ae, 1);
        g.fillRect(cx - 6, -18, 12, 4);
        g.fillRect(cx - 6, 12, 12, 4);
      }
      g.fillStyle(0xe0c69c, 1);
      g.fillTriangle(-34, -18, 34, -18, 0, -40);
      g.lineStyle(2, 0x8a6f4c, 0.7);
      g.lineBetween(-34, -18, 34, -18);
      g.fillStyle(0x8a6f4c, 0.5);
      g.fillCircle(0, -26, 4);
      break;
    }

    case 'pantano': {
      plate(g, 0x0d2a24, PALETTE.moss);
      g.fillStyle(0x0a3b3a, 0.85);
      g.fillEllipse(0, 26, 70, 24);
      g.lineStyle(2, 0x2f7a6a, 0.5);
      g.strokeEllipse(0, 26, 54, 16);
      g.lineStyle(6, 0x2c4a35, 1);
      g.beginPath();
      g.moveTo(-26, 30);
      g.lineTo(-20, 6);
      g.lineTo(-28, -12);
      g.lineTo(-18, -30);
      g.strokePath();
      g.lineStyle(3, 0x3a5a40, 1);
      g.beginPath();
      g.moveTo(-22, 4);
      g.lineTo(-4, -8);
      g.strokePath();
      g.fillStyle(0x1f4a3a, 0.98);
      g.fillCircle(-24, -32, 14);
      g.fillCircle(-8, -38, 16);
      g.fillCircle(10, -30, 12);
      g.lineStyle(2, 0x5b8f6a, 0.7);
      g.lineBetween(-14, -24, -12, 8);
      g.lineBetween(0, -26, 2, 2);
      const mushrooms = [
        { x: 16, y: 12, color: PALETTE.ice },
        { x: 28, y: 20, color: PALETTE.orchid },
        { x: 6, y: 20, color: 0x7fb8ff },
      ];
      for (const m of mushrooms) {
        g.fillStyle(m.color, 0.18);
        g.fillCircle(m.x, m.y - 4, 9);
        g.fillStyle(0xd8e6e0, 0.8);
        g.fillRect(m.x - 1.5, m.y - 2, 3, 7);
        g.fillStyle(m.color, 0.95);
        g.fillEllipse(m.x, m.y - 4, 11, 7);
      }
      g.fillStyle(0x7ff3de, 0.06);
      g.fillEllipse(0, 8, 82, 26);
      break;
    }

    case 'lago-sagrado': {
      plate(g, 0x0c2436, PALETTE.ice);
      g.fillStyle(0x123f52, 1);
      g.fillCircle(0, 6, 36);
      g.fillStyle(0x1b5a6e, 0.9);
      g.fillCircle(0, 6, 27);
      g.fillStyle(0x2b7d8f, 0.75);
      g.fillCircle(0, 6, 17);
      g.lineStyle(2, PALETTE.ice, 0.5);
      g.strokeEllipse(0, 6, 62, 24);
      g.strokeEllipse(0, 6, 44, 16);
      g.fillStyle(PALETTE.ice, 0.14);
      g.fillTriangle(-7, -36, 7, -36, 16, 6);
      g.fillStyle(0xffffff, 0.85);
      g.fillCircle(-14, -8, 2);
      g.fillCircle(12, 14, 2.4);
      g.fillCircle(-4, 20, 1.8);
      break;
    }

    case 'montanhas-congeladas': {
      plate(g, 0x0e2438, PALETTE.ice);
      g.fillStyle(0x2b4f6b, 1);
      g.fillTriangle(-38, 26, -8, -26, 20, 26);
      g.fillStyle(0x35607f, 1);
      g.fillTriangle(-4, 26, 24, -34, 44, 26);
      g.fillStyle(0xdff4ff, 0.95);
      g.fillTriangle(-8, -26, -18, -6, 2, -6);
      g.fillTriangle(24, -34, 12, -12, 36, -12);
      g.fillStyle(0xdff4ff, 0.9);
      g.fillCircle(26, -30, 6);
      g.fillStyle(PALETTE.ice, 0.12);
      g.fillCircle(26, -30, 12);
      g.fillStyle(0x0a2230, 1);
      g.fillRoundedRect(-40, 24, 80, 10, 5);
      break;
    }

    case 'rio-lotus': {
      plate(g, 0x0d2436, PALETTE.lotus);
      g.fillStyle(0x14405a, 0.95);
      g.fillEllipse(0, 10, 82, 50);
      g.lineStyle(2, PALETTE.lotus, 0.3);
      g.strokeEllipse(0, 10, 66, 38);
      g.strokeEllipse(0, 10, 48, 26);
      const petals = [
        { x: 0, y: -12, w: 20, h: 26, c: PALETTE.lotus },
        { x: -16, y: -2, w: 18, h: 24, c: 0xf3a9d8 },
        { x: 16, y: -2, w: 18, h: 24, c: 0xf3a9d8 },
        { x: -9, y: 12, w: 16, h: 20, c: PALETTE.lotus },
        { x: 9, y: 12, w: 16, h: 20, c: PALETTE.lotus },
      ];
      for (const p of petals) {
        g.fillStyle(p.c, 0.85);
        g.fillEllipse(p.x, p.y, p.w, p.h);
      }
      g.fillStyle(PALETTE.gold, 1);
      g.fillCircle(0, 2, 6);
      g.fillStyle(0xffffff, 0.6);
      g.fillCircle(-2, 0, 2.2);
      g.fillStyle(PALETTE.lotus, 0.16);
      g.fillCircle(0, 0, 34);
      break;
    }

    case 'regiao-vulcanica': {
      plate(g, 0x2a1410, PALETTE.magma);
      g.fillStyle(0x3a2320, 1);
      g.fillTriangle(-40, 28, 0, -30, 40, 28);
      g.fillStyle(0x1a0f0c, 1);
      g.fillEllipse(0, -26, 22, 9);
      g.fillStyle(PALETTE.magmaSoft, 0.3);
      g.fillCircle(0, -26, 14);
      g.lineStyle(3, PALETTE.magma, 0.95);
      g.beginPath();
      g.moveTo(0, -24);
      g.lineTo(-7, -6);
      g.lineTo(2, 4);
      g.lineTo(-5, 20);
      g.strokePath();
      g.lineStyle(2, PALETTE.magmaSoft, 0.8);
      g.beginPath();
      g.moveTo(4, -18);
      g.lineTo(10, 0);
      g.lineTo(6, 14);
      g.strokePath();
      g.fillStyle(0x6b5a58, 0.4);
      g.fillCircle(-8, -40, 7);
      g.fillCircle(3, -50, 9);
      g.fillCircle(-3, -60, 6);
      g.fillStyle(PALETTE.gold, 0.85);
      g.fillCircle(-16, -46, 2);
      g.fillCircle(14, -54, 1.8);
      g.fillStyle(0x0a0d12, 1);
      g.fillRoundedRect(-40, 26, 80, 10, 5);
      break;
    }
  }
}
