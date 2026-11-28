import Phaser from 'phaser';
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  PALETTE,
  SCENES,
  textStyle,
  titleStyle,
} from '../theme';
import { drawPadlock } from '../art/regionIcons';
import { GameButton, createPill, drawPanel, showToast } from '../ui/widgets';

const MAIN_PHASES = 6;

export class BridgeScene extends Phaser.Scene {
  private deck!: Phaser.Curves.Spline;

  constructor() {
    super(SCENES.bridge);
  }

  create(): void {
    this.cameras.main.fadeIn(320, 6, 16, 26);

    this.deck = new Phaser.Curves.Spline([
      new Phaser.Math.Vector2(220, 606),
      new Phaser.Math.Vector2(420, 566),
      new Phaser.Math.Vector2(620, 544),
      new Phaser.Math.Vector2(800, 538),
      new Phaser.Math.Vector2(980, 544),
      new Phaser.Math.Vector2(1180, 566),
      new Phaser.Math.Vector2(1380, 606),
    ]);

    this.buildBackground();
    this.buildSides();
    this.buildBridge();
    this.buildPhases();
    this.buildHeader();
    this.buildInfoPanel();
  }

  // ---------------------------------------------------------------- cenário

  private buildBackground(): void {
    const g = this.add.graphics();

    g.fillGradientStyle(0x131c33, 0x131c33, 0x070b14, 0x070b14, 1);
    g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // lua e estrelas
    g.fillStyle(PALETTE.gold, 0.06);
    g.fillCircle(800, 250, 150);
    g.fillStyle(PALETTE.goldSoft, 0.9);
    g.fillCircle(800, 250, 46);
    g.fillStyle(0xffffff, 0.3);
    g.fillCircle(788, 238, 14);

    for (let i = 0; i < 90; i += 1) {
      g.fillStyle(0xffffff, Phaser.Math.FloatBetween(0.12, 0.6));
      g.fillCircle(
        Phaser.Math.Between(10, GAME_WIDTH - 10),
        Phaser.Math.Between(10, 470),
        Phaser.Math.FloatBetween(0.6, 1.8),
      );
    }

    // abismo
    g.fillGradientStyle(0x0a1622, 0x0a1622, 0x1a0f1c, 0x1a0f1c, 1);
    g.fillRect(0, 520, GAME_WIDTH, 380);

    g.fillStyle(PALETTE.orchid, 0.06);
    g.fillEllipse(800, 760, 900, 220);
    g.fillStyle(PALETTE.teal, 0.04);
    g.fillEllipse(560, 700, 620, 180);

    if (this.textures.exists('mote')) {
      this.add.particles(0, 0, 'mote', {
        x: { min: 220, max: 1380 },
        y: { min: 620, max: 880 },
        lifespan: 7000,
        speedY: { min: -30, max: -10 },
        scale: { start: 0.4, end: 0 },
        alpha: { start: 0.35, end: 0 },
        frequency: 260,
        blendMode: 'ADD',
        tint: 0xb96bff,
      });
    }
  }

