/* Botões, painéis, chips, avisos e modais do jogo. */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const E = P2M.engine;
  const T = P2M.theme;
  const PALETTE = T.PALETTE;
  const { toHex } = T;

  const VARIANTS = {
    primary: { top: 0x4be8cf, bottom: 0x1fa79e, text: 0x052a26, border: 0x9ff8e6, glow: PALETTE.teal },
    gold: { top: 0xffd97a, bottom: 0xe9a63c, text: 0x33210a, border: 0xffedb8, glow: PALETTE.gold },
    ghost: { top: 0x1a3d4f, bottom: 0x122c3b, text: 0xeaf6f2, border: 0x4b7c8f, glow: PALETTE.teal },
    danger: { top: 0xff8a6a, bottom: 0xd6452b, text: 0x2b0c05, border: 0xffb59f, glow: PALETTE.magma },
    locked: { top: 0x1b2b34, bottom: 0x121e26, text: 0x7f97a3, border: 0x2c4452, glow: 0x000000 },
  };

  const VIVID_VARIANTS = { primary: true, gold: true, danger: true };
  const VIVID_PLATES = { orange: true, purple: true, blue: true, navy: true };

  function brighten(color, amount) {
    return E.mixColor(color, 0xffffff, amount);
  }

  function darken(color, amount) {
    return E.mixColor(color, 0x000000, amount);
  }

  /** Tween de escala que cancela o anterior para não brigar com o hover. */
  function tweenScale(scene, target, value, duration) {
    scene.tweens.killTweensOf(target);
    scene.tweens.add({ targets: target, scale: value, duration: duration || 110, ease: 'Quad.easeOut' });
  }

  /**
   * Desenha o contorno de uma placa hexagonal. Usado pelas ondas expansivas
   * para que o clique reproduza exatamente o formato do botão.
   */
  function strokePlateShape(g, w, h, color, alpha, lineWidth) {
    const cut = plateCut(w, h);
    g.lineStyle(lineWidth || 2.5, color, alpha === undefined ? 0.9 : alpha);
    g.beginPath();
    g.moveTo(-w / 2, 0);
    g.lineTo(-w / 2 + cut, -h / 2);
    g.lineTo(w / 2 - cut, -h / 2);
    g.lineTo(w / 2, 0);
    g.lineTo(w / 2 - cut, h / 2);
    g.lineTo(-w / 2 + cut, h / 2);
    g.closePath();
    g.strokePath();
  }

  /** Contorno octogonal usado pelos emblemas de engrenagem da arte. */
  function traceOctagon(g, w, h) {
    const cut = Math.min(w, h) * 0.2929;
    g.beginPath();
    g.moveTo(-w / 2 + cut, -h / 2);
    g.lineTo(w / 2 - cut, -h / 2);
    g.lineTo(w / 2, -h / 2 + cut);
    g.lineTo(w / 2, h / 2 - cut);
    g.lineTo(w / 2 - cut, h / 2);
    g.lineTo(-w / 2 + cut, h / 2);
    g.lineTo(-w / 2, h / 2 - cut);
    g.lineTo(-w / 2, -h / 2 + cut);
    g.closePath();
  }

  function fillFxShape(g, shape, w, h, radius, color, alpha) {
    g.fillStyle(color, alpha);
    if (shape === 'circle') {
      g.fillCircle(0, 0, Math.min(w, h) / 2);
    } else if (shape === 'plate') {
      fillPlateShape(g, w, h, plateCut(w, h));
    } else if (shape === 'octagon') {
      traceOctagon(g, w, h);
      g.fillPath();
    } else {
      g.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
    }
  }

  function strokeFxShape(g, shape, w, h, radius, color, alpha, lineWidth) {
    if (shape === 'circle') {
      g.lineStyle(lineWidth || 2.5, color, alpha);
      g.strokeCircle(0, 0, Math.min(w, h) / 2);
    } else if (shape === 'plate') {
      strokePlateShape(g, w, h, color, alpha, lineWidth);
    } else if (shape === 'octagon') {
      g.lineStyle(lineWidth || 2.5, color, alpha);
      traceOctagon(g, w, h);
      g.strokePath();
    } else {
      g.lineStyle(lineWidth || 2.5, color, alpha);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);
    }
  }

  /**
   * Várias ondas em sequência, cada uma com o formato geométrico do botão.
   * Expandem e desaparecem suavemente, sem círculos genéricos em placas.
   */
  function spawnShapeRipples(scene, parent, opts) {
    opts = opts || {};
    const count = opts.count || 3;
    const shape = opts.shape || 'round';
    const w = opts.width || 100;
    const h = opts.height || 40;
    const radius = opts.radius === undefined ? Math.min(20, h / 2) : opts.radius;
    const color = opts.color === undefined ? PALETTE.teal : opts.color;
    const offsetY = opts.offsetY || 0;
    const grow = opts.grow || 1.24;

    for (let i = 0; i < count; i += 1) {
      const wave = scene.add.graphics().setDepth(opts.depth === undefined ? 1 : opts.depth);
      wave.y = offsetY;
      strokeFxShape(wave, shape, w, h, radius, color, 0.95, 2.5);
      wave.setAlpha(0);
      parent.add(wave);
      scene.tweens.add({
        targets: wave,
        alpha: { from: 0.55, to: 0 },
        scaleX: { from: 1, to: grow },
        scaleY: { from: 1, to: grow },
        duration: opts.duration || 470,
        delay: i * (opts.stagger || 85),
        ease: 'Quad.easeOut',
        onComplete: () => wave.destroy(),
      });
    }
  }

  /**
   * Feedback visual para áreas clicáveis que ficam sobre a arte de referência:
   * brilho suave no hover e ondas no formato do botão ao pressionar.
   */
  function decorateHotspot(scene, zone, opts) {
    opts = opts || {};
    const shape = opts.shape || 'round';
    const w = opts.fxWidth || opts.width || 100;
    const h = opts.fxHeight || opts.height || 40;
    const radius = opts.radius === undefined ? Math.min(22, h / 2) : opts.radius;
    const offsetY = opts.offsetY || 0;
    const color = opts.color === undefined ? PALETTE.teal : opts.color;

    const glow = scene.add.graphics().setDepth(0);
    glow.y = offsetY;
    fillFxShape(glow, shape, w, h, radius, color, 0.2);
    strokeFxShape(glow, shape, w, h, radius, color, 0.18, 7);
    strokeFxShape(glow, shape, w, h, radius, color, 0.95, 3.2);
    glow.setAlpha(0);
    zone.add(glow);

    zone.on('pointerover', () => {
      scene.tweens.killTweensOf(glow);
      scene.tweens.add({
        targets: glow,
        alpha: 1,
        scaleX: 1.035,
        scaleY: 1.035,
        duration: 140,
        ease: 'Quad.easeOut',
      });
    });
    zone.on('pointerout', () => {
      scene.tweens.killTweensOf(glow);
      scene.tweens.add({
        targets: glow,
        alpha: 0,
        scaleX: 1,
        scaleY: 1,
        duration: 160,
        ease: 'Quad.easeOut',
      });
    });
    zone.on('pointerdown', () => {
      spawnShapeRipples(scene, zone, {
        shape,
        width: w,
        height: h,
        radius,
        offsetY,
        color,
        count: 3,
        depth: 1,
      });
    });

    return zone;
  }

  /** Botão arredondado com estados de hover, pressão e desabilitado. */
  class GameButton extends E.Container {
    constructor(scene, x, y, opts) {
      super(x, y);
      this.w = opts.width;
      this.h = opts.height;
      this.variant = opts.variant || 'primary';
      this.disabled = !!opts.disabled;
      this.onClick = opts.onClick;
      this.hovered = false;
      this.pressed = false;

      this.bg = scene.add.graphics();
      this.bg.setDepth(0);
      this.add(this.bg);

      const fontSize = opts.fontSize || Math.round(this.h * 0.36);
      const colors = VARIANTS[this.disabled ? 'locked' : this.variant];

      this.labelText = scene.add
        .text(0, opts.sublabel ? -9 : 0, opts.label, {
          fontFamily: T.FONT_TITLE,
          fontStyle: 'bold',
          fontSize: fontSize + 'px',
          color: toHex(colors.text),
        })
        .setOrigin(0.5)
        .setDepth(2);
      this.add(this.labelText);

      if (opts.sublabel) {
        this.subText = scene.add
          .text(0, 16, opts.sublabel, {
            fontFamily: T.FONT_BODY,
            fontSize: Math.max(12, Math.round(fontSize * 0.52)) + 'px',
            color: toHex(colors.text),
          })
          .setOrigin(0.5)
          .setDepth(2)
          .setAlpha(0.78);
        this.add(this.subText);
      }

      scene.add.existing(this);

      this.setInteractive(new E.Rectangle(-this.w / 2, -this.h / 2, this.w, this.h), E.Rectangle.Contains);
      this.setCursor(this.disabled ? 'default' : 'pointer');

      this.on('pointerover', () => {
        if (this.disabled) return;
        this.hovered = true;
        this.redraw();
        tweenScale(this.scene, this, 1.035, 120);
      });
      this.on('pointerout', () => {
        this.hovered = false;
        this.pressed = false;
        this.redraw();
        tweenScale(this.scene, this, 1, 100);
      });
      this.on('pointerdown', () => {
        if (this.disabled) return;
        this.pressed = true;
        this.redraw();
        const waveColor = brighten(VARIANTS[this.variant].border, 0.2);
        spawnShapeRipples(this.scene, this, {
          shape: this.w === this.h ? 'circle' : 'round',
          width: this.w,
          height: this.h,
          radius: Math.min(20, this.h / 2),
          color: waveColor,
          count: 3,
          depth: 1,
          grow: 1.3,
        });
        tweenScale(this.scene, this, VIVID_VARIANTS[this.variant] ? 0.965 : 1.03, 80);
      });
      this.on('pointerup', () => {
        const wasPressed = this.pressed;
        this.pressed = false;
        this.redraw();
        tweenScale(this.scene, this, this.hovered ? 1.035 : 1, 110);
        if (wasPressed && !this.disabled && this.onClick) {
          P2M.audio.play('click');
          this.onClick();
        }
      });

      this.redraw();
    }

    redraw() {
      const w = this.w;
      const h = this.h;
      const radius = Math.min(20, h / 2);
      const base = VARIANTS[this.disabled ? 'locked' : this.variant];
      const vivid = !!VIVID_VARIANTS[this.variant] && !this.disabled;
      let top = base.top;
      let bottom = base.bottom;
      let border = base.border;
      let text = base.text;

      if (!this.disabled && this.hovered) {
        top = brighten(top, 0.12);
        bottom = brighten(bottom, 0.09);
        border = brighten(border, 0.35);
        text = brighten(text, 0.08);
      }

      if (!this.disabled && this.pressed) {
        if (vivid) {
          top = darken(top, 0.16);
          bottom = darken(bottom, 0.14);
          border = brighten(border, 0.14);
        } else {
          top = brighten(top, 0.18);
          bottom = brighten(bottom, 0.16);
          border = brighten(border, 0.4);
          text = brighten(text, 0.14);
        }
      }

      const g = this.bg;
      g.clear();

      if (!this.disabled && this.hovered) {
        g.fillStyle(base.glow, 0.22);
        g.fillRoundedRect(-w / 2 - 7, -h / 2 - 7, w + 14, h + 14, radius + 7);
        g.fillStyle(base.glow, 0.18);
        g.fillRoundedRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, radius + 4);
      }

      g.fillStyle(top, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, radius);

      g.fillStyle(bottom, 0.92);
      g.fillRoundedRect(-w / 2, 0, w, h / 2, { tl: 0, tr: 0, bl: radius, br: radius });

      g.fillStyle(0xffffff, this.hovered && !this.disabled ? 0.18 : 0.13);
      g.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h * 0.36, {
        tl: radius,
        tr: radius,
        bl: 8,
        br: 8,
      });

      g.lineStyle(this.hovered && !this.disabled ? 2.6 : 2, border, this.hovered ? 1 : 0.85);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);

      if (this.pressed) {
        g.fillStyle(0x000000, vivid ? 0.16 : 0.06);
        g.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
      }

      this.labelText.setColor(toHex(text));
      if (this.subText) this.subText.setColor(toHex(text));
    }

    setLabel(label) {
      this.labelText.setText(label);
      return this;
    }

    setFontSize(size) {
      this.labelText.setFontSize(size);
      if (this.subText) this.subText.setFontSize(Math.max(11, Math.round(size * 0.52)));
      this.redraw();
      return this;
    }

    setVariant(variant) {
      this.variant = variant;
      this.redraw();
      return this;
    }

    setDisabled(disabled) {
      this.disabled = disabled;
      this.hovered = false;
      this.pressed = false;
      this.setCursor(disabled ? 'default' : 'pointer');
      this.redraw();
      this.setScale(1);
      return this;
    }

    setOnClick(onClick) {
      this.onClick = onClick;
      return this;
    }
  }

  /** Círculo de cor selecionável, usado na criação do personagem. */
  class Swatch extends E.Container {
    constructor(scene, x, y, color, size, onSelect) {
      super(x, y);
      this.dotSize = size;
      this.selected = false;

      this.ring = scene.add.graphics();
      const dot = scene.add.circle(0, 0, size / 2, color);
      const shine = scene.add.ellipse(-size * 0.16, -size * 0.18, size * 0.32, size * 0.22, 0xffffff, 0.38);
      this.add([this.ring, dot, shine]);

      scene.add.existing(this);

      const hit = size + 20;
      this.setSize(hit, hit);
      this.setInteractive(new E.Rectangle(-hit / 2, -hit / 2, hit, hit), E.Rectangle.Contains);
      this.setCursor('pointer');

      this.on('pointerover', () => {
        if (!this.selected) tweenScale(scene, this, 1.06, 120);
      });
      this.on('pointerout', () => {
        if (!this.selected) tweenScale(scene, this, 1, 120);
      });
      this.on('pointerup', () => {
        spawnShapeRipples(scene, this, {
          shape: 'circle',
          width: size,
          height: size,
          color: PALETTE.tealSoft,
          count: 2,
          depth: 1,
          grow: 1.55,
        });
        onSelect();
      });

      this.drawRing();
    }

    drawRing() {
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

    setSelected(selected) {
      this.selected = selected;
      this.drawRing();
      this.setScale(selected ? 1.05 : 1);
      return this;
    }
  }

  function drawPanel(g, x, y, w, h, style) {
    style = style || {};
    const radius = style.radius === undefined ? 24 : style.radius;
    const glow = style.glow === undefined ? PALETTE.teal : style.glow;
    const glowAlpha = style.glowAlpha === undefined ? 0.08 : style.glowAlpha;

    g.fillStyle(glow, glowAlpha * 0.45);
    g.fillRoundedRect(x - 9, y - 9, w + 18, h + 18, radius + 9);
    g.fillStyle(glow, glowAlpha);
    g.fillRoundedRect(x - 3, y - 3, w + 6, h + 6, radius + 4);

    g.fillStyle(style.fillTop === undefined ? PALETTE.slate : style.fillTop, style.fillAlpha === undefined ? 0.94 : style.fillAlpha);
    g.fillRoundedRect(x, y, w, h, radius);

    g.fillStyle(style.fillBottom === undefined ? PALETTE.deep : style.fillBottom, 0.45);
    g.fillRoundedRect(x, y + h * 0.55, w, h * 0.45, { tl: 0, tr: 0, bl: radius, br: radius });

    g.lineStyle(2, style.border === undefined ? PALETTE.line : style.border, style.borderAlpha === undefined ? 0.8 : style.borderAlpha);
    g.strokeRoundedRect(x, y, w, h, radius);

    if (style.innerHighlight !== false) {
      g.lineStyle(1, 0xffffff, 0.08);
      g.strokeRoundedRect(x + 3, y + 3, w - 6, h - 6, Math.max(2, radius - 3));
    }
  }

  /** Etiqueta arredondada (chips de status, tags de região etc.). */
  function createPill(scene, x, y, label, opts) {
    opts = opts || {};
    const color = opts.color === undefined ? PALETTE.teal : opts.color;
    const fontSize = opts.fontSize === undefined ? 14 : opts.fontSize;
    const paddingX = opts.paddingX === undefined ? 14 : opts.paddingX;

    const text = scene.add
      .text(0, 0, label, {
        fontFamily: T.FONT_BODY,
        fontStyle: 'bold',
        fontSize: fontSize + 'px',
        color: toHex(opts.textColor === undefined ? color : opts.textColor),
      })
      .setOrigin(0.5);

    const w = text.width + paddingX * 2;
    const h = fontSize + 16;
    const g = scene.add.graphics();
    const alpha = opts.alpha === undefined ? 1 : opts.alpha;
    g.fillStyle(color, alpha * 0.14);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.lineStyle(1.5, color, alpha * 0.5);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);

    return scene.add.container(x, y, [g, text]);
  }

  /** Aviso flutuante na parte de baixo da tela. */
  function showToast(scene, message, color) {
    if (color === undefined) color = PALETTE.gold;
    const label = scene.add
      .text(0, 0, message, {
        fontFamily: T.FONT_BODY,
        fontStyle: 'bold',
        fontSize: '19px',
        color: toHex(PALETTE.ivory),
        align: 'center',
        wordWrap: { width: 900, useAdvancedWrap: true },
      })
      .setOrigin(0.5);

    const w = Math.min(T.GAME_WIDTH - 100, label.width + 64);
    const h = label.height + 30;
    const g = scene.add.graphics();
    g.fillStyle(0x04121a, 0.94);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.lineStyle(2, color, 0.6);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);

    const container = scene.add
      .container(T.GAME_WIDTH / 2, T.GAME_HEIGHT - 70, [g, label])
      .setDepth(3000)
      .setAlpha(0);

    scene.tweens.add({
      targets: container,
      alpha: 1,
      y: T.GAME_HEIGHT - 86,
      duration: 200,
      ease: 'Quad.easeOut',
    });

    scene.time.delayedCall(2500, () => {
      scene.tweens.add({
        targets: container,
        alpha: 0,
        y: T.GAME_HEIGHT - 98,
        duration: 260,
        ease: 'Quad.easeIn',
        onComplete: () => container.destroy(),
      });
    });
  }

  /** Modal padrão: fundo escurecido, painel central e botão de fechar. */
  function openModal(scene, width, height, build) {
    const root = scene.add.container(T.GAME_WIDTH / 2, T.GAME_HEIGHT / 2).setDepth(2000).setAlpha(0);

    const dim = scene.add.rectangle(0, 0, T.GAME_WIDTH, T.GAME_HEIGHT, 0x03080d, 0.76).setInteractive();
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
      scene.input.keyboard.off('keydown-ESC', close);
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
    scene.input.keyboard.on('keydown-ESC', close);

    build(body, close);
    return root;
  }

  /** Explica o ciclo de energia definido no documento de design. */
  function openHelpModal(scene) {
    openModal(scene, 800, 680, (body, close) => {
      body.add(scene.add.text(0, -252, 'Como funciona', T.titleStyle(34, PALETTE.ivory)).setOrigin(0.5));
      body.add(
        scene.add.text(0, -206, 'O ciclo de energia das Floraunas', T.textStyle(17, PALETTE.mist)).setOrigin(0.5),
      );

      const steps = [
        'Os girassóis produzem Sóis.',
        'Você coleta os Sóis no campo.',
        'A máquina de energia transforma os Sóis em eletricidade.',
        'A eletricidade abre cápsulas que contêm Floraunas.',
      ];

      steps.forEach((step, index) => {
        const y = -140 + index * 76;
        const badge = scene.add.graphics();
        badge.fillStyle(PALETTE.teal, 0.16);
        badge.fillCircle(-300, y + 10, 22);
        badge.lineStyle(2, PALETTE.teal, 0.7);
        badge.strokeCircle(-300, y + 10, 22);
        body.add(badge);
        body.add(
          scene.add.text(-300, y + 10, String(index + 1), T.titleStyle(20, PALETTE.tealSoft)).setOrigin(0.5),
        );
        body.add(
          scene.add.text(-258, y, step, {
            ...T.textStyle(19, PALETTE.ivory),
            wordWrap: { width: 520, useAdvancedWrap: true },
            lineSpacing: 4,
          }),
        );
      });

      body.add(
        scene.add.text(
          0,
          196,
          'Uma segunda função da máquina produz um Sol mais forte, usado para aprimorar as Floraunas.',
          {
            ...T.textStyle(15, PALETTE.goldSoft),
            wordWrap: { width: 640, useAdvancedWrap: true },
            align: 'center',
          },
        ).setOrigin(0.5, 0),
      );

      body.add(
        scene.add.text(0, 258, 'Este sistema já está jogável no treino da Cidade Tecnológica.', T.textStyle(13, PALETTE.mist)).setOrigin(0.5).setAlpha(0.7),
      );

      body.add(
        new GameButton(scene, 0, 300, {
          width: 220,
          height: 52,
          label: 'Entendi',
          fontSize: 19,
          onClick: close,
        }),
      );
    });
  }

  /** Mensagem do Administrador: personagem que recebe o jogador e explica o reino. */
  function openAdminModal(scene, opts) {
    opts = opts || {};
    openModal(scene, 760, 560, (body, close) => {
      const portrait = P2M.art.buildAdministrador(scene, 0, -196, 0.56);
      body.add(portrait);

      body.add(
        scene.add
          .text(0, -44, opts.title || 'Administrador', T.titleStyle(30, PALETTE.goldSoft))
          .setOrigin(0.5),
      );

      body.add(
        scene.add
          .text(0, 8, opts.message || '', {
            ...T.textStyle(18, PALETTE.ivory),
            wordWrap: { width: 560, useAdvancedWrap: true },
            align: 'center',
            lineSpacing: 6,
          })
          .setOrigin(0.5, 0),
      );

      body.add(
        new GameButton(scene, 0, 200, {
          width: 240,
          height: 54,
          label: opts.buttonLabel || 'Entendi',
          fontSize: 19,
          onClick: () => {
            close();
            if (opts.onClose) opts.onClose();
          },
        }),
      );
    });
  }

  // ---------------------------------------------------------- modal de apelido

  let nameHandler = null;
  let nameBound = false;

  function el(id) {
    return document.getElementById(id);
  }

  function sanitizeName(value) {
    return value
      .replace(/[\u0000-\u001f\u007f]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 14);
  }

  function nameError(message) {
    const error = el('name-error');
    if (error) error.textContent = message;
  }

  function closeNameModal() {
    const modal = el('name-modal');
    if (modal) modal.classList.add('hidden');
    const input = el('name-input');
    if (input) input.blur();
  }

  function confirmName() {
    const input = el('name-input');
    if (!input) return;
    const name = sanitizeName(input.value);
    if (name.length < 2) {
      nameError('Escolha um apelido com pelo menos 2 caracteres.');
      input.focus();
      return;
    }
    nameError('');
    const handler = nameHandler;
    nameHandler = null;
    closeNameModal();
    if (handler) handler(name);
  }

  function bindNameModal() {
    if (nameBound) return;
    nameBound = true;

    const save = el('name-save');
    const cancel = el('name-cancel');
    const input = el('name-input');
    const modal = el('name-modal');

    if (save) save.addEventListener('click', confirmName);
    if (cancel) {
      cancel.addEventListener('click', () => {
        nameHandler = null;
        nameError('');
        closeNameModal();
      });
    }
    if (input) {
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          confirmName();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          nameHandler = null;
          nameError('');
          closeNameModal();
        } else {
          nameError('');
        }
      });
    }
    if (modal) {
      modal.addEventListener('pointerdown', (event) => {
        if (event.target === event.currentTarget) {
          nameHandler = null;
          nameError('');
          closeNameModal();
        }
      });
    }
  }

  function openNameModal(current, handler) {
    bindNameModal();
    const modal = el('name-modal');
    const input = el('name-input');
    if (!modal || !input) return;
    nameHandler = handler;
    input.value = current;
    nameError('');
    modal.classList.remove('hidden');
    window.setTimeout(() => {
      input.focus();
      input.select();
    }, 60);
  }

  // ------------------------------------------------------- ícones vetoriais

  function drawGearIcon(g, x, y, r, color) {
    g.fillStyle(color, 1);
    const teeth = 8;
    for (let i = 0; i < teeth; i += 1) {
      const a = (i / teeth) * Math.PI * 2;
      g.fillCircle(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92, r * 0.22);
    }
    g.fillCircle(x, y, r * 0.72);
    g.fillStyle(0x2a1152, 1);
    g.fillCircle(x, y, r * 0.34);
  }

  function drawBookIcon(g, x, y, size, color) {
    g.fillStyle(color, 1);
    g.fillRoundedRect(x - size * 0.52, y - size * 0.36, size * 0.46, size * 0.72, size * 0.1);
    g.fillRoundedRect(x + size * 0.06, y - size * 0.36, size * 0.46, size * 0.72, size * 0.1);
    g.fillStyle(0xffffff, 0.55);
    g.fillRoundedRect(x - size * 0.46, y - size * 0.28, size * 0.34, size * 0.1, 3);
    g.fillRoundedRect(x + size * 0.12, y - size * 0.28, size * 0.34, size * 0.1, 3);
  }

  function drawMenuIcon(g, x, y, size, color) {
    g.fillStyle(color, 1);
    const w = size * 0.86;
    for (let i = -1; i <= 1; i += 1) {
      g.fillRoundedRect(x - w / 2, y + i * size * 0.26 - size * 0.07, w, size * 0.14, size * 0.07);
    }
  }

  function drawStarIcon(g, x, y, r, color) {
    g.fillStyle(color, 1);
    const points = [];
    for (let i = 0; i < 10; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const radius = i % 2 === 0 ? r : r * 0.45;
      points.push([x + Math.cos(angle) * radius, y + Math.sin(angle) * radius]);
    }
    for (let i = 0; i < points.length; i += 1) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      g.fillTriangle(x, y, a[0], a[1], b[0], b[1]);
    }
  }

  // -------------------------------------------------------- placas biseladas

  const PLATES = {
    orange: { base: 0xf08a12, light: 0xffc24d, dark: 0xc25c04, border: 0xfff0c0, text: 0x3d1d00 },
    purple: { base: 0x6f3bd6, light: 0xa882ff, dark: 0x4a1f9e, border: 0xe4d6ff, text: 0xffffff },
    blue: { base: 0x1d4f80, light: 0x3b7fb8, dark: 0x123a60, border: 0x9ad2ff, text: 0xeaf6ff },
    dark: { base: 0x0d2436, light: 0x1b3f57, dark: 0x081825, border: 0x3f7f9e, text: 0xdff1f8 },
    // Placas das regiões no mapa: azul vivo quando liberada, azul profundo
    // quando ainda há um cadeado.
    navy: { base: 0x0e2f8a, light: 0x2a5fd0, dark: 0x081b52, border: 0x7fb4ff, text: 0xffffff },
    locked: { base: 0x0a1440, light: 0x142456, dark: 0x050b24, border: 0x2a3f6e, text: 0x9fb0cf },
  };

  function plateCut(w, h) {
    return Math.min(h * 0.62, w * 0.14);
  }

  /** Desenha uma placa hexagonal completa (usada por botões e molduras). */
  function drawPlateShape(g, w, h, plateName) {
    const s = PLATES[plateName] || PLATES.purple;
    const cut = plateCut(w, h);

    g.fillStyle(0x000000, 0.3);
    fillPlateShape(g, w, h, cut);

    g.fillStyle(s.base, 1);
    fillPlateShape(g, w, h - 6, cut - 2);

    g.fillStyle(s.light, 0.85);
    g.fillRoundedRect(-w / 2 + cut + 8, -h / 2 + 5, w - cut * 2 - 16, (h - 12) * 0.34, 10);

    g.fillStyle(s.dark, 0.5);
    g.fillRoundedRect(-w / 2 + cut + 8, (h - 12) * 0.16, w - cut * 2 - 16, (h - 12) * 0.3, 10);

    g.lineStyle(3, s.border, 0.95);
    g.lineBetween(-w / 2, 0, -w / 2 + cut, -h / 2 + 3);
    g.lineBetween(-w / 2 + cut, -h / 2 + 3, w / 2 - cut, -h / 2 + 3);
    g.lineBetween(w / 2 - cut, -h / 2 + 3, w / 2, 0);
    g.lineBetween(w / 2, 0, w / 2 - cut, h / 2 - 3);
    g.lineBetween(w / 2 - cut, h / 2 - 3, -w / 2 + cut, h / 2 - 3);
    g.lineBetween(-w / 2 + cut, h / 2 - 3, -w / 2, 0);
  }

  function fillPlateShape(g, w, h, cut) {
    g.fillRoundedRect(-w / 2 + cut, -h / 2, w - cut * 2, h, Math.min(12, h * 0.22));
    g.fillTriangle(-w / 2, 0, -w / 2 + cut, -h / 2, -w / 2 + cut, h / 2);
    g.fillTriangle(w / 2, 0, w / 2 - cut, -h / 2, w / 2 - cut, h / 2);
  }

  /** Botão em forma de placa hexagonal, como nas telas de referência. */
  class PlateButton extends E.Container {
    constructor(scene, x, y, opts) {
      super(x, y);
      this.w = opts.width || 420;
      this.h = opts.height || 92;
      this.plate = opts.plate || 'orange';
      this.style = PLATES[this.plate];
      this.disabled = !!opts.disabled;
      this.onClick = opts.onClick;
      this.icon = opts.icon || null;
      this.hovered = false;
      this.pressed = false;
      this.iconColor = this.style.text;

      this.bg = scene.add.graphics();
      this.bg.setDepth(0);
      this.add(this.bg);

      const fontSize = opts.fontSize || Math.round(this.h * 0.44);
      this.iconGap = this.icon ? Math.min(30, this.h * 0.3) : 0;
      this.labelText = scene.add
        .text(this.icon ? 20 : 0, 0, opts.label || '', {
          fontFamily: T.FONT_TITLE,
          fontStyle: 'bold',
          fontSize: fontSize + 'px',
          color: toHex(this.style.text),
        })
        .setOrigin(0.5)
        .setDepth(2);
      this.labelText.setShadow(0, 3, 'rgba(0,0,0,0.45)', 6);
      if (opts.textColor !== undefined) this.labelText.setColor(toHex(opts.textColor));
      if (opts.textStroke !== undefined) {
        this.labelText.setStroke(toHex(opts.textStroke), opts.textStrokeWidth || 5);
      }
      this.add(this.labelText);

      if (this.icon) {
        this.iconNode = scene.add.graphics().setDepth(2);
        this.add(this.iconNode);
        this.drawIcon();
      }

      scene.add.existing(this);
      this.setInteractive(new E.Rectangle(-this.w / 2, -this.h / 2, this.w, this.h), E.Rectangle.Contains);
      this.setCursor(this.disabled ? 'default' : 'pointer');

      this.on('pointerover', () => {
        if (this.disabled) return;
        this.hovered = true;
        this.draw();
        tweenScale(this.scene, this, 1.04, 120);
      });
      this.on('pointerout', () => {
        this.hovered = false;
        this.pressed = false;
        this.draw();
        tweenScale(this.scene, this, 1, 120);
      });
      this.on('pointerdown', () => {
        if (this.disabled) return;
        this.pressed = true;
        this.draw();
        spawnShapeRipples(this.scene, this, {
          shape: 'plate',
          width: this.w,
          height: this.h,
          color: brighten(this.style.border, 0.2),
          count: 3,
          depth: 1,
          grow: 1.24,
        });
        tweenScale(this.scene, this, VIVID_PLATES[this.plate] ? 0.97 : 1.025, 80);
      });
      this.on('pointerup', () => {
        const wasPressed = this.pressed;
        this.pressed = false;
        this.draw();
        tweenScale(this.scene, this, this.hovered ? 1.04 : 1, 110);
        if (wasPressed && !this.disabled && this.onClick) {
          P2M.audio.play('click');
          this.onClick();
        }
      });

      this.draw();
    }

    drawIcon() {
      if (!this.iconNode) return;
      const g = this.iconNode;
      g.clear();
      const x = this.labelText.x - this.labelText.width / 2 - this.iconGap - this.h * 0.16;
      const color = this.iconColor || this.style.text;
      if (this.icon === 'book') drawBookIcon(g, x, 1, this.h * 0.5, color);
      else if (this.icon === 'menu') drawMenuIcon(g, x, 1, this.h * 0.5, color);
      else if (this.icon === 'star') drawStarIcon(g, x, 1, this.h * 0.28, color);
    }

    draw() {
      const g = this.bg;
      const w = this.w;
      const h = this.h;
      const cut = plateCut(w, h);
      const base = this.style;
      const vivid = !!VIVID_PLATES[this.plate] && !this.disabled;
      let fill = base.base;
      let light = base.light;
      let dark = base.dark;
      let border = base.border;
      let text = base.text;

      if (this.hovered && !this.disabled) {
        fill = brighten(fill, 0.1);
        light = brighten(light, 0.16);
        dark = brighten(dark, 0.06);
        border = brighten(border, 0.35);
        text = brighten(text, 0.08);
      }

      if (this.pressed && !this.disabled) {
        if (vivid) {
          fill = darken(fill, 0.16);
          light = darken(light, 0.08);
          dark = darken(dark, 0.12);
          border = brighten(border, 0.14);
        } else {
          fill = brighten(fill, 0.18);
          light = brighten(light, 0.2);
          dark = brighten(dark, 0.12);
          border = brighten(border, 0.4);
          text = brighten(text, 0.14);
        }
      }

      this.iconColor = text;
      const lift = this.pressed ? 2 : 0;

      g.clear();

      if (this.hovered && !this.disabled) {
        g.fillStyle(light, 0.28);
        fillPlateShape(g, w + 28, h + 24, plateCut(w + 28, h + 24));
      }

      // sombra inferior
      g.fillStyle(0x000000, 0.32);
      fillPlateShape(g, w, h, cut);

      // corpo
      g.fillStyle(fill, 1);
      fillPlateShape(g, w, h - 6, cut - 2);

      // brilho superior
      g.fillStyle(light, this.hovered && !this.disabled ? 0.58 : 0.45);
      g.fillRoundedRect(-w / 2 + cut + 8, -h / 2 + 5 - lift, w - cut * 2 - 16, (h - 12) * 0.34, 10);

      // base escura
      g.fillStyle(dark, 0.38);
      g.fillRoundedRect(-w / 2 + cut + 8, (h - 12) * 0.16, w - cut * 2 - 16, (h - 12) * 0.3, 10);

      // contorno
      g.lineStyle(this.hovered && !this.disabled ? 3.5 : 3, border, this.hovered ? 1 : 0.95);
      g.lineBetween(-w / 2, 0, -w / 2 + cut, -h / 2 + 3);
      g.lineBetween(-w / 2 + cut, -h / 2 + 3, w / 2 - cut, -h / 2 + 3);
      g.lineBetween(w / 2 - cut, -h / 2 + 3, w / 2, 0);
      g.lineBetween(w / 2, 0, w / 2 - cut, h / 2 - 3);
      g.lineBetween(w / 2 - cut, h / 2 - 3, -w / 2 + cut, h / 2 - 3);
      g.lineBetween(-w / 2 + cut, h / 2 - 3, -w / 2, 0);

      if (this.pressed && !this.disabled) {
        g.fillStyle(0x000000, vivid ? 0.15 : 0.05);
        fillPlateShape(g, w, h, cut);
      }

      this.labelText.setColor(toHex(text));
      if (this.icon) this.drawIcon();
    }

    setLabel(label) {
      this.labelText.setText(label);
      this.draw();
      return this;
    }

    setOnClick(handler) {
      this.onClick = handler;
      return this;
    }

    setDisabled(disabled) {
      this.disabled = disabled;
      this.setCursor(disabled ? 'default' : 'pointer');
      this.setAlpha(disabled ? 0.5 : 1);
      return this;
    }
  }

  /** Moldura hexagonal do personagem (canto superior direito). */
  function buildAvatarFrame(scene, x, y, size, profile, opts) {
    opts = opts || {};
    const container = scene.add.container(x, y);
    const g = scene.add.graphics();

    const w = size;
    const h = opts.height === undefined ? size * 0.92 : opts.height;
    const cut = opts.cut === undefined ? size * 0.3 : opts.cut;

    g.fillStyle(0x000000, 0.3);
    fillPlateShape(g, w, h, cut);

    g.fillStyle(0x6f3bd6, 1);
    fillPlateShape(g, w, h - 6, cut - 2);

    g.fillStyle(0xa882ff, 0.9);
    g.fillRoundedRect(-w / 2 + cut + 7, -h / 2 + 5, w - cut * 2 - 14, (h - 12) * 0.32, 8);

    g.lineStyle(3, 0xe4d6ff, 0.95);
    g.lineBetween(-w / 2, 0, -w / 2 + cut, -h / 2 + 3);
    g.lineBetween(-w / 2 + cut, -h / 2 + 3, w / 2 - cut, -h / 2 + 3);
    g.lineBetween(w / 2 - cut, -h / 2 + 3, w / 2, 0);
    g.lineBetween(w / 2, 0, w / 2 - cut, h / 2 - 3);
    g.lineBetween(w / 2 - cut, h / 2 - 3, -w / 2 + cut, h / 2 - 3);
    g.lineBetween(-w / 2 + cut, h / 2 - 3, -w / 2, 0);

    container.add(g);

    const radius = opts.radius === undefined ? size * 0.29 : opts.radius;
    const circle = scene.add.graphics();
    circle.fillStyle(0xffffff, 1);
    circle.fillCircle(0, 0, radius);
    circle.lineStyle(3, 0xd9c7ff, 0.9);
    circle.strokeCircle(0, 0, radius);
    container.add(circle);

    if (profile) {
      const avatar = P2M.art.buildAvatar(scene, 0, radius * 0.62, profile.look, radius / 118);
      container.add(avatar);
    }

    scene.add.existing(container);
    return container;
  }

  // ---------------------------------------------------------- caixa de fala

  /**
   * Escreve o texto devagar, com opção de completar imediatamente.
   * Devolve um controlador para o chamador poder encerrar antes da hora.
   */
  function typeText(scene, textObject, fullText, opts) {
    const pace = (opts && opts.pace) || 14;
    let index = 0;
    let finished = false;
    let event = null;

    textObject.setText('');

    const stop = () => {
      finished = true;
      if (event) event.remove();
    };

    const complete = () => {
      if (finished) return;
      stop();
      textObject.setText(fullText);
    };

    event = scene.time.addEvent({
      delay: pace,
      loop: true,
      callback: () => {
        if (finished) return;
        index += 1;
        textObject.setText(fullText.slice(0, index));
        if (index >= fullText.length) {
          stop();
          textObject.setText(fullText);
        }
      },
    });

    return {
      complete,
      isDone: () => finished,
      destroy: stop,
    };
  }

  /**
   * Caixa de diálogo do Administrador e de outros personagens.
   * Aparece com animação, escreve a mensagem e chama onDone ao continuar.
   */
  function openDialogBox(scene, opts) {
    opts = opts || {};
    const width = opts.width || 1020;
    const height = opts.height || 470;
    const accent = opts.accent === undefined ? PALETTE.gold : opts.accent;

    const root = scene.add.container(T.GAME_WIDTH / 2, T.GAME_HEIGHT / 2).setDepth(2600).setAlpha(0);

    const dim = scene.add.rectangle(0, 0, T.GAME_WIDTH, T.GAME_HEIGHT, 0x03101c, 0.72).setInteractive();
    root.add(dim);

    const panel = scene.add.graphics();
    drawPanel(panel, -width / 2, -height / 2, width, height, {
      radius: 30,
      glow: accent,
      glowAlpha: 0.16,
      fillAlpha: 0.98,
    });
    // Faixa superior com a cor do remetente
    panel.fillStyle(accent, 0.14);
    panel.fillRoundedRect(-width / 2, -height / 2, width, 74, { tl: 30, tr: 30, bl: 0, br: 0 });
    panel.lineStyle(2, accent, 0.55);
    panel.lineBetween(-width / 2 + 40, -height / 2 + 74, width / 2 - 40, -height / 2 + 74);
    root.add(panel);

    const senderText = scene.add
      .text(-width / 2 + 44, -height / 2 + 37, opts.sender || 'ADMINISTRADOR', {
        fontFamily: T.FONT_TITLE,
        fontStyle: 'bold',
        fontSize: '24px',
        color: toHex(accent),
      })
      .setOrigin(0, 0.5);
    root.add(senderText);

    if (opts.portrait) {
      const portrait = opts.portrait(scene, 0, 0);
      if (portrait) {
        portrait.setPosition(-width / 2 + 128, 20).setScale(0.52);
        root.add(portrait);
      }
    }

    const textX = -width / 2 + (opts.portrait ? 250 : 60);
    const textWidth = width - (opts.portrait ? 250 : 60) - 60;

    const message = scene.add
      .text(textX, -height / 2 + 104, '', {
        ...T.textStyle(opts.fontSize || 21, PALETTE.ivory),
        wordWrap: { width: textWidth, useAdvancedWrap: true },
        lineSpacing: 9,
      })
      .setOrigin(0, 0);
    root.add(message);

    const body = opts.message || '';
    let typing = null;

    const button = new GameButton(scene, width / 2 - 150, height / 2 - 58, {
      width: 250,
      height: 58,
      label: opts.buttonLabel || 'Continuar',
      fontSize: 21,
      onClick: () => {
        if (typing && !typing.isDone()) {
          typing.complete();
          return;
        }
        close();
        if (opts.onDone) opts.onDone();
      },
    });
    root.add(button);

    const hint = scene.add
      .text(textX, height / 2 - 52, 'Toque no texto para ver a mensagem inteira', T.textStyle(13, PALETTE.mist))
      .setOrigin(0, 0.5)
      .setAlpha(0.6);
    root.add(hint);

    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      if (typing) typing.destroy();
      scene.tweens.add({
        targets: root,
        alpha: 0,
        scale: 0.97,
        duration: 170,
        ease: 'Quad.easeIn',
        onComplete: () => root.destroy(true),
      });
    }

    dim.on('pointerup', () => {
      if (typing && !typing.isDone()) typing.complete();
    });

    root.setScale(0.95);
    scene.tweens.add({ targets: root, alpha: 1, scale: 1, duration: 260, ease: 'Back.easeOut' });
    P2M.audio.play('pop');

    scene.time.delayedCall(240, () => {
      typing = typeText(scene, message, body);
    });

    return { close };
  }

  /** Confirmação de apagar progresso (usada no menu e nas configurações). */
  function openResetConfirm(scene, onDone) {
    openModal(scene, 640, 470, (body, close) => {
      body.add(scene.add.text(0, -170, 'Apagar todo o progresso?', T.titleStyle(28, PALETTE.ivory)).setOrigin(0.5));
      body.add(
        scene.add
          .text(
            0,
            -108,
            'Isso apaga o personagem, a aparência escolhida, o nível, as fases concluídas e as regiões desbloqueadas. O progresso fica salvo apenas neste dispositivo e não pode ser recuperado.',
            Object.assign(T.textStyle(16, PALETTE.mist), {
              wordWrap: { width: 510, useAdvancedWrap: true },
              align: 'center',
              lineSpacing: 5,
            }),
          )
          .setOrigin(0.5, 0),
      );

      body.add(
        new GameButton(scene, -120, 110, {
          width: 220,
          height: 52,
          label: 'Cancelar',
          variant: 'ghost',
          fontSize: 18,
          onClick: close,
        }),
      );
      body.add(
        new GameButton(scene, 120, 110, {
          width: 220,
          height: 52,
          label: 'Sim, apagar tudo',
          variant: 'danger',
          fontSize: 17,
          onClick: () => {
            close();
            if (onDone) onDone();
          },
        }),
      );
    });
  }

  /** Painel de configurações do menu inicial. */
  function openSettingsModal(scene, opts) {
    opts = opts || {};
    openModal(scene, 700, 660, (body, close) => {
      body.add(scene.add.text(0, -276, 'Configurações', T.titleStyle(32, PALETTE.ivory)).setOrigin(0.5));
      body.add(
        scene.add.text(0, -240, 'Ajustes do reino neste dispositivo', T.textStyle(14, PALETTE.mist)).setOrigin(0.5),
      );

      const soundButton = new GameButton(scene, 0, -170, {
        width: 500,
        height: 56,
        label: P2M.audio.isMuted() ? 'Som: desligado' : 'Som: ligado',
        variant: 'ghost',
        fontSize: 20,
        onClick: () => {
          const muted = P2M.audio.toggleMute();
          soundButton.setLabel(muted ? 'Som: desligado' : 'Som: ligado');
          if (!muted) P2M.audio.play('click');
        },
      });
      body.add(soundButton);

      body.add(
        new GameButton(scene, 0, -100, {
          width: 500,
          height: 56,
          label: 'Como funciona',
          variant: 'ghost',
          fontSize: 20,
          onClick: () => {
            close();
            scene.time.delayedCall(180, () => openHelpModal(scene));
          },
        }),
      );

      body.add(
        new GameButton(scene, 0, -30, {
          width: 500,
          height: 56,
          label: P2M.state.hasProfile() ? 'Editar personagem' : 'Criar personagem',
          variant: 'ghost',
          fontSize: 20,
          onClick: () => {
            close();
            scene.time.delayedCall(180, () => {
              if (opts.onCharacter) opts.onCharacter();
            });
          },
        }),
      );

      const divider = scene.add.graphics();
      divider.lineStyle(1.5, PALETTE.line, 0.5);
      divider.lineBetween(-250, 30, 250, 30);
      body.add(divider);

      body.add(
        scene.add
          .text(0, 44, 'OPÇÕES DA CONTA', Object.assign(T.textStyle(11, PALETTE.mist), { fontStyle: 'bold' }))
          .setOrigin(0.5)
          .setAlpha(0.6),
      );

      body.add(
        new GameButton(scene, 0, 84, {
          width: 340,
          height: 44,
          label: 'Apagar progresso…',
          variant: 'ghost',
          fontSize: 16,
          onClick: () => {
            close();
            scene.time.delayedCall(180, () =>
              openResetConfirm(scene, () => {
                P2M.state.resetProgress();
                if (opts.onReset) opts.onReset();
              }),
            );
          },
        }),
      );

      body.add(
        scene.add
          .text(0, 146, T.COPYRIGHT, T.textStyle(12, PALETTE.mist))
          .setOrigin(0.5)
          .setAlpha(0.55),
      );
    });
  }

  // ------------------------------------------------------ ondas nos botões DOM

  /**
   * Os botões HTML (modal de apelido) recebem as mesmas ondas expansivas dos
   * botões do Canvas. Cada onda usa o border-radius do próprio botão, então
   * acompanha o formato arredondado sem virar um círculo genérico.
   */
  function bindDomButtonFx() {
    const buttons = document.querySelectorAll('.btn');
    for (const button of buttons) {
      if (button.dataset.fxBound) continue;
      button.dataset.fxBound = '1';
      button.addEventListener('pointerdown', () => {
        for (let i = 0; i < 3; i += 1) {
          const wave = document.createElement('span');
          wave.className = 'btn-wave';
          wave.style.animationDelay = i * 80 + 'ms';
          button.appendChild(wave);
          wave.addEventListener('animationend', () => wave.remove());
        }
      });
    }
  }

  bindDomButtonFx();

  P2M.ui = {
    GameButton,
    PlateButton,
    Swatch,
    drawPanel,
    createPill,
    showToast,
    openModal,
    openHelpModal,
    openAdminModal,
    openNameModal,
    openDialogBox,
    openSettingsModal,
    openResetConfirm,
    buildAvatarFrame,
    typeText,
    drawGearIcon,
    drawBookIcon,
    drawMenuIcon,
    drawStarIcon,
    drawPlateShape,
    decorateHotspot,
    spawnShapeRipples,
  };
})(window);
