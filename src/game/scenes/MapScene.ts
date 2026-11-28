import Phaser from 'phaser';
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  PALETTE,
  SCENES,
  textStyle,
  titleStyle,
} from '../theme';
import { buildAvatar } from '../art/avatar';
import { drawPadlock, drawRegionIcon } from '../art/regionIcons';
import { GameButton, createPill, drawPanel, openModal } from '../ui/widgets';
import { openHelpModal } from '../ui/helpModal';
import { getSave, isRegionUnlocked, resetProgress } from '../state';
import { MAP_BRANCH, MAP_ROUTE, REGIONS, getRegion } from '../regions';
import type { RegionDef } from '../regions';

const PANEL = { x: 60, y: 112, w: 1480, h: 730 };

const LAND: number[][] = [
  [200, 640],
  [150, 520],
  [190, 400],
  [300, 320],
  [420, 260],
  [520, 190],
  [660, 220],
  [760, 170],
  [900, 200],
  [1000, 160],
  [1130, 210],
  [1250, 190],
  [1360, 270],
  [1400, 400],
  [1350, 520],
  [1410, 640],
  [1320, 740],
  [1150, 780],
  [980, 760],
  [820, 800],
  [640, 770],
  [480, 800],
  [330, 750],
  [240, 700],
];

export class MapScene extends Phaser.Scene {
  constructor() {
    super(SCENES.map);
  }

  create(): void {
    const save = getSave();
    if (!save.profile) {
      this.scene.start(SCENES.character);
      return;
    }

    this.cameras.main.fadeIn(320, 6, 16, 26);

    this.buildBackground();
    this.buildPanelArt();
    this.buildPath();
    this.buildNodes();
    this.buildHeader(save.profile.nickname, save.profile.look.fur);
    this.buildFooter();
  }

  // ---------------------------------------------------------------- cenário

  private buildBackground(): void {
    const g = this.add.graphics();
    g.fillGradientStyle(0x0b2233, 0x0b2233, 0x050d15, 0x050d15, 1);
    g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    g.fillStyle(PALETTE.teal, 0.04);
    g.fillCircle(320, 160, 380);
    g.fillStyle(PALETTE.orchid, 0.04);
    g.fillCircle(1320, 760, 420);

    for (let i = 0; i < 60; i += 1) {
      const x = Phaser.Math.Between(10, GAME_WIDTH - 10);
      const y = Phaser.Math.Between(10, GAME_HEIGHT - 10);
      g.fillStyle(0xffffff, Phaser.Math.FloatBetween(0.06, 0.3));
      g.fillCircle(x, y, Phaser.Math.FloatBetween(0.6, 1.6));
    }
  }

