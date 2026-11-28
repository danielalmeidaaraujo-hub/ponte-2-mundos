import Phaser from 'phaser';
import { FONT_BODY, FONT_TITLE, GAME_HEIGHT, GAME_WIDTH, PALETTE, toHex } from '../theme';

export type ButtonVariant = 'primary' | 'gold' | 'ghost' | 'danger' | 'locked';

interface VariantColors {
  top: number;
  bottom: number;
  text: number;
  border: number;
  glow: number;
}

const VARIANTS: Record<ButtonVariant, VariantColors> = {
  primary: { top: 0x4be8cf, bottom: 0x1fa79e, text: 0x052a26, border: 0x9ff8e6, glow: PALETTE.teal },
  gold: { top: 0xffd97a, bottom: 0xe9a63c, text: 0x33210a, border: 0xffedb8, glow: PALETTE.gold },
  ghost: { top: 0x1a3d4f, bottom: 0x122c3b, text: 0xeaf6f2, border: 0x4b7c8f, glow: PALETTE.teal },
  danger: { top: 0xff8a6a, bottom: 0xd6452b, text: 0x2b0c05, border: 0xffb59f, glow: PALETTE.magma },
  locked: { top: 0x1b2b34, bottom: 0x121e26, text: 0x7f97a3, border: 0x2c4452, glow: 0x000000 },
};

export interface ButtonOptions {
  width: number;
  height: number;
  label: string;
  variant?: ButtonVariant;
  fontSize?: number;
  sublabel?: string;
  disabled?: boolean;
  onClick?: () => void;
}

/** Botão arredondado com estados de hover, pressão e desabilitado. */
export class GameButton extends Phaser.GameObjects.Container {
  private readonly w: number;
  private readonly h: number;
  private readonly bg: Phaser.GameObjects.Graphics;
  private readonly labelText: Phaser.GameObjects.Text;
  private readonly subText?: Phaser.GameObjects.Text;
  private readonly hitArea: Phaser.Geom.Rectangle;
  private variant: ButtonVariant;
  private disabled: boolean;
  private hovered = false;
  private pressed = false;
  private onClick?: () => void;

  constructor(scene: Phaser.Scene, x: number, y: number, opts: ButtonOptions) {
    super(scene, x, y);
    this.w = opts.width;
    this.h = opts.height;
    this.variant = opts.variant ?? 'primary';
    this.disabled = opts.disabled ?? false;
    this.onClick = opts.onClick;

    this.bg = scene.add.graphics();
    this.add(this.bg);

    const fontSize = opts.fontSize ?? Math.round(this.h * 0.36);
    const colors = VARIANTS[this.disabled ? 'locked' : this.variant];

    this.labelText = scene.add
      .text(0, opts.sublabel ? -9 : 0, opts.label, {
        fontFamily: FONT_TITLE,
        fontStyle: 'bold',
        fontSize: `${fontSize}px`,
        color: toHex(colors.text),
      })
      .setOrigin(0.5);
    this.add(this.labelText);

    if (opts.sublabel) {
      this.subText = scene.add
        .text(0, 16, opts.sublabel, {
          fontFamily: FONT_BODY,
          fontSize: `${Math.max(12, Math.round(fontSize * 0.52))}px`,
          color: toHex(colors.text),
        })
        .setOrigin(0.5)
        .setAlpha(0.78);
      this.add(this.subText);
    }

    this.hitArea = new Phaser.Geom.Rectangle(-this.w / 2, -this.h / 2, this.w, this.h);
    this.setInteractive(this.hitArea, Phaser.Geom.Rectangle.Contains);
    this.setCursor(this.disabled ? 'default' : 'pointer');

    this.on('pointerover', () => {
      if (this.disabled) return;
      this.hovered = true;
      this.redraw();
    });
    this.on('pointerout', () => {
      this.hovered = false;
      this.pressed = false;
      this.redraw();
      this.scene.tweens.add({ targets: this, scale: 1, duration: 90, ease: 'Quad.easeOut' });
    });
    this.on('pointerdown', () => {
      if (this.disabled) return;
      this.pressed = true;
      this.redraw();
      this.scene.tweens.add({ targets: this, scale: 0.975, duration: 70, ease: 'Quad.easeOut' });
    });
    this.on('pointerup', () => {
      const wasPressed = this.pressed;
      this.pressed = false;
      this.redraw();
      this.scene.tweens.add({
        targets: this,
        scale: this.hovered ? 1.02 : 1,
        duration: 100,
        ease: 'Quad.easeOut',
      });
      if (wasPressed && !this.disabled) this.onClick?.();
    });

    this.redraw();
    scene.add.existing(this);
  }