  private buildSides(): void {
    const g = this.add.graphics();

    // penhascos
    g.fillStyle(0x14212a, 1);
    g.fillPoints(
      [
        new Phaser.Math.Vector2(0, 470),
        new Phaser.Math.Vector2(120, 492),
        new Phaser.Math.Vector2(230, 540),
        new Phaser.Math.Vector2(260, 640),
        new Phaser.Math.Vector2(210, 900),
        new Phaser.Math.Vector2(0, 900),
      ],
      true,
    );
    g.fillPoints(
      [
        new Phaser.Math.Vector2(1600, 470),
        new Phaser.Math.Vector2(1480, 492),
        new Phaser.Math.Vector2(1370, 540),
        new Phaser.Math.Vector2(1340, 640),
        new Phaser.Math.Vector2(1390, 900),
        new Phaser.Math.Vector2(1600, 900),
      ],
      true,
    );

    g.fillStyle(0x1c2f33, 1);
    g.fillEllipse(110, 486, 300, 60);
    g.fillEllipse(1490, 486, 300, 60);

    // cidade tecnológica à esquerda
    const city = this.add.graphics();
    city.fillStyle(0x0d2634, 1);
    const towers = [
      { x: 20, w: 46, h: 150 },
      { x: 76, w: 34, h: 200 },
      { x: 120, w: 52, h: 120 },
      { x: 180, w: 30, h: 170 },
    ];
    for (const t of towers) {
      city.fillRoundedRect(t.x, 478 - t.h, t.w, t.h, 5);
      city.fillStyle(PALETTE.gold, 0.55);
      for (let wy = 488 - t.h; wy < 456; wy += 20) {
        for (let wx = t.x + 8; wx < t.x + t.w - 6; wx += 15) {
          city.fillRect(wx, wy, 3.5, 5);
        }
      }
      city.fillStyle(0x0d2634, 1);
    }
    city.fillStyle(PALETTE.teal, 0.7);
    city.fillRect(80, 478 - 208, 26, 3);

    // construções antigas à direita
    const ruins = this.add.graphics();
    ruins.fillStyle(0xc9b18a, 0.85);
    ruins.fillRoundedRect(1410, 430, 150, 12, 3);
    for (const cx of [1430, 1462, 1494, 1526]) {
      ruins.fillRect(cx, 384, 12, 48);
      ruins.fillStyle(0xe3d2ae, 1);
      ruins.fillRect(cx - 3, 380, 18, 6);
      ruins.fillStyle(0xc9b18a, 0.85);
    }
    ruins.fillStyle(0xe3d2ae, 0.9);
    ruins.fillTriangle(1406, 382, 1564, 382, 1485, 344);
    ruins.lineStyle(2, 0x8a7658, 0.6);
    ruins.lineBetween(1406, 382, 1564, 382);

    // rótulos dos lados
    createPill(this, 160, 336, 'Cidade Tecnológica', { color: PALETTE.teal, fontSize: 12 });
    createPill(this, 1440, 336, 'Construções Antigas', { color: PALETTE.gold, fontSize: 12 });
  }

  private buildBridge(): void {
    const g = this.add.graphics();
    const pts = this.deck.getPoints(160);

    // arcos e pilares
    for (const t of [0.18, 0.36, 0.54, 0.72, 0.88]) {
      const p = this.deck.getPoint(t);
      g.lineStyle(11, 0x3c3126, 1);
      g.beginPath();
      g.arc(p.x, p.y - 4, 58, 0, Math.PI);
      g.strokePath();
      g.lineStyle(4, 0x5a4a38, 0.9);
      g.beginPath();
      g.arc(p.x, p.y - 4, 58, 0, Math.PI);
      g.strokePath();
      g.fillStyle(0x3c3126, 1);
      g.fillRect(p.x - 62, p.y - 8, 9, 78);
      g.fillRect(p.x + 53, p.y - 8, 9, 78);
    }

    // sombra
    g.lineStyle(38, 0x040b12, 0.55);
    g.strokePoints(pts);

    // tabuleiro
    g.lineStyle(30, 0x4a3c2c, 1);
    g.strokePoints(pts);
    g.lineStyle(22, 0x6d5a41, 1);
    g.strokePoints(pts);
    g.lineStyle(5, 0x8f7957, 0.9);
    g.strokePoints(pts);

    // corrimão
    const rail = pts.map((p) => new Phaser.Math.Vector2(p.x, p.y - 34));
    g.lineStyle(3, 0x9d8560, 0.85);
    g.strokePoints(rail);
    for (let i = 0; i < pts.length; i += 8) {
      const p = pts[i];
      g.fillStyle(0x8a7458, 0.95);
      g.fillRect(p.x - 2.5, p.y - 34, 5, 34);
    }

    // lanternas
    for (const t of [0.08, 0.3, 0.5, 0.7, 0.92]) {
      const p = this.deck.getPoint(t);
      g.fillStyle(PALETTE.gold, 0.16);
      g.fillCircle(p.x, p.y - 46, 16);
      g.fillStyle(PALETTE.goldSoft, 0.95);
      g.fillCircle(p.x, p.y - 46, 5);
    }
  }

  // ----------------------------------------------------------------- fases

  private buildPhases(): void {
    for (let index = 0; index < MAIN_PHASES; index += 1) {
      const t = 0.1 + (index / (MAIN_PHASES - 1)) * 0.8;
      const p = this.deck.getPoint(t);
      this.buildPhaseNode(p.x, p.y - 20, index + 1);
    }
  }