  private buildPanelArt(): void {
    const g = this.add.graphics().setDepth(1);
    drawPanel(g, PANEL.x, PANEL.y, PANEL.w, PANEL.h, { radius: 32, glowAlpha: 0.07 });

    // "oceano" interno
    g.fillStyle(0x0a2230, 0.9);
    g.fillRoundedRect(PANEL.x + 12, PANEL.y + 12, PANEL.w - 24, PANEL.h - 24, 26);
    g.fillStyle(0x0d2c3c, 0.5);
    g.fillEllipse(400, 700, 620, 300);
    g.fillEllipse(1250, 700, 520, 260);
    g.fillEllipse(760, 250, 700, 240);

    // massa de terra
    const points = LAND.map(([x, y]) => new Phaser.Math.Vector2(x, y));
    g.fillStyle(0x14323a, 1);
    g.fillPoints(points, true);
    g.lineStyle(3, 0x2f6a72, 0.4);
    g.strokePoints(points, true);

    // curvas de nível
    const centerX = 800;
    const centerY = 470;
    [0.93, 0.85].forEach((scale) => {
      const inner = LAND.map(
        ([x, y]) =>
          new Phaser.Math.Vector2(
            centerX + (x - centerX) * scale,
            centerY + (y - centerY) * scale,
          ),
      );
      g.lineStyle(1.5, PALETTE.teal, 0.06);
      g.strokePoints(inner, true);
    });

    // rios
    const rivers: Phaser.Math.Vector2[][] = [
      [
        new Phaser.Math.Vector2(930, 210),
        new Phaser.Math.Vector2(860, 340),
        new Phaser.Math.Vector2(930, 470),
        new Phaser.Math.Vector2(860, 620),
        new Phaser.Math.Vector2(900, 770),
      ],
      [
        new Phaser.Math.Vector2(560, 230),
        new Phaser.Math.Vector2(600, 360),
        new Phaser.Math.Vector2(540, 500),
        new Phaser.Math.Vector2(590, 640),
        new Phaser.Math.Vector2(540, 790),
      ],
    ];
    for (const river of rivers) {
      const curve = new Phaser.Curves.Spline(river);
      g.lineStyle(5, 0x1d5a6a, 0.45);
      g.strokePoints(curve.getPoints(60));
    }

    // vegetação decorativa
    const polygon = new Phaser.Geom.Polygon(points);
    const rnd = new Phaser.Math.RandomDataGenerator(['florauna-mapa']);
    for (let i = 0; i < 90; i += 1) {
      const x = rnd.between(160, 1440);
      const y = rnd.between(180, 800);
      if (!Phaser.Geom.Polygon.Contains(polygon, x, y)) continue;
      const size = rnd.between(5, 11);
      g.fillStyle(0x2f6a5a, rnd.realInRange(0.1, 0.24));
      g.fillTriangle(x - size, y + size, x + size, y + size, x, y - size);
    }

    // montanhas decorativas
    for (let i = 0; i < 9; i += 1) {
      const x = rnd.between(900, 1400);
      const y = rnd.between(220, 700);
      if (!Phaser.Geom.Polygon.Contains(polygon, x, y)) continue;
      g.fillStyle(0x2b4f6b, 0.2);
      g.fillTriangle(x - 18, y + 12, x + 18, y + 12, x, y - 16);
    }

    // bússola
    const cx = 200;
    const cy = 254;
    g.lineStyle(1.5, PALETTE.mist, 0.22);
    g.strokeCircle(cx, cy, 34);
    g.strokeCircle(cx, cy, 26);
    g.fillStyle(PALETTE.ivory, 0.55);
    g.fillTriangle(cx, cy - 26, cx - 7, cy, cx + 7, cy);
    g.fillStyle(PALETTE.mist, 0.3);
    g.fillTriangle(cx, cy + 26, cx - 7, cy, cx + 7, cy);
    g.lineStyle(1, PALETTE.mist, 0.2);
    g.lineBetween(cx - 26, cy, cx + 26, cy);
    this.add
      .text(cx, cy - 50, 'N', { ...textStyle(12, PALETTE.mist), fontStyle: 'bold' })
      .setOrigin(0.5)
      .setAlpha(0.6);

    this.buildLegend();
  }

  private buildLegend(): void {
    const x = 1130;
    const y = 168;
    const g = this.add.graphics().setDepth(2);

    this.add
      .text(x, y, 'LEGENDA', { ...textStyle(11, PALETTE.mist), fontStyle: 'bold' })
      .setAlpha(0.7)
      .setDepth(3);

    const entries: Array<{ label: string; color: number }> = [
      { label: 'Disponível', color: PALETTE.teal },
      { label: 'Evento especial', color: PALETTE.orchid },
    ];
    entries.forEach((entry, index) => {
      const ey = y + 28 + index * 26;
      g.fillStyle(entry.color, 0.9);
      g.fillCircle(x + 6, ey, 5);
      g.lineStyle(1, entry.color, 0.4);
      g.strokeCircle(x + 6, ey, 8);
      this.add.text(x + 20, ey - 8, entry.label, textStyle(12, PALETTE.mist)).setDepth(3);
    });

    const ly = y + 28 + entries.length * 26;
    drawPadlock(g, x + 6, ly - 2, 0.55);
    this.add.text(x + 20, ly - 8, 'Bloqueada', textStyle(12, PALETTE.mist)).setDepth(3);
  }