  private setCursor(cursor: string): void {
    if (this.input) this.input.cursor = cursor;
  }

  private redraw(): void {
    const { w, h } = this;
    const radius = Math.min(20, h / 2);
    const colors = VARIANTS[this.disabled ? 'locked' : this.variant];
    const g = this.bg;

    g.clear();

    if (!this.disabled && this.hovered) {
      g.fillStyle(colors.glow, 0.16);
      g.fillRoundedRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12, radius + 6);
      g.fillStyle(colors.glow, 0.14);
      g.fillRoundedRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, radius + 4);
    }

    g.fillStyle(colors.top, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, radius);

    g.fillStyle(colors.bottom, 0.92);
    g.fillRoundedRect(-w / 2, 0, w, h / 2, { tl: 0, tr: 0, bl: radius, br: radius });

    g.fillStyle(0xffffff, 0.13);
    g.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h * 0.36, {
      tl: radius,
      tr: radius,
      bl: 8,
      br: 8,
    });

    g.lineStyle(2, colors.border, 0.85);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);

    if (this.pressed) {
      g.fillStyle(0x000000, 0.12);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
    }

    this.labelText.setColor(toHex(colors.text));
    this.subText?.setColor(toHex(colors.text));
  }

  setLabel(label: string): this {
    this.labelText.setText(label);
    return this;
  }

  setVariant(variant: ButtonVariant): this {
    this.variant = variant;
    this.redraw();
    return this;
  }

  setDisabled(disabled: boolean): this {
    this.disabled = disabled;
    this.hovered = false;
    this.pressed = false;
    this.setCursor(disabled ? 'default' : 'pointer');
    this.redraw();
    this.setScale(1);
    return this;
  }

  setOnClick(onClick: () => void): this {
    this.onClick = onClick;
    return this;
  }
}

/** Círculo de cor selecionável, usado na criação do personagem. */
export class Swatch extends Phaser.GameObjects.Container {
  private readonly dotSize: number;
  private readonly ring: Phaser.GameObjects.Graphics;
  private selected = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    color: number,
    size: number,
    onSelect: () => void,
  ) {
    super(scene, x, y);
    this.dotSize = size;

    this.ring = scene.add.graphics();
    const dot = scene.add.circle(0, 0, size / 2, color);
    const shine = scene.add.ellipse(-size * 0.16, -size * 0.18, size * 0.32, size * 0.22, 0xffffff, 0.38);
    this.add([this.ring, dot, shine]);

    const hit = size + 20;
    this.setSize(hit, hit);
    this.setInteractive(new Phaser.Geom.Rectangle(-hit / 2, -hit / 2, hit, hit), Phaser.Geom.Rectangle.Contains);
    if (this.input) this.input.cursor = 'pointer';

    this.on('pointerover', () => {
      if (!this.selected) this.setScale(1.06);
    });
    this.on('pointerout', () => {
      if (!this.selected) this.setScale(1);
    });
    this.on('pointerup', onSelect);

    this.drawRing();
    scene.add.existing(this);
  }

  private drawRing(): void {
    const g = this.ring;
    const radius = this.dotSize / 2;
    g.clear();
    if (this.selected) {
      g.fillStyle(PALETTE.teal, 0.14);
      g.fillCircle(0, 0, radius + 12);
      g.lineStyle(3, PALETTE.teal, 1);
      g.strokeCircle(0, 0, radius + 7);
    } else {
      g.lineStyle(2, PALETTE.line, 0.7);
      g.strokeCircle(0, 0, radius + 6);
    }
  }

  setSelected(selected: boolean): this {
    this.selected = selected;
    this.drawRing();
    this.setScale(selected ? 1.05 : 1);
    return this;
  }
}

export interface PanelStyle {
  radius?: number;
  fillTop?: number;
  fillBottom?: number;
  fillAlpha?: number;
  border?: number;
  borderAlpha?: number;
  glow?: number;
  glowAlpha?: number;
  innerHighlight?: boolean;
}

export function drawPanel(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  style: PanelStyle = {},
): void {
  const radius = style.radius ?? 24;
  const glow = style.glow ?? PALETTE.teal;
  const glowAlpha = style.glowAlpha ?? 0.08;

  g.fillStyle(glow, glowAlpha * 0.45);
  g.fillRoundedRect(x - 9, y - 9, w + 18, h + 18, radius + 9);
  g.fillStyle(glow, glowAlpha);
  g.fillRoundedRect(x - 3, y - 3, w + 6, h + 6, radius + 4);

  g.fillStyle(style.fillTop ?? PALETTE.slate, style.fillAlpha ?? 0.94);
  g.fillRoundedRect(x, y, w, h, radius);

  g.fillStyle(style.fillBottom ?? PALETTE.deep, 0.45);
  g.fillRoundedRect(x, y + h * 0.55, w, h * 0.45, { tl: 0, tr: 0, bl: radius, br: radius });

  g.lineStyle(2, style.border ?? PALETTE.line, style.borderAlpha ?? 0.8);
  g.strokeRoundedRect(x, y, w, h, radius);

  if (style.innerHighlight !== false) {
    g.lineStyle(1, 0xffffff, 0.08);
    g.strokeRoundedRect(x + 3, y + 3, w - 6, h - 6, Math.max(2, radius - 3));
  }
}