  private buildPhaseNode(x: number, y: number, number: number): void {
    const container = this.add.container(x, y).setDepth(20);
    const available = number === 1;
    const accent = available ? PALETTE.gold : PALETTE.line;

    if (available) {
      const halo = this.add.graphics();
      halo.lineStyle(2.5, PALETTE.gold, 0.8);
      halo.strokeCircle(0, 0, 50);
      container.add(halo);
      this.tweens.add({
        targets: halo,
        alpha: { from: 0.2, to: 0.75 },
        scale: { from: 0.96, to: 1.1 },
        duration: 1900,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    const plate = this.add.graphics();
    plate.fillStyle(0x061520, 0.97);
    plate.fillCircle(0, 0, 42);
    plate.lineStyle(2, accent, available ? 0.85 : 0.4);
    plate.strokeCircle(0, 0, 42);
    plate.fillStyle(accent, available ? 0.12 : 0.05);
    plate.fillCircle(0, 0, 34);
    container.add(plate);

    container.add(
      this.add
        .text(0, 0, String(number), titleStyle(26, available ? PALETTE.goldSoft : PALETTE.mist))
        .setOrigin(0.5),
    );

    const lock = this.add.graphics();
    drawPadlock(lock, 28, -28, 0.7);
    container.add(lock);

    const label = this.add
      .text(0, 62, `Fase ${number}`, {
        ...textStyle(13, available ? PALETTE.goldSoft : PALETTE.mist),
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    const labelW = label.width + 22;
    const labelBg = this.add.graphics();
    labelBg.fillStyle(0x061520, 0.92);
    labelBg.fillRoundedRect(-labelW / 2, 51, labelW, 23, 11);
    labelBg.lineStyle(1, accent, available ? 0.5 : 0.25);
    labelBg.strokeRoundedRect(-labelW / 2, 51, labelW, 23, 11);
    container.add([labelBg, label]);

    container.setInteractive(new Phaser.Geom.Circle(0, 0, 48), Phaser.Geom.Circle.Contains);
    if (container.input) container.input.cursor = 'pointer';

    container.on('pointerover', () => {
      this.tweens.add({ targets: container, scale: 1.08, duration: 130, ease: 'Quad.easeOut' });
    });
    container.on('pointerout', () => {
      this.tweens.add({ targets: container, scale: 1, duration: 130, ease: 'Quad.easeOut' });
    });
    container.on('pointerup', () => {
      showToast(this, `Fase ${number} da ponte ainda será definida.`, PALETTE.gold);
    });
  }

  // ------------------------------------------------------------- cabeçalho

  private buildHeader(): void {
    new GameButton(this, 112, 56, {
      width: 168,
      height: 52,
      label: '‹ Mapa',
      variant: 'ghost',
      fontSize: 19,
      onClick: () => {
        this.cameras.main.fadeOut(200, 6, 16, 26);
        this.time.delayedCall(210, () => this.scene.start(SCENES.map));
      },
    }).setDepth(50);

    this.add
      .text(GAME_WIDTH / 2, 44, 'Ponte Agaxurisal', titleStyle(36, PALETTE.ivory))
      .setOrigin(0.5)
      .setDepth(50);
    this.add
      .text(
        GAME_WIDTH / 2,
        82,
        'Seis fases principais · acontecimentos nos dois lados',
        textStyle(14, PALETTE.mist),
      )
      .setOrigin(0.5)
      .setDepth(50);

    createPill(this, 1450, 56, 'Em desenvolvimento', { color: PALETTE.gold, fontSize: 12 }).setDepth(50);
  }

  // ---------------------------------------------------------------- painel

  private buildInfoPanel(): void {
    const panel = this.add.graphics().setDepth(40);
    drawPanel(panel, 200, 704, 1200, 150, { radius: 24, glowAlpha: 0.08 });

    this.add
      .text(232, 726, 'MECÂNICA DA PONTE', { ...textStyle(12, PALETTE.goldSoft), fontStyle: 'bold' })
      .setDepth(41);

    this.add
      .text(
        232,
        754,
        'Os dois lados da ponte estão ligados: durante certos momentos, uma batalha de um lado pode provocar consequências no outro.',
        {
          ...textStyle(16, PALETTE.ivory),
          wordWrap: { width: 780, useAdvancedWrap: true },
          lineSpacing: 4,
        },
      )
      .setDepth(41);

    this.add
      .text(
        232,
        806,
        'Exemplo: Floraunas posicionadas no lado esquerdo podem cair ou ser perdidas enquanto o jogador enfrenta acontecimentos no lado direito.',
        {
          ...textStyle(14, PALETTE.mist),
          wordWrap: { width: 820, useAdvancedWrap: true },
          lineSpacing: 4,
        },
      )
      .setDepth(41);

    const status = createPill(this, 1284, 744, 'Fases em definição', {
      color: PALETTE.gold,
      fontSize: 11,
    });
    status.setDepth(41);
  }
}
