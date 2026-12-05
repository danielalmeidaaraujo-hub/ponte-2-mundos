/* Tela de região: cartão da região e lista de fases. */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const E = P2M.engine;
  const T = P2M.theme;
  const PALETTE = T.PALETTE;
  const { GameButton, createPill, drawPanel, showToast } = P2M.ui;
  const { drawPadlock, drawRegionIcon } = P2M.art;
  const { getRegion } = P2M.regions;
  const { isRegionUnlocked } = P2M.state;

  class RegionScene extends E.Scene {
    constructor() {
      super(T.SCENES.region);
    }

    create(data) {
      P2M.audio.startMusic('map');
      const region = getRegion(data && data.regionId);
      this.region = region;

      if (!region || !isRegionUnlocked(region.id)) {
        this.scene.start(T.SCENES.map);
        return;
      }

      this.cameras.main.fadeIn(320, 6, 16, 26);
      this.buildBackground();
      P2M.anim.ambient(this, 'region');
      this.buildHeader();
      this.buildRegionCard();
      this.buildPhases();
    }

    buildBackground() {
      const accent = this.region.accent;
      const g = this.add.graphics();
      const W = T.GAME_WIDTH;
      const H = T.GAME_HEIGHT;

      g.fillGradientStyle(0x0b2233, 0x0b2233, 0x050d15, 0x050d15, 1);
      g.fillRect(0, 0, W, H);

      g.fillStyle(accent, 0.06);
      g.fillCircle(300, 320, 380);
      g.fillStyle(accent, 0.04);
      g.fillCircle(1180, 640, 460);

      for (let i = 0; i < 70; i += 1) {
        g.fillStyle(0xffffff, E.FloatBetween(0.08, 0.4));
        g.fillCircle(E.Between(10, W - 10), E.Between(10, 620), E.FloatBetween(0.6, 1.7));
      }

      if (this.region.id === 'cidade-tecnologica') this.drawTechSkyline();
      else this.drawHills();

      this.add.particles(0, 0, 'mote', {
        x: { min: 0, max: W },
        y: { min: 240, max: H },
        lifespan: 8000,
        speedY: { min: -20, max: -6 },
        scale: { start: 0.36, end: 0 },
        alpha: { start: 0.4, end: 0 },
        frequency: 320,
        tint: accent,
      });
    }

    drawTechSkyline() {
      const city = this.add.graphics();
      city.fillStyle(0x0d2634, 0.9);
      const buildings = [
        { x: 0, w: 90, h: 120 },
        { x: 104, w: 60, h: 190 },
        { x: 178, w: 100, h: 140 },
        { x: 292, w: 70, h: 230 },
        { x: 376, w: 90, h: 160 },
        { x: 480, w: 64, h: 110 },
        { x: 1120, w: 80, h: 150 },
        { x: 1214, w: 70, h: 220 },
        { x: 1298, w: 96, h: 130 },
        { x: 1408, w: 74, h: 180 },
        { x: 1496, w: 104, h: 120 },
      ];
      for (const b of buildings) {
        city.fillRoundedRect(b.x, 820 - b.h, b.w, b.h, 8);
        city.fillStyle(PALETTE.gold, 0.4);
        for (let wy = 830 - b.h; wy < 800; wy += 26) {
          for (let wx = b.x + 12; wx < b.x + b.w - 10; wx += 22) {
            city.fillRect(wx, wy, 5, 7);
          }
        }
        city.fillStyle(0x0d2634, 0.9);
      }
      city.fillStyle(PALETTE.teal, 0.25);
      city.fillRect(1214, 820 - 230, 70, 4);
      city.fillStyle(0x07141d, 1);
      city.fillRect(0, 812, T.GAME_WIDTH, 88);
    }

    drawHills() {
      const g = this.add.graphics();
      g.fillStyle(0x0a1d28, 0.9);
      g.fillPoints(
        [
          new E.Vector2(0, 700),
          new E.Vector2(240, 600),
          new E.Vector2(520, 690),
          new E.Vector2(820, 590),
          new E.Vector2(1120, 690),
          new E.Vector2(1400, 610),
          new E.Vector2(1600, 700),
          new E.Vector2(1600, 900),
          new E.Vector2(0, 900),
        ],
        true,
      );
    }

    buildHeader() {
      new GameButton(this, 112, 56, {
        width: 168,
        height: 52,
        label: '‹ Mapa',
        variant: 'ghost',
        fontSize: 19,
        onClick: () => {
          this.cameras.main.fadeOut(200, 6, 16, 26);
          this.time.delayedCall(210, () => this.scene.start(T.SCENES.map));
        },
      });

      this.add
        .text(T.GAME_WIDTH / 2, 46, this.region.name, T.titleStyle(34, PALETTE.ivory))
        .setOrigin(0.5);
      this.add
        .text(T.GAME_WIDTH / 2, 82, 'Região do reino', T.textStyle(14, PALETTE.mist))
        .setOrigin(0.5);

      createPill(this, 1450, 56, 'Disponível', { color: PALETTE.teal, fontSize: 13 }).setDepth(10);
    }

    buildRegionCard() {
      const panel = this.add.graphics();
      drawPanel(panel, 60, 132, 520, 700, { radius: 28, glowAlpha: 0.1 });

      const emblem = this.add.container(320, 282).setScale(2.35);
      const icon = this.add.graphics();
      drawRegionIcon(icon, this.region.id);
      emblem.add(icon);

      this.add
        .text(
          320,
          404,
          this.region.name,
          Object.assign(T.titleStyle(30, PALETTE.ivory), {
            wordWrap: { width: 460, useAdvancedWrap: true },
            align: 'center',
          }),
        )
        .setOrigin(0.5, 0);

      const regionTag =
        this.region.kind === 'event'
          ? 'Evento especial'
          : this.region.id === 'cidade-tecnologica'
            ? 'Região inicial'
            : 'Região do reino';

      createPill(this, 320, 462, regionTag, {
        color: this.region.kind === 'event' ? PALETTE.orchid : PALETTE.gold,
        fontSize: 12,
      });

      this.add
        .text(
          320,
          500,
          this.region.summary,
          Object.assign(T.textStyle(16, PALETTE.mist), {
            wordWrap: { width: 430, useAdvancedWrap: true },
            align: 'center',
            lineSpacing: 6,
          }),
        )
        .setOrigin(0.5, 0);

      const divider = this.add.graphics();
      divider.lineStyle(1.5, PALETTE.line, 0.6);
      divider.lineBetween(110, 646, 530, 646);

      this.add
        .text(110, 668, 'STATUS', Object.assign(T.textStyle(12, PALETTE.mist), { fontStyle: 'bold' }))
        .setAlpha(0.7);
      createPill(this, 262, 668, 'Em desenvolvimento', { color: PALETTE.gold, fontSize: 11 });

      this.add
        .text(
          110,
          704,
          'Kennedyto conduzirá o tutorial desta região quando as fases estiverem prontas.',
          Object.assign(T.textStyle(14, PALETTE.tealSoft), {
            wordWrap: { width: 420, useAdvancedWrap: true },
            lineSpacing: 4,
          }),
        )
        .setAlpha(0.9);
    }

    buildPhases() {
      const panel = this.add.graphics();
      drawPanel(panel, 620, 132, 920, 700, { radius: 28, glowAlpha: 0.08 });

      this.add.text(660, 168, 'Fases', T.titleStyle(26, PALETTE.ivory));
      this.add
        .text(
          660,
          204,
          'A distribuição das fases será definida nas próximas etapas do desenvolvimento.',
          T.textStyle(14, PALETTE.mist),
        )
        .setAlpha(0.85);

      for (let index = 0; index < 3; index += 1) {
        this.buildPhaseCard(660, 240 + index * 118, 840, 106, index + 1);
      }

      this.buildRoadmap(660, 602, 840, 190);
    }

    buildPhaseCard(x, y, w, h, number) {
      const card = this.add.container(x, y);
      const playable = this.region.id === 'cidade-tecnologica' && number === 1;

      const bg = this.add.graphics();
      drawPanel(bg, 0, 0, w, h, {
        radius: 20,
        glowAlpha: 0.04,
        fillAlpha: 0.82,
        innerHighlight: false,
      });
      card.add(bg);

      const badge = this.add.graphics();
      badge.fillStyle(this.region.accent, 0.14);
      badge.fillCircle(58, h / 2, 27);
      badge.lineStyle(1.5, this.region.accent, 0.5);
      badge.strokeCircle(58, h / 2, 27);
      card.add(badge);
      card.add(
        this.add.text(58, h / 2, String(number), T.titleStyle(22, this.region.accent)).setOrigin(0.5),
      );

      card.add(this.add.text(104, 26, 'Fase ' + number, T.titleStyle(21, PALETTE.ivory)));
      card.add(
        this.add
          .text(
            104,
            60,
            playable ? 'Treino de campo: Árvore-Coruja de Maçã' : 'Conteúdo em definição',
            T.textStyle(14, playable ? PALETTE.tealSoft : PALETTE.mist),
          )
          .setAlpha(0.9),
      );

      const pill = createPill(this, 0, 0, playable ? 'Jogável' : 'Em breve', {
        color: playable ? PALETTE.teal : PALETTE.gold,
        fontSize: 11,
      });
      pill.setPosition(w - 160, h / 2);
      card.add(pill);

      if (!playable) {
        const lock = this.add.graphics();
        drawPadlock(lock, w - 52, h / 2 - 4, 1.1);
        card.add(lock);
      }

      card.setSize(w, h);
      card.setInteractive(new E.Rectangle(0, 0, w, h), E.Rectangle.Contains);
      card.setCursor('pointer');

      card.on('pointerover', () => {
        this.tweens.add({ targets: card, scale: 1.008, duration: 120, ease: 'Quad.easeOut' });
      });
      card.on('pointerout', () => {
        this.tweens.add({ targets: card, scale: 1, duration: 120, ease: 'Quad.easeOut' });
      });
      card.on('pointerup', () => {
        if (playable) {
          this.cameras.main.fadeOut(220, 6, 16, 26);
          this.time.delayedCall(230, () => this.scene.start(T.SCENES.battle));
          return;
        }
        showToast(this, 'Esta fase ainda será definida.', PALETTE.gold);
      });
    }

    buildRoadmap(x, y, w, h) {
      const bg = this.add.graphics();
      drawPanel(bg, x, y, w, h, {
        radius: 20,
        glowAlpha: 0.04,
        fillAlpha: 0.7,
        innerHighlight: false,
      });

      this.add.text(x + 28, y + 20, 'Planejado para esta etapa', T.titleStyle(17, PALETTE.goldSoft));

      const items = [
        'Tutorial com Kennedyto',
        'Sistema de energia: Sóis → eletricidade → cápsulas',
        'Primeiras batalhas com Floraunas',
      ];

      items.forEach((item, index) => {
        const iy = y + 62 + index * 38;
        const dot = this.add.graphics();
        dot.fillStyle(this.region.accent, 0.9);
        dot.fillCircle(x + 36, iy, 4);
        dot.lineStyle(1, this.region.accent, 0.35);
        dot.strokeCircle(x + 36, iy, 8);
        this.add.text(x + 56, iy, item, T.textStyle(15, PALETTE.mist)).setOrigin(0, 0.5);
        this.add
          .text(x + w - 28, iy, 'planejado', Object.assign(T.textStyle(11, PALETTE.mist), { fontStyle: 'bold' }))
          .setOrigin(1, 0.5)
          .setAlpha(0.55);
      });
    }
  }

  P2M.scenes = P2M.scenes || {};
  P2M.scenes.region = RegionScene;
})(window);
