/* Criação do personagem: apelido, pelagem, orelhas e acessórios. */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const E = P2M.engine;
  const T = P2M.theme;
  const PALETTE = T.PALETTE;
  const { GameButton, Swatch, drawPanel, showToast, openNameModal } = P2M.ui;
  const { ACCESSORIES, ACCESSORY_COLORS, EARS, FUR_OPTIONS, buildAvatar } = P2M.art;
  const { defaultLook, getSave, saveProfile } = P2M.state;

  const PREVIEW_X = 470;
  const PREVIEW_Y = 560;

  class CharacterScene extends E.Scene {
    constructor() {
      super(T.SCENES.character);
    }

    create() {
      P2M.audio.startMusic('menu');
      const save = getSave();
      this.look = save.profile ? Object.assign({}, save.profile.look) : defaultLook();
      this.nickname = save.profile ? save.profile.nickname : '';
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

    buildBackground() {
      const g = this.add.graphics();
      const W = T.GAME_WIDTH;
      const H = T.GAME_HEIGHT;

      g.fillGradientStyle(0x0d2738, 0x0d2738, 0x06101a, 0x06101a, 1);
      g.fillRect(0, 0, W, H);

      g.fillStyle(PALETTE.teal, 0.06);
      g.fillCircle(PREVIEW_X, 470, 300);
      g.fillStyle(PALETTE.orchid, 0.05);
      g.fillCircle(1180, 420, 420);

      for (let i = 0; i < 70; i += 1) {
        const x = E.Between(20, W - 20);
        const y = E.Between(20, 640);
        g.fillStyle(0xffffff, E.FloatBetween(0.12, 0.5));
        g.fillCircle(x, y, E.FloatBetween(0.7, 1.8));
      }

      this.add.particles(0, 0, 'mote', {
        x: { min: 80, max: 820 },
        y: { min: 300, max: 800 },
        lifespan: 7000,
        speedY: { min: -24, max: -8 },
        scale: { start: 0.42, end: 0 },
        alpha: { start: 0.5, end: 0 },
        frequency: 320,
        tint: 0x8df6e2,
      });
    }

    buildHeader(hasProfile) {
      new GameButton(this, 112, 56, {
        width: 168,
        height: 52,
        label: 'Voltar',
        variant: 'ghost',
        fontSize: 19,
        onClick: () => {
          this.cameras.main.fadeOut(200, 6, 16, 26);
          this.time.delayedCall(210, () => {
            this.scene.start(hasProfile ? T.SCENES.map : T.SCENES.menu);
          });
        },
      });

      this.add.text(T.GAME_WIDTH / 2, 48, hasProfile ? 'Seu explorador' : 'Crie seu personagem', T.titleStyle(34, PALETTE.ivory)).setOrigin(0.5);
      this.add
        .text(T.GAME_WIDTH / 2, 84, 'Escolha o apelido e a aparência do seu explorador', T.textStyle(15, PALETTE.mist))
        .setOrigin(0.5);
    }

    buildPreview() {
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
          ...T.textStyle(18, PALETTE.ivory),
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
    }

    refreshAvatar() {
      if (this.avatar) this.avatar.destroy();
      this.avatar = buildAvatar(this, PREVIEW_X, PREVIEW_Y, this.look, 1.15);
    }

    buildPanel() {
      const panel = this.add.graphics();
      drawPanel(panel, 840, 140, 700, 700, { radius: 28, glowAlpha: 0.1 });

      this.add.text(880, 168, 'Aparência', T.titleStyle(28, PALETTE.ivory));

      const label = (text, y) => {
        this.add.text(880, y, text, { ...T.textStyle(15, PALETTE.goldSoft), fontStyle: 'bold' }).setOrigin(0, 0.5);
      };

      label('APELIDO', 230);
      this.nameButton = new GameButton(this, 1190, 276, {
        width: 620,
        height: 54,
        label: this.nickname || 'Escolher apelido',
        variant: 'ghost',
        fontSize: 21,
        onClick: () => this.openNickname(),
      });

      label('PELAGEM', 328);
      FUR_OPTIONS.forEach((fur, index) => {
        const swatch = new Swatch(this, 966 + index * 72, 376, fur.base, 42, () => this.selectFur(index));
        swatch.setSelected(index === this.look.fur);
        this.furSwatches.push(swatch);
      });

      label('ORELHAS', 428);
      EARS.forEach((ear, index) => {
        this.earButtons.push(
          new GameButton(this, 968 + index * 212, 474, {
            width: 196,
            height: 50,
            label: ear.label,
            fontSize: 17,
            onClick: () => this.selectEar(ear.id),
          }),
        );
      });
      this.syncEarButtons();

      label('ACESSÓRIO', 528);
      ACCESSORIES.forEach((item, index) => {
        const coluna = index % 3;
        const linha = Math.floor(index / 3);
        this.accessoryButtons.push(
          new GameButton(this, 968 + coluna * 212, 574 + linha * 52, {
            width: 196,
            height: 44,
            label: item.label,
            fontSize: 16,
            onClick: () => this.selectAccessory(item.id),
          }),
        );
      });
      this.syncAccessoryButtons();

      label('COR DO ACESSÓRIO', 680);
      ACCESSORY_COLORS.forEach((color, index) => {
        const swatch = new Swatch(this, 966 + index * 72, 724, color, 38, () => this.selectAccessoryColor(color, index));
        swatch.setSelected(color === this.look.accessoryColor);
        this.colorSwatches.push(swatch);
      });

      new GameButton(this, 1190, 792, {
        width: 420,
        height: 56,
        label: 'Salvar e continuar',
        fontSize: 23,
        onClick: () => this.confirm(),
      });
    }

    openNickname() {
      openNameModal(this.nickname, (name) => {
        this.nickname = name;
        if (this.nameButton) this.nameButton.setLabel(name);
        if (this.plaqueText) this.plaqueText.setText(name);
      });
    }

    selectFur(index) {
      this.look.fur = index;
      this.furSwatches.forEach((swatch, i) => swatch.setSelected(i === index));
      this.refreshAvatar();
    }

    selectEar(ear) {
      this.look.ear = ear;
      this.syncEarButtons();
      this.refreshAvatar();
    }

    syncEarButtons() {
      let active = EARS.findIndex((ear) => ear.id === this.look.ear);
      if (active < 0) {
        this.look.ear = EARS[0].id;
        active = 0;
      }
      this.earButtons.forEach((button, index) => button.setVariant(index === active ? 'primary' : 'ghost'));
    }

    selectAccessory(accessory) {
      this.look.accessory = accessory;
      this.syncAccessoryButtons();
      this.refreshAvatar();
    }

    syncAccessoryButtons() {
      let active = ACCESSORIES.findIndex((item) => item.id === this.look.accessory);
      if (active < 0) {
        this.look.accessory = ACCESSORIES[0].id;
        active = 0;
      }
      this.accessoryButtons.forEach((button, index) => button.setVariant(index === active ? 'primary' : 'ghost'));
    }

    selectAccessoryColor(color, index) {
      this.look.accessoryColor = color;
      this.colorSwatches.forEach((swatch, i) => swatch.setSelected(i === index));
      this.refreshAvatar();
    }

    confirm() {
      if (this.nickname.trim().length < 2) {
        showToast(this, 'Escolha um apelido com pelo menos 2 caracteres.', PALETTE.magmaSoft);
        this.openNickname();
        return;
      }

      saveProfile({ nickname: this.nickname, look: Object.assign({}, this.look) });
      this.cameras.main.fadeOut(260, 6, 16, 26);
      this.time.delayedCall(270, () => this.scene.start(T.SCENES.map));
    }
  }

  P2M.scenes = P2M.scenes || {};
  P2M.scenes.character = CharacterScene;
})(window);
