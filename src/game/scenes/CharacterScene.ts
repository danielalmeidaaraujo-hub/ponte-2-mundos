import Phaser from 'phaser';
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  PALETTE,
  SCENES,
  textStyle,
  titleStyle,
} from '../theme';
import { ACCESSORY_COLORS, FUR_OPTIONS, buildAvatar } from '../art/avatar';
import { GameButton, Swatch, drawPanel, showToast } from '../ui/widgets';
import { defaultLook, getSave, saveProfile } from '../state';
import type { Accessory, EarStyle, PlayerLook } from '../state';
import { openNameModal } from '../ui/nameModal';

const PREVIEW_X = 470;
const PREVIEW_Y = 560;

export class CharacterScene extends Phaser.Scene {
  private look: PlayerLook = defaultLook();
  private nickname = '';
  private avatar?: Phaser.GameObjects.Container;
  private nameButton?: GameButton;
  private plaqueText?: Phaser.GameObjects.Text;
  private furSwatches: Swatch[] = [];
  private colorSwatches: Swatch[] = [];
  private earButtons: GameButton[] = [];
  private accessoryButtons: GameButton[] = [];

  constructor() {
    super(SCENES.character);
  }

  create(): void {
    const save = getSave();
    this.look = save.profile ? { ...save.profile.look } : defaultLook();
    this.nickname = save.profile?.nickname ?? '';
    this.furSwatches = [];
    this.colorSwatches = [];
    this.earButtons = [];
    this.accessoryButtons = [];

    this.cameras.main.fadeIn(320, 6, 16, 26);

    this.buildBackground();
    this.buildHeader(save.profile !== null);
    this.buildPreview();
    this.buildPanel();
    this.refreshAvatar();
  }

  // ---------------------------------------------------------------- cenário

  private buildBackground(): void {
    const g = this.add.graphics();
    g.fillGradientStyle(0x0d2738, 0x0d2738, 0x06101a, 0x06101a, 1);
    g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    g.fillStyle(PALETTE.teal, 0.06);
    g.fillCircle(PREVIEW_X, 470, 300);
    g.fillStyle(PALETTE.orchid, 0.05);
    g.fillCircle(1180, 420, 420);

    for (let i = 0; i < 70; i += 1) {
      const x = Phaser.Math.Between(20, GAME_WIDTH - 20);
      const y = Phaser.Math.Between(20, 640);
      g.fillStyle(0xffffff, Phaser.Math.FloatBetween(0.12, 0.5));
      g.fillCircle(x, y, Phaser.Math.FloatBetween(0.7, 1.8));
    }

    if (this.textures.exists('mote')) {
      this.add.particles(0, 0, 'mote', {
        x: { min: 80, max: 820 },
        y: { min: 300, max: 800 },
        lifespan: 7000,
        speedY: { min: -24, max: -8 },
        scale: { start: 0.42, end: 0 },
        alpha: { start: 0.5, end: 0 },
        frequency: 320,
        blendMode: 'ADD',
        tint: 0x8df6e2,
      });
    }
  }

  private buildHeader(hasProfile: boolean): void {
    new GameButton(this, 112, 56, {
      width: 168,
      height: 52,
      label: 'Voltar',
      variant: 'ghost',
      fontSize: 19,
      onClick: () => {
        this.cameras.main.fadeOut(200, 6, 16, 26);
        this.time.delayedCall(210, () => {
          this.scene.start(hasProfile ? SCENES.map : SCENES.menu);
        });
      },
    });

    this.add
      .text(GAME_WIDTH / 2, 48, 'Crie seu personagem', titleStyle(34, PALETTE.ivory))
      .setOrigin(0.5);
    this.add
      .text(
        GAME_WIDTH / 2,
        84,
        'Escolha um apelido e a aparência do seu explorador',
        textStyle(15, PALETTE.mist),
      )
      .setOrigin(0.5);
  }

  // --------------------------------------------------------------- prévia

