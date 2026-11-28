import Phaser from 'phaser';
import {
  FONT_BODY,
  FONT_TITLE,
  GAME_HEIGHT,
  GAME_TAGLINE,
  GAME_TITLE,
  GAME_WIDTH,
  PALETTE,
  SCENES,
  textStyle,
  titleStyle,
  toHex,
} from '../theme';
import { buildKennedyto } from '../art/kennedyto';
import { GameButton, drawPanel, openModal } from '../ui/widgets';
import { openHelpModal } from '../ui/helpModal';
import { getSave } from '../state';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super(SCENES.menu);
  }

  create(): void {
    const save = getSave();
    this.cameras.main.fadeIn(420, 6, 16, 26);

    this.buildBackground();
    this.buildTitleBlock(save.profile !== null);
    this.buildGuide(save.profile?.nickname ?? null);
  }

  // ---------------------------------------------------------------- cenário

  private buildBackground(): void {
    const g = this.add.graphics();

    // céu
    g.fillGradientStyle(0x0f2c3d, 0x0f2c3d, 0x06101a, 0x06101a, 1);
    g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // auroras
    g.fillStyle(PALETTE.teal, 0.05);
    g.fillEllipse(1250, 430, 1000, 340);
    g.fillStyle(PALETTE.orchid, 0.045);
    g.fillEllipse(430, 300, 760, 280);

    // sol do reino
    g.fillStyle(PALETTE.gold, 0.06);
    g.fillCircle(1200, 320, 220);
    g.fillStyle(PALETTE.gold, 0.1);
    g.fillCircle(1200, 320, 140);
    g.fillStyle(PALETTE.goldSoft, 0.85);
    g.fillCircle(1200, 320, 58);
    g.fillStyle(0xffffff, 0.35);
    g.fillCircle(1182, 302, 18);

    // estrelas
    for (let i = 0; i < 90; i += 1) {
      const x = Phaser.Math.Between(20, GAME_WIDTH - 20);
      const y = Phaser.Math.Between(20, 560);
      const r = Phaser.Math.FloatBetween(0.7, 2);
      const alpha = Phaser.Math.FloatBetween(0.18, 0.75);
      g.fillStyle(0xffffff, alpha);
      g.fillCircle(x, y, r);
    }

    // colinas distantes
    g.fillStyle(0x0a1d28, 1);
    g.fillPoints(
      [
        new Phaser.Math.Vector2(0, 720),
        new Phaser.Math.Vector2(180, 600),
        new Phaser.Math.Vector2(420, 690),
        new Phaser.Math.Vector2(700, 580),
        new Phaser.Math.Vector2(980, 690),
        new Phaser.Math.Vector2(1260, 590),
        new Phaser.Math.Vector2(1600, 700),
        new Phaser.Math.Vector2(1600, 900),
        new Phaser.Math.Vector2(0, 900),
      ],
      true,
    );

    // cidade tecnológica no horizonte
    const city = this.add.graphics();
    city.fillStyle(0x0d2634, 1);
    const buildings = [
      { x: 60, w: 70, h: 150 },
      { x: 140, w: 46, h: 210 },
      { x: 196, w: 84, h: 120 },
      { x: 292, w: 54, h: 180 },
      { x: 356, w: 66, h: 100 },
      { x: 1240, w: 58, h: 140 },
      { x: 1310, w: 80, h: 200 },
      { x: 1400, w: 52, h: 120 },
      { x: 1462, w: 70, h: 170 },
    ];
    for (const b of buildings) {
      city.fillRoundedRect(b.x, 780 - b.h, b.w, b.h, 6);
      city.fillStyle(PALETTE.gold, 0.45);
      for (let wy = 790 - b.h; wy < 760; wy += 22) {
        for (let wx = b.x + 10; wx < b.x + b.w - 8; wx += 18) {
          city.fillRect(wx, wy, 4, 6);
        }
      }
      city.fillStyle(0x0d2634, 1);
    }
    city.fillStyle(PALETTE.teal, 0.3);
    city.fillRect(1240, 780 - 208, 80, 3);
    city.fillStyle(0x07141d, 1);
    city.fillRect(0, 778, GAME_WIDTH, 122);

    // partículas de luz
    if (this.textures.exists('mote')) {
      this.add.particles(0, 0, 'mote', {
        x: { min: 0, max: GAME_WIDTH },
        y: { min: 260, max: GAME_HEIGHT },
        lifespan: 9000,
        speedY: { min: -22, max: -6 },
        speedX: { min: -8, max: 8 },
        scale: { start: 0.4, end: 0 },
        alpha: { start: 0.45, end: 0 },
        frequency: 240,
        blendMode: 'ADD',
        tint: 0x8df6e2,
      });
    }
  }

  // ------------------------------------------------------------ título/menu

  private buildTitleBlock(hasProfile: boolean): void {
    this.add.text(140, 232, 'PROTÓTIPO · ETAPA 1', {
      ...textStyle(15, PALETTE.tealSoft),
      fontStyle: 'bold',
    });

    const title = this.add.text(140, 258, GAME_TITLE, titleStyle(110, PALETTE.ivory));
    title.setShadow(0, 8, '#030a10', 22, false, true);
    title.setStroke(toHex(PALETTE.tealDeep), 1.5);

    this.add.text(146, 400, 'Defenda o reino com suas Floraunas.', textStyle(26, PALETTE.mist));

    const divider = this.add.graphics();
    divider.lineStyle(2, PALETTE.teal, 0.4);
    divider.lineBetween(140, 452, 440, 452);
    divider.fillStyle(PALETTE.teal, 1);
    divider.fillCircle(452, 452, 3);

    const primary = new GameButton(this, 330, 540, {
      width: 380,
      height: 70,
      label: hasProfile ? 'Continuar jornada' : 'Iniciar jornada',
      fontSize: 27,
      onClick: () => this.startJourney(hasProfile),
    });
    primary.setScale(1);

    new GameButton(this, 330, 628, {
      width: 380,
      height: 58,
      label: 'Como funciona',
      variant: 'ghost',
      fontSize: 20,
      onClick: () => openHelpModal(this),
    });

    if (hasProfile) {
      new GameButton(this, 330, 706, {
        width: 380,
        height: 52,
        label: 'Editar personagem',
        variant: 'ghost',
        fontSize: 18,
        onClick: () => this.scene.start(SCENES.character),
      });
    }

    this.add
      .text(140, 842, 'protótipo v0.1 · título provisório', textStyle(14, PALETTE.mist))
      .setAlpha(0.65);
  }

  private startJourney(hasProfile: boolean): void {
    this.cameras.main.fadeOut(220, 6, 16, 26);
    this.time.delayedCall(230, () => {
      this.scene.start(hasProfile ? SCENES.map : SCENES.character);
    });
  }

  // -------------------------------------------------------------- Kennedyto

  private buildGuide(nickname: string | null): void {
    buildKennedyto(this, 1230, 500, 1.12).setDepth(2);

    const bubble = this.add.graphics().setDepth(3);
    drawPanel(bubble, 950, 118, 570, 152, {
      radius: 24,
      glowAlpha: 0.12,
      fillAlpha: 0.96,
    });
    bubble.fillStyle(PALETTE.slate, 0.96);
    bubble.fillTriangle(1170, 268, 1230, 268, 1194, 302);

    this.add
      .text(980, 96, 'KENNEDYTO · GUIA', { ...textStyle(14, PALETTE.tealSoft), fontStyle: 'bold' })
      .setDepth(4);

    const message = nickname
      ? `Bem-vindo de volta, ${nickname}. O mapa do reino está pronto para ser explorado.`
      : 'Olá! Eu sou Kennedyto, seu guia neste reino. Vamos criar seu personagem e conhecer o mapa?';

    this.add
      .text(980, 142, message, {
        ...textStyle(19, PALETTE.ivory),
        wordWrap: { width: 510, useAdvancedWrap: true },
        lineSpacing: 6,
      })
      .setDepth(4);

    this.add
      .text(950, 286, GAME_TAGLINE, textStyle(13, PALETTE.mist))
      .setAlpha(0.55)
      .setDepth(4);
  }

  // ------------------------------------------------------------------ ajuda

  private openHelp(): void {
    openModal(this, 800, 680, (body, close) => {
      body.add(
        this.add.text(0, -252, 'Como funciona', titleStyle(34, PALETTE.ivory)).setOrigin(0.5),
      );
      body.add(
        this.add
          .text(0, -206, 'O ciclo de energia das Floraunas', textStyle(17, PALETTE.mist))
          .setOrigin(0.5),
      );

      const steps = [
        'Os girassóis produzem Sóis.',
        'Você coleta os Sóis no campo.',
        'A máquina de energia transforma os Sóis em eletricidade.',
        'A eletricidade abre cápsulas que contêm Floraunas.',
      ];

      steps.forEach((step, index) => {
        const y = -140 + index * 76;
        const badge = this.add.graphics();
        badge.fillStyle(PALETTE.teal, 0.16);
        badge.fillCircle(-300, y + 10, 22);
        badge.lineStyle(2, PALETTE.teal, 0.7);
        badge.strokeCircle(-300, y + 10, 22);
        body.add(badge);
        body.add(
          this.add
            .text(-300, y + 10, String(index + 1), titleStyle(20, PALETTE.tealSoft))
            .setOrigin(0.5),
        );
        body.add(
          this.add.text(-258, y, step, {
            ...textStyle(19, PALETTE.ivory),
            wordWrap: { width: 520, useAdvancedWrap: true },
            lineSpacing: 4,
          }),
        );
      });

      body.add(
        this.add
          .text(
            0,
            196,
            'Uma segunda função da máquina produz um Sol mais forte, usado para aprimorar as Floraunas.',
            {
              ...textStyle(15, PALETTE.goldSoft),
              wordWrap: { width: 640, useAdvancedWrap: true },
              align: 'center',
            },
          )
          .setOrigin(0.5, 0),
      );

      body.add(
        this.add
          .text(0, 258, 'Este sistema ainda não está jogável neste protótipo.', textStyle(13, PALETTE.mist))
          .setOrigin(0.5)
          .setAlpha(0.7),
      );

      body.add(
        new GameButton(this, 0, 300, {
          width: 220,
          height: 52,
          label: 'Entendi',
          fontSize: 19,
          onClick: close,
        }),
      );
    });
  }
}
