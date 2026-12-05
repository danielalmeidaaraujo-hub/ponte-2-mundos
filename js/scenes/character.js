/*
 * Criação do personagem em quatro etapas: nome, raça, cores e aparência.
 *
 * As opções vêm de P2M.characterData (js/character-data.js). Para acrescentar
 * uma nova raça, cor, orelha ou acessório basta editar aquele arquivo: esta
 * tela monta as listas automaticamente.
 */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const E = P2M.engine;
  const T = P2M.theme;
  const PALETTE = T.PALETTE;
  const { GameButton, Swatch, drawPanel, showToast, openNameModal } = P2M.ui;
  const { buildAvatar } = P2M.art;
  const { RACES, COLORS, EARS, ACCESSORIES, ACCESSORY_COLORS, getRace, normalizeLook, composeLook } =
    P2M.characterData;
  const { getSave, saveProfile, setFlag } = P2M.state;

  const PREVIEW_X = 420;
  const PREVIEW_Y = 534;
  const PANEL = { x: 820, y: 140, w: 720, h: 710 };

  const STEP_LABELS = ['Nome', 'Raça', 'Cores', 'Aparência'];
  const NAME_SUGGESTIONS = ['Aurora', 'Bento', 'Cacau', 'Nina'];

  class CharacterScene extends E.Scene {
    constructor() {
      super(T.SCENES.character);
    }

    create() {
      P2M.audio.startMusic('menu');
      const save = getSave();
      const profile = save.profile;

      this.hasProfile = !!profile;
      this.nickname = profile ? profile.nickname : '';
      this.raceId = profile ? profile.raceId : RACES[0].id;
      this.look = profile ? normalizeLook(profile.look) : composeLook({ raceId: this.raceId });
      this.step = 0;
      this.stepContent = null;
      this.stepTabs = [];
      this.transitioning = false;

      this.cameras.main.fadeIn(340, 6, 16, 26);

      this.buildBackground();
      P2M.anim.ambient(this, 'character');
      this.buildHeader();
      this.buildPreview();
      this.buildPanel();
      this.showStep(0, false);
      this.refreshAvatar();
    }

    buildBackground() {
      const g = this.add.graphics();
      const W = T.GAME_WIDTH;
      const H = T.GAME_HEIGHT;

      g.fillGradientStyle(0x0d2738, 0x0d2738, 0x06101a, 0x06101a, 1);
      g.fillRect(0, 0, W, H);

      g.fillStyle(PALETTE.teal, 0.06);
      g.fillCircle(PREVIEW_X, 450, 330);
      g.fillStyle(PALETTE.orchid, 0.06);
      g.fillCircle(1240, 420, 420);

      for (let i = 0; i < 80; i += 1) {
        g.fillStyle(0xffffff, E.FloatBetween(0.1, 0.45));
        g.fillCircle(E.Between(20, W - 20), E.Between(20, 700), E.FloatBetween(0.6, 1.8));
      }

      this.add.particles(0, 0, 'mote', {
        x: { min: 80, max: 760 },
        y: { min: 280, max: 820 },
        lifespan: 7600,
        speedY: { min: -22, max: -6 },
        scale: { start: 0.4, end: 0 },
        alpha: { start: 0.45, end: 0 },
        frequency: 340,
        tint: 0x8df6e2,
      });
    }

    buildHeader() {
      new GameButton(this, 108, 54, {
        width: 158,
        height: 50,
        label: 'Voltar',
        variant: 'ghost',
        fontSize: 18,
        onClick: () => this.exitScene(),
      });

      this.add
        .text(T.GAME_WIDTH / 2, 46, this.hasProfile ? 'Seu personagem' : 'Crie seu personagem', T.titleStyle(34, PALETTE.ivory))
        .setOrigin(0.5);
      this.add
        .text(
          T.GAME_WIDTH / 2,
          82,
          'Monte sua identidade no Reino Caníria — do seu jeito.',
          T.textStyle(15, PALETTE.mist),
        )
        .setOrigin(0.5);
    }

    buildPreview() {
      drawPanel(this.add.graphics(), 56, 138, 724, 716, { radius: 30, glowAlpha: 0.1 });

      this.add
        .text(96, 170, 'PRÉVIA', Object.assign(T.textStyle(12, PALETTE.goldSoft), { fontStyle: 'bold' }))
        .setAlpha(0.85);

      const glow = this.add.graphics();
      glow.fillStyle(PALETTE.teal, 0.06);
      glow.fillCircle(PREVIEW_X, 500, 250);
      glow.fillStyle(PALETTE.teal, 0.09);
      glow.fillCircle(PREVIEW_X, 520, 168);

      const pedestal = this.add.graphics();
      pedestal.fillStyle(0x061520, 0.92);
      pedestal.fillEllipse(PREVIEW_X, 754, 470, 86);
      pedestal.lineStyle(2, PALETTE.teal, 0.34);
      pedestal.strokeEllipse(PREVIEW_X, 754, 470, 86);
      pedestal.fillStyle(PALETTE.teal, 0.08);
      pedestal.fillEllipse(PREVIEW_X, 748, 370, 54);

      const plaque = this.add.graphics();
      plaque.fillStyle(0x061520, 0.94);
      plaque.fillRoundedRect(PREVIEW_X - 280, 792, 560, 42, 21);
      plaque.lineStyle(1.5, PALETTE.line, 0.65);
      plaque.strokeRoundedRect(PREVIEW_X - 280, 792, 560, 42, 21);

      this.previewName = this.add
        .text(PREVIEW_X, 813, this.nickname || 'Sem nome ainda', {
          ...T.textStyle(20, PALETTE.ivory),
          fontStyle: 'bold',
        })
        .setOrigin(0.5);

      this.previewRace = this.add
        .text(PREVIEW_X, 700, '', T.textStyle(15, PALETTE.tealSoft))
        .setOrigin(0.5);
      this.syncPreviewLabels();
    }

    buildPanel() {
      drawPanel(this.add.graphics(), PANEL.x, PANEL.y, PANEL.w, PANEL.h, { radius: 30, glowAlpha: 0.1 });

      this.add.text(PANEL.x + 40, PANEL.y + 24, 'Personalização', T.titleStyle(28, PALETTE.ivory));

      const tabWidth = 150;
      const gap = 14;
      const total = STEP_LABELS.length * tabWidth + (STEP_LABELS.length - 1) * gap;
      const start = PANEL.x + (PANEL.w - total) / 2 + tabWidth / 2;

      STEP_LABELS.forEach((label, index) => {
        const button = new GameButton(this, start + index * (tabWidth + gap), PANEL.y + 86, {
          width: tabWidth,
          height: 42,
          label: index + 1 + ' · ' + label,
          variant: index === this.step ? 'primary' : 'ghost',
          fontSize: 15,
          onClick: () => {
            if (index === this.step) return;
            if (index > 0 && !this.validateName(false)) return;
            this.showStep(index);
          },
        });
        this.stepTabs.push(button);
      });

      const divider = this.add.graphics();
      divider.lineStyle(1.5, PALETTE.line, 0.45);
      divider.lineBetween(PANEL.x + 36, PANEL.y + 124, PANEL.x + PANEL.w - 36, PANEL.y + 124);

      this.backButton = new GameButton(this, PANEL.x + 150, PANEL.y + PANEL.h - 54, {
        width: 190,
        height: 52,
        label: 'Anterior',
        variant: 'ghost',
        fontSize: 18,
        onClick: () => {
          if (this.step === 0) return;
          this.showStep(this.step - 1);
        },
      });

      this.nextButton = new GameButton(this, PANEL.x + PANEL.w - 190, PANEL.y + PANEL.h - 54, {
        width: 260,
        height: 52,
        label: 'Próximo',
        fontSize: 20,
        onClick: () => this.advance(),
      });
    }

    advance() {
      if (this.transitioning) return;
      if (!this.validateName(true)) return;

      if (this.step < STEP_LABELS.length - 1) {
        this.showStep(this.step + 1);
        return;
      }
      this.confirm();
    }

    validateName(warn) {
      if (this.nickname.trim().length >= 2) return true;
      if (warn) {
        P2M.audio.play('error');
        showToast(this, 'Escolha um nome com pelo menos 2 letras.', PALETTE.magmaSoft);
        this.openNickname();
      }
      return false;
    }

    showStep(index, animate) {
      this.step = index;
      this.syncTabs();
      this.syncPreviewLabels();

      if (this.nextButton) {
        this.nextButton.setLabel(index === STEP_LABELS.length - 1 ? 'Concluir' : 'Próximo');
      }
      if (this.backButton) {
        this.backButton.setVisible(index > 0);
      }

      // O conteúdo anterior sai na hora: assim, trocar de etapa rapidamente
      // nunca deixa dois passos desenhados um sobre o outro.
      if (this.stepContent) {
        this.stepContent.destroy(true);
        this.stepContent = null;
      }

      const content = this.add.container(0, 0).setAlpha(0).setDepth(6);
      this.stepContent = content;
      this.buildStepContent(index, content);

      if (animate === false) {
        content.setAlpha(1);
      } else {
        content.setPosition(24, 0);
        this.tweens.add({
          targets: content,
          alpha: 1,
          x: 0,
          duration: 220,
          ease: 'Quad.easeOut',
        });
      }
    }

    syncTabs() {
      this.stepTabs.forEach((tab, index) => tab.setVariant(index === this.step ? 'primary' : 'ghost'));
    }

    syncPreviewLabels() {
      if (this.previewName) this.previewName.setText(this.nickname || 'Sem nome ainda');
      if (this.previewRace) this.previewRace.setText(getRace(this.raceId).name);
    }

    buildStepContent(index, content) {
      if (index === 0) this.buildNameStep(content);
      else if (index === 1) this.buildRaceStep(content);
      else if (index === 2) this.buildColorStep(content);
      else this.buildLookStep(content);
    }

    // ------------------------------------------------------------- etapa 1
    buildNameStep(content) {
      const x = PANEL.x + 40;
      const y = PANEL.y + 160;

      content.add(this.add.text(x, y, 'Como devemos te chamar?', T.titleStyle(30, PALETTE.ivory)));
      content.add(
        this.add.text(
          x,
          y + 44,
          'Esse nome aparece no mapa, na sua aba de personagem e nos diálogos.',
          T.textStyle(15, PALETTE.mist),
        ),
      );

      this.nameButton = new GameButton(this, PANEL.x + PANEL.w / 2, y + 128, {
        width: 600,
        height: 66,
        label: this.nickname || 'Toque para digitar seu nome',
        variant: 'ghost',
        fontSize: this.nickname ? 26 : 20,
        onClick: () => this.openNickname(),
      });
      content.add(this.nameButton);

      content.add(
        this.add
          .text(
            PANEL.x + PANEL.w / 2,
            y + 178,
            'Até 14 caracteres · você poderá mudar depois',
            T.textStyle(13, PALETTE.mist),
          )
          .setOrigin(0.5)
          .setAlpha(0.65),
      );

      content.add(
        this.add.text(x, y + 224, 'SUGESTÕES', Object.assign(T.textStyle(12, PALETTE.goldSoft), { fontStyle: 'bold' })),
      );

      NAME_SUGGESTIONS.forEach((name, i) => {
        content.add(
          new GameButton(this, x + 82 + i * 158, y + 282, {
            width: 144,
            height: 46,
            label: name,
            variant: this.nickname === name ? 'primary' : 'ghost',
            fontSize: 17,
            onClick: () => {
              this.nickname = name;
              this.syncNickname();
              this.showStep(0, false);
            },
          }),
        );
      });

      content.add(
        this.add
          .text(
            PANEL.x + PANEL.w / 2,
            y + 348,
            'Dica: escolha algo fácil de lembrar. Não existem nomes errados.',
            T.textStyle(14, PALETTE.mist),
          )
          .setOrigin(0.5)
          .setAlpha(0.75),
      );
    }

    openNickname() {
      openNameModal(this.nickname, (name) => {
        this.nickname = name;
        this.syncNickname();
        this.showStep(this.step, false);
      });
    }

    syncNickname() {
      this.syncPreviewLabels();
      if (this.nameButton) {
        this.nameButton.setLabel(this.nickname || 'Toque para digitar seu nome');
        this.nameButton.setFontSize(this.nickname ? 26 : 20);
      }
    }

    // ------------------------------------------------------------- etapa 2
    buildRaceStep(content) {
      const x = PANEL.x + 40;
      const y = PANEL.y + 160;

      content.add(this.add.text(x, y, 'Qual raça combina com você?', T.titleStyle(30, PALETTE.ivory)));
      content.add(
        this.add.text(
          x,
          y + 44,
          'A raça sugere uma pelagem e um formato de orelha. Você pode mudar tudo depois.',
          T.textStyle(15, PALETTE.mist),
        ),
      );

      const cardW = 190;
      const cardH = 258;
      const gap = 22;
      const total = RACES.length * cardW + (RACES.length - 1) * gap;
      const startX = PANEL.x + (PANEL.w - total) / 2 + cardW / 2;

      RACES.forEach((race, index) => {
        const cx = startX + index * (cardW + gap);
        const cy = y + 138 + cardH / 2;
        const card = this.add.container(cx, cy);

        const bg = this.add.graphics();
        card.add(bg);

        const dot = this.add.circle(0, -cardH / 2 + 48, 30, race.accent);
        dot.setAlpha(0.9);
        card.add(dot);
        card.add(
          this.add
            .text(0, -cardH / 2 + 48, String(index + 1).padStart(2, '0'), {
              ...T.textStyle(22, 0x06101a),
              fontStyle: 'bold',
            })
            .setOrigin(0.5),
        );

        card.add(
          this.add
            .text(0, -cardH / 2 + 100, race.name, {
              ...T.textStyle(19, PALETTE.ivory),
              fontStyle: 'bold',
              align: 'center',
              wordWrap: { width: cardW - 28, useAdvancedWrap: true },
            })
            .setOrigin(0.5, 0),
        );

        card.add(
          this.add
            .text(0, -cardH / 2 + 152, race.blurb, {
              ...T.textStyle(13, PALETTE.mist),
              align: 'center',
              wordWrap: { width: cardW - 34, useAdvancedWrap: true },
              lineSpacing: 4,
            })
            .setOrigin(0.5, 0),
        );

        const check = this.add
          .text(0, cardH / 2 - 26, 'SELECIONADA', {
            ...T.textStyle(11, PALETTE.tealSoft),
            fontStyle: 'bold',
          })
          .setOrigin(0.5);

        const paint = (selected) => {
          bg.clear();
          bg.fillStyle(0x081b28, 0.96);
          bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 20);
          bg.lineStyle(selected ? 3 : 1.5, selected ? race.accent : PALETTE.line, selected ? 1 : 0.6);
          bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 20);
          if (selected) {
            bg.fillStyle(race.accent, 0.1);
            bg.fillRoundedRect(-cardW / 2 + 4, -cardH / 2 + 4, cardW - 8, cardH - 8, 17);
          }
          check.setVisible(selected);
        };

        paint(this.raceId === race.id);
        card.add(check);

        card.setInteractive(new E.Rectangle(-cardW / 2, -cardH / 2, cardW, cardH), E.Rectangle.Contains);
        card.setCursor('pointer');
        card.on('pointerover', () => this.tweens.add({ targets: card, scale: 1.03, duration: 120 }));
        card.on('pointerout', () => this.tweens.add({ targets: card, scale: 1, duration: 120 }));
        card.on('pointerup', () => {
          this.applyRace(race);
          this.showStep(1, false);
        });

        content.add(card);
      });
    }

    applyRace(race) {
      this.raceId = race.id;
      this.look.fur = Math.max(0, Math.min(COLORS.length - 1, race.fur));
      this.look.ear = race.ear;
      this.refreshAvatar();
      this.syncPreviewLabels();
      P2M.audio.play('confirm');
    }

    // ------------------------------------------------------------- etapa 3
    buildColorStep(content) {
      const x = PANEL.x + 40;
      const y = PANEL.y + 160;

      content.add(this.add.text(x, y, 'Escolha suas cores', T.titleStyle(30, PALETTE.ivory)));
      content.add(
        this.add.text(x, y + 44, 'Pelagem e cor do acessório deixam seu explorador único.', T.textStyle(15, PALETTE.mist)),
      );

      content.add(
        this.add.text(x, y + 100, 'PELAGEM', Object.assign(T.textStyle(12, PALETTE.goldSoft), { fontStyle: 'bold' })),
      );

      COLORS.forEach((fur, index) => {
        const swatch = new Swatch(this, x + 34 + index * 78, y + 158, fur.base, 52, () => this.selectFur(index));
        swatch.setSelected(index === this.look.fur);
        content.add(swatch);
      });

      const furName = COLORS[this.look.fur] ? COLORS[this.look.fur].name : '';
      content.add(
        this.add
          .text(PANEL.x + PANEL.w / 2, y + 204, furName, {
            ...T.textStyle(17, PALETTE.tealSoft),
            fontStyle: 'bold',
          })
          .setOrigin(0.5),
      );

      content.add(
        this.add.text(x, y + 250, 'COR DO ACESSÓRIO', Object.assign(T.textStyle(12, PALETTE.goldSoft), { fontStyle: 'bold' })),
      );

      ACCESSORY_COLORS.forEach((color, index) => {
        const swatch = new Swatch(
          this,
          x + 34 + index * 84,
          y + 308,
          color,
          46,
          () => this.selectAccessoryColor(color, index),
        );
        swatch.setSelected(color === this.look.accessoryColor);
        content.add(swatch);
      });

      content.add(
        this.add
          .text(
            PANEL.x + PANEL.w / 2,
            y + 360,
            'Essas cores também aparecem nos detalhes do seu personagem.',
            T.textStyle(14, PALETTE.mist),
          )
          .setOrigin(0.5)
          .setAlpha(0.75),
      );
    }

    selectFur(index) {
      this.look.fur = index;
      this.refreshAvatar();
      this.showStep(2, false);
    }

    selectAccessoryColor(color, index) {
      this.look.accessoryColor = color;
      this.refreshAvatar();
      this.showStep(2, false);
    }

    // ------------------------------------------------------------- etapa 4
    buildLookStep(content) {
      const x = PANEL.x + 40;
      const y = PANEL.y + 160;

      content.add(this.add.text(x, y, 'Aparência final', T.titleStyle(30, PALETTE.ivory)));
      content.add(
        this.add.text(x, y + 44, 'Escolha as orelhas e o acessório do seu explorador.', T.textStyle(15, PALETTE.mist)),
      );

      content.add(
        this.add.text(x, y + 96, 'ORELHAS', Object.assign(T.textStyle(12, PALETTE.goldSoft), { fontStyle: 'bold' })),
      );

      EARS.forEach((ear, index) => {
        content.add(
          new GameButton(this, x + 96 + index * 200, y + 150, {
            width: 184,
            height: 48,
            label: ear.label,
            variant: this.look.ear === ear.id ? 'primary' : 'ghost',
            fontSize: 16,
            onClick: () => this.selectEar(ear.id),
          }),
        );
      });

      content.add(
        this.add.text(x, y + 212, 'ACESSÓRIO', Object.assign(T.textStyle(12, PALETTE.goldSoft), { fontStyle: 'bold' })),
      );

      ACCESSORIES.forEach((item, index) => {
        const col = index % 3;
        const row = Math.floor(index / 3);
        content.add(
          new GameButton(this, x + 96 + col * 200, y + 266 + row * 54, {
            width: 184,
            height: 44,
            label: item.label,
            variant: this.look.accessory === item.id ? 'primary' : 'ghost',
            fontSize: 15,
            onClick: () => this.selectAccessory(item.id),
          }),
        );
      });

      content.add(
        this.add
          .text(
            PANEL.x + PANEL.w / 2,
            y + 404,
            'Tudo pode ser alterado depois, no mapa, pelo botão do personagem.',
            T.textStyle(14, PALETTE.mist),
          )
          .setOrigin(0.5)
          .setAlpha(0.75),
      );
    }

    selectEar(ear) {
      this.look.ear = ear;
      this.refreshAvatar();
      this.showStep(3, false);
    }

    selectAccessory(accessory) {
      this.look.accessory = accessory;
      this.refreshAvatar();
      this.showStep(3, false);
    }

    refreshAvatar() {
      if (this.avatar) this.avatar.destroy();
      this.avatar = buildAvatar(this, PREVIEW_X, PREVIEW_Y, this.look, 1.12);
      this.avatar.setDepth(4);
    }

    // ------------------------------------------------------------- concluir
    confirm() {
      if (!this.validateName(true)) return;

      const current = P2M.state.getProfile();
      const player = saveProfile({
        id: current ? current.id : undefined,
        nickname: this.nickname,
        raceId: this.raceId,
        level: current ? current.level || 1 : 1,
        look: Object.assign({}, this.look),
        colors: { fur: this.look.fur, accessory: this.look.accessoryColor },
        appearance: { ear: this.look.ear, accessory: this.look.accessory },
      });

      setFlag('adminIntro', true);
      setFlag('storyIntro', true);

      P2M.audio.play('confirm');

      const content = this.stepContent;
      if (content) {
        this.tweens.add({ targets: content, alpha: 0, scale: 0.98, duration: 180, ease: 'Quad.easeIn' });
      }

      this.cameras.main.fadeOut(300, 6, 16, 26);
      this.time.delayedCall(320, () => this.scene.start(T.SCENES.map, { playerId: player.id }));
    }

    exitScene() {
      this.cameras.main.fadeOut(220, 6, 16, 26);
      this.time.delayedCall(230, () => this.scene.start(this.hasProfile ? T.SCENES.map : T.SCENES.menu));
    }
  }

  P2M.scenes = P2M.scenes || {};
  P2M.scenes.character = CharacterScene;
})(window);