  private buildPreview(): void {
    const glow = this.add.graphics();
    glow.fillStyle(PALETTE.teal, 0.05);
    glow.fillCircle(PREVIEW_X, 500, 250);
    glow.fillStyle(PALETTE.teal, 0.07);
    glow.fillCircle(PREVIEW_X, 520, 170);

    const pedestal = this.add.graphics();
    pedestal.fillStyle(0x061520, 0.9);
    pedestal.fillEllipse(PREVIEW_X, 786, 380, 76);
    pedestal.lineStyle(2, PALETTE.teal, 0.32);
    pedestal.strokeEllipse(PREVIEW_X, 786, 380, 76);
    pedestal.fillStyle(PALETTE.teal, 0.07);
    pedestal.fillEllipse(PREVIEW_X, 782, 300, 48);

    const plaque = this.add.graphics();
    plaque.fillStyle(0x061520, 0.92);
    plaque.fillRoundedRect(PREVIEW_X - 190, 826, 380, 46, 23);
    plaque.lineStyle(1.5, PALETTE.line, 0.7);
    plaque.strokeRoundedRect(PREVIEW_X - 190, 826, 380, 46, 23);

    this.plaqueText = this.add
      .text(PREVIEW_X, 849, this.nickname || 'Sem apelido', {
        ...textStyle(18, PALETTE.ivory),
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
  }

  private refreshAvatar(): void {
    this.avatar?.destroy();
    this.avatar = buildAvatar(this, PREVIEW_X, PREVIEW_Y, this.look, 1.15);
  }

  // --------------------------------------------------------------- painel

  private buildPanel(): void {
    const panel = this.add.graphics();
    drawPanel(panel, 840, 140, 700, 700, { radius: 28, glowAlpha: 0.1 });

    this.add.text(880, 172, 'Aparência', titleStyle(28, PALETTE.ivory));

    const label = (text: string, y: number): void => {
      this.add
        .text(880, y, text, { ...textStyle(16, PALETTE.goldSoft), fontStyle: 'bold' })
        .setOrigin(0, 0.5);
    };

    // apelido
    label('APELIDO', 236);
    this.nameButton = new GameButton(this, 1190, 282, {
      width: 620,
      height: 56,
      label: this.nickname || 'Escolher apelido',
      variant: 'ghost',
      fontSize: 21,
      onClick: () => this.openNickname(),
    });

    // pelagem
    label('PELAGEM', 342);
    FUR_OPTIONS.forEach((fur, index) => {
      const swatch = new Swatch(this, 990 + index * 76, 392, fur.base, 46, () => this.selectFur(index));
      swatch.setSelected(index === this.look.fur);
      this.furSwatches.push(swatch);
    });

    // orelhas
    label('ORELHAS', 454);
    this.earButtons.push(
      new GameButton(this, 1030, 506, {
        width: 220,
        height: 52,
        label: 'Caídas',
        fontSize: 19,
        onClick: () => this.selectEar('floppy'),
      }),
      new GameButton(this, 1270, 506, {
        width: 220,
        height: 52,
        label: 'Em pé',
        fontSize: 19,
        onClick: () => this.selectEar('pointy'),
      }),
    );
    this.syncEarButtons();

    // acessório
    label('ACESSÓRIO', 570);
    const accessories: Array<{ id: Accessory; label: string }> = [
      { id: 'none', label: 'Nenhum' },
      { id: 'collar', label: 'Coleira' },
      { id: 'scarf', label: 'Cachecol' },
      { id: 'goggles', label: 'Óculos' },
    ];
    accessories.forEach((item, index) => {
      this.accessoryButtons.push(
        new GameButton(this, 954 + index * 160, 622, {
          width: 148,
          height: 52,
          label: item.label,
          fontSize: 17,
          onClick: () => this.selectAccessory(item.id),
        }),
      );
    });
    this.syncAccessoryButtons();

    // cor do acessório
    label('COR DO ACESSÓRIO', 686);
    ACCESSORY_COLORS.forEach((color, index) => {
      const swatch = new Swatch(this, 990 + index * 76, 736, color, 40, () =>
        this.selectAccessoryColor(color, index),
      );
      swatch.setSelected(color === this.look.accessoryColor);
      this.colorSwatches.push(swatch);
    });

    // confirmar
    new GameButton(this, 1190, 800, {
      width: 420,
      height: 62,
      label: 'Entrar no reino',
      fontSize: 24,
      onClick: () => this.confirm(),
    });
  }

  // ------------------------------------------------------------- interações

  private openNickname(): void {
    openNameModal(this.nickname, (name) => {
      this.nickname = name;
      this.nameButton?.setLabel(name);
      this.plaqueText?.setText(name);
    });
  }

  private selectFur(index: number): void {
    this.look.fur = index;
    this.furSwatches.forEach((swatch, i) => swatch.setSelected(i === index));
    this.refreshAvatar();
  }

  private selectEar(ear: EarStyle): void {
    this.look.ear = ear;
    this.syncEarButtons();
    this.refreshAvatar();
  }

  private syncEarButtons(): void {
    const active = this.look.ear === 'floppy' ? 0 : 1;
    this.earButtons.forEach((button, index) =>
      button.setVariant(index === active ? 'primary' : 'ghost'),
    );
  }

  private selectAccessory(accessory: Accessory): void {
    this.look.accessory = accessory;
    this.syncAccessoryButtons();
    this.refreshAvatar();
  }

  private syncAccessoryButtons(): void {
    const order: Accessory[] = ['none', 'collar', 'scarf', 'goggles'];
    const active = order.indexOf(this.look.accessory);
    this.accessoryButtons.forEach((button, index) =>
      button.setVariant(index === active ? 'primary' : 'ghost'),
    );
  }

  private selectAccessoryColor(color: number, index: number): void {
    this.look.accessoryColor = color;
    this.colorSwatches.forEach((swatch, i) => swatch.setSelected(i === index));
    this.refreshAvatar();
  }

  private confirm(): void {
    if (this.nickname.trim().length < 2) {
      showToast(this, 'Escolha um apelido com pelo menos 2 caracteres.', PALETTE.magmaSoft);
      this.openNickname();
      return;
    }

    saveProfile({ nickname: this.nickname, look: { ...this.look } });
    this.cameras.main.fadeOut(260, 6, 16, 26);
    this.time.delayedCall(270, () => this.scene.start(SCENES.map));
  }
}