  // ----------------------------------------------------------------- caminho

  private buildPath(): void {
    const g = this.add.graphics().setDepth(5);

    const drawSegment = (fromId: string, toId: string, curveSign: number): void => {
      const from = getRegion(fromId);
      const to = getRegion(toId);
      if (!from || !to) return;

      const a = new Phaser.Math.Vector2(from.map.x, from.map.y);
      const b = new Phaser.Math.Vector2(to.map.x, to.map.y);
      const mid = a.clone().add(b).scale(0.5);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = (-dy / len) * 34 * curveSign;
      const ny = (dx / len) * 34 * curveSign;
      const control = new Phaser.Math.Vector2(mid.x + nx, mid.y + ny);
      const curve = new Phaser.Curves.QuadraticBezier(a, control, b);

      const active = isRegionUnlocked(from.id);
      const points = curve.getPoints(72);
      for (let i = 0; i < points.length; i += 4) {
        g.fillStyle(active ? PALETTE.teal : 0x3b6b78, active ? 0.8 : 0.32);
        g.fillCircle(points[i].x, points[i].y, active ? 3.2 : 2.4);
      }
    };

    MAP_ROUTE.forEach((id, index) => {
      if (index === 0) return;
      drawSegment(MAP_ROUTE[index - 1], id, index % 2 === 0 ? 1 : -1);
    });

    drawSegment(MAP_BRANCH[0], MAP_BRANCH[1], 1);
  }

  // ------------------------------------------------------------------- nós

  private buildNodes(): void {
    REGIONS.forEach((region) => this.createNode(region));
  }

