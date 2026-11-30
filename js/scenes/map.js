/* Mapa do reino: caminho entre as regiões e nós clicáveis. */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const E = P2M.engine;
  const T = P2M.theme;
  const PALETTE = T.PALETTE;
  const { GameButton, createPill, drawPanel, openModal, openHelpModal } = P2M.ui;
  const { buildAvatar, drawPadlock, drawRegionIcon } = P2M.art;
  const { getSave, isRegionUnlocked, resetProgress } = P2M.state;
  const { MAP_BRANCH, MAP_ROUTE, REGIONS, getRegion } = P2M.regions;

  const PANEL = { x: 60, y: 112, w: 1480, h: 730 };

  const LAND = [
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

  /** Gerador determinístico para a vegetação decorativa não "tremer". */
  function seededRandom(seed) {
    let state = 0;
    for (let i = 0; i < seed.length; i += 1) state = (state * 31 + seed.charCodeAt(i)) >>> 0;
    return () => {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  class MapScene extends E.Scene {
    constructor() {
      super(T.SCENES.map);
    }

    create() {
      const save = getSave();
      if (!save.profile) {
        this.scene.start(T.SCENES.character);
        return;
      }

      this.cameras.main.fadeIn(320, 6, 16, 26);

      this.buildBackground();
      this.buildPanelArt();
      this.buildPath();
      this.buildNodes();
      this.buildHeader(save.profile.nickname);
      this.buildFooter();
    }

    buildBackground() {
      const g = this.add.graphics();
      const W = T.GAME_WIDTH;
      const H = T.GAME_HEIGHT;

      g.fillGradientStyle(0x0b2233, 0x0b2233, 0x050d15, 0x050d15, 1);
      g.fillRect(0, 0, W, H);

      g.fillStyle(PALETTE.teal, 0.04);
      g.fillCircle(320, 160, 380);
      g.fillStyle(PALETTE.orchid, 0.04);
      g.fillCircle(1320, 760, 420);

      for (let i = 0; i < 60; i += 1) {
        g.fillStyle(0xffffff, E.FloatBetween(0.06, 0.3));
        g.fillCircle(E.Between(10, W - 10), E.Between(10, H - 10), E.FloatBetween(0.6, 1.6));
      }
    }

    buildPanelArt() {
      const g = this.add.graphics().setDepth(1);
      drawPanel(g, PANEL.x, PANEL.y, PANEL.w, PANEL.h, { radius: 32, glowAlpha: 0.07 });

      g.fillStyle(0x0a2230, 0.9);
      g.fillRoundedRect(PANEL.x + 12, PANEL.y + 12, PANEL.w - 24, PANEL.h - 24, 26);
      g.fillStyle(0x0d2c3c, 0.5);
      g.fillEllipse(400, 700, 620, 300);
      g.fillEllipse(1250, 700, 520, 260);
      g.fillEllipse(760, 250, 700, 240);

      const points = LAND.map(([x, y]) => new E.Vector2(x, y));
      g.fillStyle(0x14323a, 1);
      g.fillPoints(points, true);
      g.lineStyle(3, 0x2f6a72, 0.4);
      g.strokePoints(points, true);

      const centerX = 800;
      const centerY = 470;
      [0.93, 0.85].forEach((scale) => {
        const inner = LAND.map(
          ([x, y]) => new E.Vector2(centerX + (x - centerX) * scale, centerY + (y - centerY) * scale),
        );
        g.lineStyle(1.5, PALETTE.teal, 0.06);
        g.strokePoints(inner, true);
      });

      const rivers = [
        [
          new E.Vector2(930, 210),
          new E.Vector2(860, 340),
          new E.Vector2(930, 470),
          new E.Vector2(860, 620),
          new E.Vector2(900, 770),
        ],
        [
          new E.Vector2(560, 230),
          new E.Vector2(600, 360),
          new E.Vector2(540, 500),
          new E.Vector2(590, 640),
          new E.Vector2(540, 790),
        ],
      ];
      for (const river of rivers) {
        const curve = new E.Spline(river);
        g.lineStyle(5, 0x1d5a6a, 0.45);
        g.strokePoints(curve.getPoints(60));
      }

      const polygon = new E.Polygon(points);
      const rnd = seededRandom('florauna-mapa');
      for (let i = 0; i < 90; i += 1) {
        const x = 160 + rnd() * 1280;
        const y = 180 + rnd() * 620;
        if (!E.Polygon.Contains(polygon, x, y)) continue;
        const size = 5 + rnd() * 6;
        g.fillStyle(0x2f6a5a, 0.1 + rnd() * 0.14);
        g.fillTriangle(x - size, y + size, x + size, y + size, x, y - size);
      }

      for (let i = 0; i < 9; i += 1) {
        const x = 900 + rnd() * 500;
        const y = 220 + rnd() * 480;
        if (!E.Polygon.Contains(polygon, x, y)) continue;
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
        .text(cx, cy - 50, 'N', Object.assign(T.textStyle(12, PALETTE.mist), { fontStyle: 'bold' }))
        .setOrigin(0.5)
        .setAlpha(0.6);

      this.buildLegend();
    }

    buildLegend() {
      const x = 1310;
      const y = 150;
      const g = this.add.graphics().setDepth(2);

      this.add
        .text(x, y, 'LEGENDA', Object.assign(T.textStyle(11, PALETTE.mist), { fontStyle: 'bold' }))
        .setAlpha(0.7)
        .setDepth(3);

      const entries = [
        { label: 'Disponível', color: PALETTE.teal },
        { label: 'Evento especial', color: PALETTE.orchid },
      ];
      entries.forEach((entry, index) => {
        const ey = y + 28 + index * 26;
        g.fillStyle(entry.color, 0.9);
        g.fillCircle(x + 6, ey, 5);
        g.lineStyle(1, entry.color, 0.4);
        g.strokeCircle(x + 6, ey, 8);
        this.add.text(x + 20, ey - 8, entry.label, T.textStyle(12, PALETTE.mist)).setDepth(3);
      });

      const ly = y + 28 + entries.length * 26;
      drawPadlock(g, x + 6, ly - 2, 0.55);
      this.add.text(x + 20, ly - 8, 'Bloqueada', T.textStyle(12, PALETTE.mist)).setDepth(3);
    }

    buildPath() {
      const g = this.add.graphics().setDepth(5);

      const drawSegment = (fromId, toId, curveSign) => {
        const from = getRegion(fromId);
        const to = getRegion(toId);
        if (!from || !to) return;

        const a = new E.Vector2(from.map.x, from.map.y);
        const b = new E.Vector2(to.map.x, to.map.y);
        const mid = a.clone().add(b).scale(0.5);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const nx = (-dy / len) * 34 * curveSign;
        const ny = (dx / len) * 34 * curveSign;
        const control = new E.Vector2(mid.x + nx, mid.y + ny);
        const curve = new E.QuadraticBezier(a, control, b);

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

    buildNodes() {
      REGIONS.forEach((region) => this.createNode(region));
    }

    createNode(region) {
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
        .text(
          0,
          82,
          region.short,
          Object.assign(T.textStyle(16, unlocked ? PALETTE.ivory : PALETTE.mist), {
            fontStyle: 'bold',
          }),
        )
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
            .text(
              0,
              106,
              'evento especial',
              Object.assign(T.textStyle(10, PALETTE.orchidSoft), { fontStyle: 'bold' }),
            )
            .setOrigin(0.5)
            .setAlpha(0.9),
        );
      }

      if (unlocked) {
        const badgeText = this.add
          .text(0, -86, 'DISPONÍVEL', Object.assign(T.textStyle(10, PALETTE.tealDeep), { fontStyle: 'bold' }))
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
      container.setInteractive(new E.Circle(0, 0, 66), E.Circle.Contains);
      container.setCursor('pointer');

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

    buildHeader(nickname) {
      const chip = this.add.graphics().setDepth(40);
      drawPanel(chip, 48, 24, 384, 74, { radius: 22, glowAlpha: 0.08 });

      buildAvatar(this, 96, 62, getSave().profile.look, 0.15).setDepth(41);

      this.add
        .text(136, 44, nickname, Object.assign(T.textStyle(21, PALETTE.ivory), { fontStyle: 'bold' }))
        .setDepth(41);
      this.add.text(136, 70, 'Explorador do reino', T.textStyle(13, PALETTE.mist)).setDepth(41).setAlpha(0.8);

      this.add
        .text(T.GAME_WIDTH / 2, 40, 'Mapa do Reino', T.titleStyle(33, PALETTE.ivory))
        .setOrigin(0.5)
        .setDepth(41);
      this.add
        .text(T.GAME_WIDTH / 2, 76, 'Toque em uma região para explorar', T.textStyle(14, PALETTE.mist))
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

    buildFooter() {
      this.add
        .text(
          T.GAME_WIDTH / 2,
          872,
          'As regiões são liberadas conforme a história avança.',
          T.textStyle(13, PALETTE.mist),
        )
        .setOrigin(0.5)
        .setDepth(40)
        .setAlpha(0.6);
    }

    openRegion(region) {
      this.cameras.main.fadeOut(220, 6, 16, 26);
      const isBridge = region.id === 'ponte-agachurisso';
      this.time.delayedCall(230, () => {
        if (isBridge) this.scene.start(T.SCENES.bridge);
        else this.scene.start(T.SCENES.region, { regionId: region.id });
      });
    }

    openLocked(region) {
      openModal(this, 660, 500, (body, close) => {
        const emblem = this.add.container(0, -142).setScale(1.25);
        const g = this.add.graphics();
        drawRegionIcon(g, region.id);
        emblem.add(g);
        body.add(emblem);

        body.add(this.add.text(0, -42, region.name, T.titleStyle(28, PALETTE.ivory)).setOrigin(0.5));
        body.add(createPill(this, 0, 4, 'Ainda bloqueada', { color: PALETTE.gold, fontSize: 12 }));

        body.add(
          this.add
            .text(
              0,
              40,
              region.summary,
              Object.assign(T.textStyle(16, PALETTE.mist), {
                wordWrap: { width: 500, useAdvancedWrap: true },
                align: 'center',
                lineSpacing: 5,
              }),
            )
            .setOrigin(0.5, 0),
        );

        body.add(
          this.add
            .text(
              0,
              148,
              'As regiões são liberadas conforme a história avança.',
              T.textStyle(13, PALETTE.tealSoft),
            )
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

    openMenu(nickname) {
      openModal(this, 640, 580, (body, close) => {
        body.add(this.add.text(0, -238, 'Menu', T.titleStyle(34, PALETTE.ivory)).setOrigin(0.5));
        body.add(this.add.text(0, -196, nickname, T.textStyle(15, PALETTE.mist)).setOrigin(0.5));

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
              this.time.delayedCall(200, () => this.scene.start(T.SCENES.character));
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
            .text(0, 196, 'O progresso é salvo neste dispositivo.', T.textStyle(12, PALETTE.mist))
            .setOrigin(0.5)
            .setAlpha(0.65),
        );
      });
    }

    openResetConfirm() {
      openModal(this, 580, 380, (body, close) => {
        body.add(this.add.text(0, -120, 'Apagar progresso?', T.titleStyle(28, PALETTE.ivory)).setOrigin(0.5));
        body.add(
          this.add
            .text(
              0,
              -52,
              'Isso remove o personagem e o progresso salvo neste dispositivo. Não é possível desfazer.',
              Object.assign(T.textStyle(16, PALETTE.mist), {
                wordWrap: { width: 460, useAdvancedWrap: true },
                align: 'center',
                lineSpacing: 5,
              }),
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
              this.time.delayedCall(280, () => this.scene.start(T.SCENES.menu));
            },
          }),
        );
      });
    }
  }

  P2M.scenes = P2M.scenes || {};
  P2M.scenes.map = MapScene;
})(window);