export interface PillOptions {
  color?: number;
  textColor?: number;
  fontSize?: number;
  paddingX?: number;
  alpha?: number;
}

/** Etiqueta arredondada (chips de status, tags de região etc.). */
export function createPill(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  opts: PillOptions = {},
): Phaser.GameObjects.Container {
  const color = opts.color ?? PALETTE.teal;
  const fontSize = opts.fontSize ?? 14;
  const paddingX = opts.paddingX ?? 14;

  const text = scene.add
    .text(0, 0, label, {
      fontFamily: FONT_BODY,
      fontStyle: 'bold',
      fontSize: `${fontSize}px`,
      color: toHex(opts.textColor ?? color),
    })
    .setOrigin(0.5);

  const w = text.width + paddingX * 2;
  const h = fontSize + 16;
  const g = scene.add.graphics();
  g.fillStyle(color, (opts.alpha ?? 1) * 0.14);
  g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  g.lineStyle(1.5, color, (opts.alpha ?? 1) * 0.5);
  g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);

  return scene.add.container(x, y, [g, text]);
}

/** Aviso flutuante na parte de baixo da tela. */
export function showToast(scene: Phaser.Scene, message: string, color: number = PALETTE.gold): void {
  const label = scene.add
    .text(0, 0, message, {
      fontFamily: FONT_BODY,
      fontStyle: 'bold',
      fontSize: '19px',
      color: toHex(PALETTE.ivory),
      align: 'center',
      wordWrap: { width: 900, useAdvancedWrap: true },
    })
    .setOrigin(0.5);

  const w = Math.min(GAME_WIDTH - 100, label.width + 64);
  const h = label.height + 30;
  const g = scene.add.graphics();
  g.fillStyle(0x04121a, 0.94);
  g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  g.lineStyle(2, color, 0.6);
  g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);

  const container = scene.add
    .container(GAME_WIDTH / 2, GAME_HEIGHT - 70, [g, label])
    .setDepth(3000)
    .setAlpha(0);

  scene.tweens.add({
    targets: container,
    alpha: 1,
    y: GAME_HEIGHT - 86,
    duration: 200,
    ease: 'Quad.easeOut',
  });

  scene.time.delayedCall(2500, () => {
    scene.tweens.add({
      targets: container,
      alpha: 0,
      y: GAME_HEIGHT - 98,
      duration: 260,
      ease: 'Quad.easeIn',
      onComplete: () => container.destroy(),
    });
  });
}

/**
 * Modal padrão do jogo: fundo escurecido, painel central e botão de fechar.
 * O conteúdo é montado pela função `build`, que recebe o container e o fechar.
 */
export function openModal(
  scene: Phaser.Scene,
  width: number,
  height: number,
  build: (body: Phaser.GameObjects.Container, close: () => void) => void,
): Phaser.GameObjects.Container {
  const root = scene.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2).setDepth(2000).setAlpha(0);

  const dim = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x03080d, 0.76).setInteractive();
  const g = scene.add.graphics();
  drawPanel(g, -width / 2, -height / 2, width, height, {
    radius: 28,
    glowAlpha: 0.14,
    fillAlpha: 0.98,
  });

  const body = scene.add.container(0, 0);

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    scene.input.keyboard?.off('keydown-ESC', close);
    scene.tweens.add({
      targets: root,
      alpha: 0,
      scale: 0.97,
      duration: 140,
      ease: 'Quad.easeIn',
      onComplete: () => root.destroy(true),
    });
  };

  const closeButton = new GameButton(scene, width / 2 - 42, -height / 2 + 42, {
    width: 46,
    height: 46,
    label: '×',
    variant: 'ghost',
    fontSize: 26,
    onClick: close,
  });

  root.add([dim, g, body, closeButton]);
  root.setScale(0.97);

  scene.tweens.add({ targets: root, alpha: 1, scale: 1, duration: 180, ease: 'Back.easeOut' });
  scene.input.keyboard?.on('keydown-ESC', close);

  build(body, close);
  return root;
}