  private createNode(region: RegionDef): void {
    const unlocked = isRegionUnlocked(region.id);
    const container = this.add.container(region.map.x, region.map.y).setDepth(20);

    if (unlocked) {
      const halo = this.add.graphics();
      halo.lineStyle(3, region.accent, 0.8);
      halo.strokeCircle(0, 0, 62);
      container.add(halo);
      this.tweens.add({
        targets: halo,
        alpha: { from: 0.2, to: 0.7 },
        scale: { from: 0.96, to: 1.14 },
        duration: 1900,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    const plate = this.add.graphics();
    plate.fillStyle(0x061520, 0.96);
    plate.fillCircle(0, 0, 58);
    plate.lineStyle(2, region.accent, unlocked ? 0.75 : 0.3);
    plate.strokeCircle(0, 0, 58);
    plate.fillStyle(region.accent, unlocked ? 0.1 : 0.04);
    plate.fillCircle(0, 0, 50);
    container.add(plate);

    const icon = this.add.graphics();
    drawRegionIcon(icon, region.id);
    container.add(icon);

    if (!unlocked) {
      const shade = this.add.graphics();
      shade.fillStyle(0x030a10, 0.55);
      shade.fillCircle(0, 0, 52);
      container.add(shade);

      const lockBadge = this.add.graphics();
      lockBadge.fillStyle(0x0a1a24, 1);
      lockBadge.fillCircle(40, -40, 17);
      lockBadge.lineStyle(1.5, PALETTE.line, 0.8);
      lockBadge.strokeCircle(40, -40, 17);
      drawPadlock(lockBadge, 40, -38, 0.85);
      container.add(lockBadge);
    }

    const labelText = this.add
      .text(0, 82, region.short, {
        ...textStyle(16, unlocked ? PALETTE.ivory : PALETTE.mist),
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    const labelW = labelText.width + 28;

    const labelBg = this.add.graphics();
    labelBg.fillStyle(0x061520, 0.9);
    labelBg.fillRoundedRect(-labelW / 2, 68, labelW, 28, 14);
    labelBg.lineStyle(1, region.accent, unlocked ? 0.45 : 0.2);
    labelBg.strokeRoundedRect(-labelW / 2, 68, labelW, 28, 14);

    container.add([labelBg, labelText]);

    if (region.kind === 'event') {
      container.add(
        this.add
          .text(0, 106, 'evento especial', { ...textStyle(10, PALETTE.orchidSoft), fontStyle: 'bold' })
          .setOrigin(0.5)
          .setAlpha(0.9),
      );
    }

    if (unlocked) {
      const badgeText = this.add
        .text(0, -86, 'DISPONÍVEL', {
          ...textStyle(10, PALETTE.tealDeep),
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      const badgeW = badgeText.width + 18;
      const badgeBg = this.add.graphics();
      badgeBg.fillStyle(PALETTE.teal, 0.18);
      badgeBg.fillRoundedRect(-badgeW / 2, -95, badgeW, 18, 9);
      badgeBg.lineStyle(1, PALETTE.teal, 0.55);
      badgeBg.strokeRoundedRect(-badgeW / 2, -95, badgeW, 18, 9);
      container.add([badgeBg, badgeText]);
    }

    container.setSize(160, 200);
    container.setInteractive(new Phaser.Geom.Circle(0, 0, 66), Phaser.Geom.Circle.Contains);
    if (container.input) container.input.cursor = 'pointer';

    container.on('pointerover', () => {
      this.tweens.add({ targets: container, scale: 1.07, duration: 140, ease: 'Quad.easeOut' });
    });
    container.on('pointerout', () => {
      this.tweens.add({ targets: container, scale: 1, duration: 140, ease: 'Quad.easeOut' });
    });
    container.on('pointerup', () => {
      if (unlocked) this.openRegion(region);
      else this.openLocked(region);
    });
  }

  // ---------------------------------------------------------------- cabeçalho

  private buildHeader(nickname: string, fur: number): void {
    const chip = this.add.graphics().setDepth(40);
    drawPanel(chip, 48, 24, 384, 74, { radius: 22, glowAlpha: 0.08 });

    buildAvatar(this, 96, 62, getSave().profile!.look, 0.15).setDepth(41);

    this.add
      .text(136, 44, nickname, { ...textStyle(21, PALETTE.ivory), fontStyle: 'bold' })
      .setDepth(41);
    this.add.text(136, 70, 'Explorador do reino', textStyle(13, PALETTE.mist)).setDepth(41).setAlpha(0.8);

    this.add
      .text(GAME_WIDTH / 2, 40, 'Mapa do Reino', titleStyle(33, PALETTE.ivory))
      .setOrigin(0.5)
      .setDepth(41);
    this.add
      .text(GAME_WIDTH / 2, 76, 'Toque em uma região para explorar', textStyle(14, PALETTE.mist))
      .setOrigin(0.5)
      .setDepth(41);

    new GameButton(this, 1508, 60, {
      width: 150,
      height: 54,
      label: 'Menu',
      variant: 'ghost',
      fontSize: 19,
      onClick: () => this.openMenu(nickname),
    }).setDepth(42);
  }

  private buildFooter(): void {
    this.add
      .text(
        GAME_WIDTH / 2,
        872,
        'As regiões são liberadas conforme a história avança.',
        textStyle(13, PALETTE.mist),
      )
      .setOrigin(0.5)
      .setDepth(40)
      .setAlpha(0.6);
  }

  // --------------------------------------------------------------- navegação

  private openRegion(region: RegionDef): void {
    this.cameras.main.fadeOut(220, 6, 16, 26);
    const isBridge = region.id === 'ponte-agachurisso';
    this.time.delayedCall(230, () => {
      if (isBridge) this.scene.start(SCENES.bridge);
      else this.scene.start(SCENES.region, { regionId: region.id });
    });
  }

  private openLocked(region: RegionDef): void {
    openModal(this, 660, 500, (body, close) => {
      const emblem = this.add.container(0, -142).setScale(1.25);
      const g = this.add.graphics();
      drawRegionIcon(g, region.id);
      emblem.add(g);
      body.add(emblem);

      body.add(
        this.add.text(0, -42, region.name, titleStyle(28, PALETTE.ivory)).setOrigin(0.5),
      );
      body.add(createPill(this, 0, 4, 'Ainda bloqueada', { color: PALETTE.gold, fontSize: 12 }));

      body.add(
        this.add
          .text(0, 40, region.summary, {
            ...textStyle(16, PALETTE.mist),
            wordWrap: { width: 500, useAdvancedWrap: true },
            align: 'center',
            lineSpacing: 5,
          })
          .setOrigin(0.5, 0),
      );

      body.add(
        this.add
          .text(0, 148, 'As regiões são liberadas conforme a história avança.', textStyle(13, PALETTE.tealSoft))
          .setOrigin(0.5)
          .setAlpha(0.85),
      );

      body.add(
        new GameButton(this, 0, 196, {
          width: 190,
          height: 50,
          label: 'Entendi',
          fontSize: 18,
          onClick: close,
        }),
      );
    });
  }

  private openMenu(nickname: string): void {
    openModal(this, 640, 580, (body, close) => {
      body.add(this.add.text(0, -238, 'Menu', titleStyle(34, PALETTE.ivory)).setOrigin(0.5));
      body.add(
        this.add.text(0, -196, nickname, textStyle(15, PALETTE.mist)).setOrigin(0.5),
      );

      body.add(
        new GameButton(this, 0, -132, {
          width: 460,
          height: 56,
          label: 'Como funciona',
          variant: 'ghost',
          fontSize: 20,
          onClick: () => {
            close();
            this.time.delayedCall(200, () => openHelpModal(this));
          },
        }),
      );

      body.add(
        new GameButton(this, 0, -60, {
          width: 460,
          height: 56,
          label: 'Editar personagem',
          variant: 'ghost',
          fontSize: 20,
          onClick: () => {
            close();
            this.time.delayedCall(200, () => this.scene.start(SCENES.character));
          },
        }),
      );

      body.add(
        new GameButton(this, 0, 12, {
          width: 460,
          height: 56,
          label: 'Apagar progresso',
          variant: 'danger',
          fontSize: 20,
          onClick: () => {
            close();
            this.time.delayedCall(200, () => this.openResetConfirm());
          },
        }),
      );

      body.add(
        new GameButton(this, 0, 92, {
          width: 460,
          height: 56,
          label: 'Fechar',
          fontSize: 20,
          onClick: close,
        }),
      );

      body.add(
        this.add
          .text(0, 196, 'O progresso é salvo neste dispositivo.', textStyle(12, PALETTE.mist))
          .setOrigin(0.5)
          .setAlpha(0.65),
      );
    });
  }

  private openResetConfirm(): void {
    openModal(this, 580, 380, (body, close) => {
      body.add(
        this.add.text(0, -120, 'Apagar progresso?', titleStyle(28, PALETTE.ivory)).setOrigin(0.5),
      );
      body.add(
        this.add
          .text(
            0,
            -52,
            'Isso remove o personagem e o progresso salvo neste dispositivo. Não é possível desfazer.',
            {
              ...textStyle(16, PALETTE.mist),
              wordWrap: { width: 460, useAdvancedWrap: true },
              align: 'center',
              lineSpacing: 5,
            },
          )
          .setOrigin(0.5, 0),
      );

      body.add(
        new GameButton(this, -122, 96, {
          width: 210,
          height: 52,
          label: 'Cancelar',
          variant: 'ghost',
          fontSize: 18,
          onClick: close,
        }),
      );
      body.add(
        new GameButton(this, 122, 96, {
          width: 210,
          height: 52,
          label: 'Apagar',
          variant: 'danger',
          fontSize: 18,
          onClick: () => {
            resetProgress();
            close();
            this.cameras.main.fadeOut(260, 6, 16, 26);
            this.time.delayedCall(280, () => this.scene.start(SCENES.menu));
          },
        }),
      );
    });
  }
}
