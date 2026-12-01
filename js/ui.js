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
        .setOrigin(0.5);
      this.add(this.labelText);

      if (opts.sublabel) {
        this.subText = scene.add
          .text(0, 16, opts.sublabel, {
            fontFamily: T.FONT_BODY,
            fontSize: Math.max(12, Math.round(fontSize * 0.52)) + 'px',
            color: toHex(colors.text),
          })
          .setOrigin(0.5)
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
      if (this.subText) this.subText.setColor(toHex(colors.text));
    }

    setLabel(label) {
      this.labelText.setText(label);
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
        if (!this.selected) this.setScale(1.06);
      });
      this.on('pointerout', () => {
        if (!this.selected) this.setScale(1);
      });
      this.on('pointerup', onSelect);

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

  P2M.ui = {
    GameButton,
    Swatch,
    drawPanel,
    createPill,
    showToast,
    openModal,
    openHelpModal,
    openAdminModal,
    openNameModal,
  };
})(window);
