/* Mapa do reino: caminho entre as regiões e nós clicáveis. */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const E = P2M.engine;
  const T = P2M.theme;
  const PALETTE = T.PALETTE;
  const { GameButton, createPill, drawPanel, openModal, openAdminModal, openHelpModal, showToast } = P2M.ui;
  const { buildAvatar, buildKennedyto, drawPadlock, drawRegionIcon } = P2M.art;
  const { getSave, getFlag, isRegionUnlocked, resetProgress, setFlag } = P2M.state;
  const { MAP_LINKS, REGIONS, getRegion } = P2M.regions;

  const PANEL = { x: 60, y: 112, w: 1480, h: 730 };
  const FOGGED_IDS = ['lago', 'rio-lotus', 'picos-congelados', 'vulcao'];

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
      P2M.audio.startMusic('map');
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
      this.buildFog();
      this.buildHeader(save.profile.nickname);
      this.buildFooter();
      this.maybeShowAdminIntro();
    }

    /** Primeira visita: o Administrador recebe e depois Kennedyto conduz o tutorial. */
    maybeShowAdminIntro() {
      const needsTutorial = !getFlag('tutorialDone');

      if (!getFlag('adminIntro')) {
        setFlag('adminIntro', true);
        this.time.delayedCall(420, () => {
          openAdminModal(this, {
            title: 'Bem-vindo ao reino',
            message:
              'Eu sou o Administrador deste mundo. Use Personalizar para criar seu explorador, toque nas regiões para explorar e não estranhe a névoa: ela esconde lugares que ainda não estão prontos. Kennedyto cuida das instruções daqui pra frente.',
            buttonLabel: 'Vamos lá',
            onClose: () => {
              if (needsTutorial) this.startTutorial();
            },
          });
        });
        return;
      }

      if (needsTutorial) this.time.delayedCall(420, () => this.startTutorial());
    }

    /** Tutorial curto do Kennedyto: menu, personagem, regiões, missão e mecânicas. */
    startTutorial() {
      if (getFlag('tutorialDone')) return;

      const steps = [
        {
          title: 'Kennedyto, seu guia',
          text: 'Olá! Eu sou Kennedyto, o guia holográfico do reino. Vou te acompanhar do primeiro passo até a Brasa Oculta. São só alguns pontos rápidos.',
        },
        {
          title: 'O menu',
          text: 'No canto superior direito fica o Menu. Abrir o menu nunca apaga seu progresso. Para apagar, existe uma opção separada, com confirmação do que será perdido.',
        },
        {
          title: 'Seu personagem',
          text: 'O botão Personalizar fica sempre no topo do mapa. Toque nele para mudar a aparência do seu explorador quando quiser — as escolhas ficam salvas neste dispositivo.',
        },
        {
          title: 'As regiões',
          text: 'Toque em uma região para explorar. As que ainda não abriram mostram um cadeado e uma mensagem do Administrador explicando o que falta para liberar.',
        },
        {
          title: 'Sua primeira missão',
          text: 'Comece pela Cidade Tecnológica e siga para a Ponte Agachuriçal. Do outro lado ficam as Casas Antigas — e a Grécia Antiga precisa de ajuda.',
        },
        {
          title: 'As Floraunas',
          text: 'Na batalha, colete Sóis, transforme 5 Sóis em eletricidade e use cápsulas para plantar Floraunas. Elas defendem o reino enquanto você avança.',
        },
        {
          title: 'Tudo pronto',
          text: 'Agora a evolução das Floraunas está liberada. Conte comigo: se precisar rever algo, o Menu tem a opção "Como funciona".',
        },
      ];

      let index = 0;
      openModal(this, 800, 620, (body, close) => {
        body.add(buildKennedyto(this, 0, -208, 0.42, false));

        const title = this.add.text(0, -64, '', T.titleStyle(27, PALETTE.tealSoft)).setOrigin(0.5);
        const text = this.add
          .text(0, -22, '', {
            ...T.textStyle(17, PALETTE.ivory),
            wordWrap: { width: 620, useAdvancedWrap: true },
            align: 'center',
            lineSpacing: 6,
          })
          .setOrigin(0.5, 0);
        const counter = this.add.text(0, 176, '', T.textStyle(12, PALETTE.mist)).setOrigin(0.5).setAlpha(0.7);

        const finish = () => {
          setFlag('tutorialDone', true);
          P2M.audio.play('confirm');
          close();
          showToast(this, 'Tutorial concluído. A evolução das Floraunas está liberada!', PALETTE.teal);
        };

        const nextButton = new GameButton(this, 96, 218, {
          width: 220,
          height: 54,
          label: 'Próximo',
          fontSize: 19,
          onClick: () => {
            index += 1;
            if (index >= steps.length) {
              finish();
              return;
            }
            render();
          },
        });

        const skipButton = new GameButton(this, -132, 218, {
          width: 150,
          height: 54,
          label: 'Pular',
          variant: 'ghost',
          fontSize: 17,
          onClick: finish,
        });

        body.add([title, text, counter, skipButton, nextButton]);

        const render = () => {
          const step = steps[index];
          title.setText(step.title);
          text.setText(step.text);
          counter.setText(index + 1 + ' / ' + steps.length);
          nextButton.setLabel(index === steps.length - 1 ? 'Concluir' : 'Próximo');
        };

        render();
      });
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
      const g = this.add.graphics().setDepth(30);

      this.add
        .text(x, y, 'LEGENDA', Object.assign(T.textStyle(11, PALETTE.mist), { fontStyle: 'bold' }))
        .setAlpha(0.7)
        .setDepth(31);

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
        this.add.text(x + 20, ey - 8, entry.label, T.textStyle(12, PALETTE.mist)).setDepth(31);
      });

      const ly = y + 28 + entries.length * 26;
      drawPadlock(g, x + 6, ly - 2, 0.55);
      this.add.text(x + 20, ly - 8, 'Bloqueada', T.textStyle(12, PALETTE.mist)).setDepth(31);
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

      MAP_LINKS.forEach(([fromId, toId], index) => {
        drawSegment(fromId, toId, index % 2 === 0 ? 1 : -1);
      });
    }

    buildNodes() {
      REGIONS.forEach((region) => this.createNode(region));
    }

    /**
     * Névoa do reino: cobre o mapa a partir do Lago. É composta por várias
     * camadas suaves (não um retângulo cinza), deixando pontas e silhuetas.
     */
    buildFog() {
      const rnd = seededRandom('nevoa-do-reino');
      const FOGGED = FOGGED_IDS;

      /** Elipse com borda suave: três camadas concêntricas. */
      const soft = (g, x, y, w, h, color, alpha) => {
        g.fillStyle(color, alpha * 0.4);
        g.fillEllipse(x, y, w * 1.16, h * 1.18);
        g.fillStyle(color, alpha * 0.75);
        g.fillEllipse(x, y, w, h);
        g.fillStyle(color, alpha);
        g.fillEllipse(x, y, w * 0.82, h * 0.8);
      };

      // 1. Tinta de base sobre o terreno enevoado (atrás dos nós).
      const base = this.add.graphics().setDepth(6);
      soft(base, 1030, 330, 480, 300, 0x0a2230, 0.5);
      soft(base, 1220, 470, 440, 330, 0x0a2230, 0.46);
      soft(base, 1300, 660, 320, 260, 0x0a2230, 0.4);

      // 2. Silhuetas escuras de Lago e Rio de Lótus (forma visível, detalhe oculto).
      ['lago', 'rio-lotus'].forEach((id) => {
        const region = getRegion(id);
        if (!region) return;
        const s = this.add.graphics().setDepth(21);
        s.fillStyle(0x04121b, 0.8);
        s.fillCircle(region.map.x, region.map.y, 50);
        s.fillStyle(0x04121b, 0.58);
        s.fillRoundedRect(region.map.x - 64, region.map.y + 66, 128, 30, 15);
      });

      // 3. Frente de névoa em camadas. As posições evitam as pontas dos Picos
      //    e a parte superior do Vulcão, para que continuem visíveis.
      const front = this.add.graphics().setDepth(22);
      const puffs = [
        [930, 210, 220, 130, 0x16323f, 0.5],
        [1040, 200, 260, 130, 0x102a36, 0.52],
        [1180, 195, 260, 140, 0x16323f, 0.55],
        [1300, 230, 240, 150, 0x102a36, 0.5],
        [890, 330, 220, 190, 0x102a36, 0.7],
        [1180, 280, 240, 200, 0x16323f, 0.7],
        [1270, 400, 220, 220, 0x102a36, 0.52],
        [1050, 430, 220, 190, 0x16323f, 0.7],
        [1120, 480, 260, 200, 0x102a36, 0.5],
        [990, 540, 220, 170, 0x16323f, 0.44],
        [1310, 660, 280, 240, 0x0d2330, 0.72],
      ];
      puffs.forEach(([x, y, w, h, c, a]) => soft(front, x, y, w, h, c, a));

      // 4. Fiapos claros e bordas iluminadas: dão textura à névoa.
      const wisps = this.add.graphics().setDepth(23);
      for (let i = 0; i < 30; i += 1) {
        const x = 820 + rnd() * 570;
        const y = 170 + rnd() * 500;
        soft(wisps, x, y, 60 + rnd() * 120, 14 + rnd() * 22, 0x8fb2c0, 0.05 + rnd() * 0.05);
      }
      soft(wisps, 950, 236, 210, 40, 0xc3dbe2, 0.12);
      soft(wisps, 1180, 306, 240, 44, 0xc3dbe2, 0.1);
      soft(wisps, 1060, 372, 150, 26, 0xb6d2da, 0.08);

      // 5. Halo leve sobre o Pântano, que fica na fronteira da névoa.
      const swamp = this.add.graphics().setDepth(21);
      soft(swamp, 676, 404, 140, 110, 0x123a34, 0.24);

      // 6. Cadeados e nomes continuam legíveis acima da névoa.
      FOGGED.forEach((id) => {
        const region = getRegion(id);
        if (!region) return;
        const badge = this.add.graphics().setDepth(24);
        badge.fillStyle(0x081820, 0.9);
        badge.fillCircle(region.map.x + 44, region.map.y - 44, 19);
        badge.lineStyle(2, PALETTE.gold, 0.7);
        badge.strokeCircle(region.map.x + 44, region.map.y - 44, 19);
        drawPadlock(badge, region.map.x + 44, region.map.y - 42, 0.9);

        this.add
          .text(region.map.x, region.map.y + 82, region.short, Object.assign(T.textStyle(14, 0xdcebee), {
            fontStyle: 'bold',
          }))
          .setOrigin(0.5)
          .setDepth(24)
          .setAlpha(0.55);
      });

      // 7. Deriva lenta: a névoa respira sem chamar atenção.
      this.tweens.add({
        targets: front,
        alpha: { from: 0.86, to: 1 },
        duration: 5200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      this.tweens.add({
        targets: wisps,
        x: { from: -10, to: 10 },
        duration: 6800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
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
      plate.fillStyle(region.accent, unlocked ? 0.1 : 0.07);
      plate.fillCircle(0, 0, 50);
      container.add(plate);

      const icon = this.add.graphics();
      drawRegionIcon(icon, region.id);
      container.add(icon);

      if (!unlocked) {
        const lockBadge = this.add.graphics();
        lockBadge.fillStyle(0x081820, 0.92);
        lockBadge.fillCircle(44, -44, 20);
        lockBadge.lineStyle(2, PALETTE.gold, 0.75);
        lockBadge.strokeCircle(44, -44, 20);
        drawPadlock(lockBadge, 44, -42, 0.95);
        container.add(lockBadge);
      }

      const labelText = this.add
        .text(
          0,
          82,
          region.short,
          Object.assign(T.textStyle(16, unlocked ? PALETTE.ivory : 0xd8e6ea), {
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

      if (FOGGED_IDS.indexOf(region.id) >= 0) {
        // As regiões enevoadas recebem o nome acima da névoa em buildFog().
        labelText.setVisible(false);
        labelBg.setVisible(false);
      } else {
        // Nome sempre legível, acima da névoa e do terreno.
        container.remove(labelBg);
        container.remove(labelText);
        this.add.existing(labelBg);
        this.add.existing(labelText);
        labelBg.setPosition(region.map.x, region.map.y).setDepth(24);
        labelText.setPosition(region.map.x, region.map.y + 82).setDepth(24);
      }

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
      this.add
        .text(136, 70, 'Explorador do reino · toque para conversar', T.textStyle(12, PALETTE.mist))
        .setDepth(41)
        .setAlpha(0.8);

      const avatarHit = this.add.rectangle(240, 61, 384, 74, 0x000000, 0).setDepth(42);
      avatarHit.setInteractive(new E.Rectangle(-192, -37, 384, 74), E.Rectangle.Contains);
      avatarHit.setCursor('pointer');
      avatarHit.on('pointerup', () => this.openCharacterDialog());

      this.add
        .text(T.GAME_WIDTH / 2, 40, 'Mapa do Reino', T.titleStyle(33, PALETTE.ivory))
        .setOrigin(0.5)
        .setDepth(41);
      this.add
        .text(T.GAME_WIDTH / 2, 76, 'Toque em uma região para explorar', T.textStyle(14, PALETTE.mist))
        .setOrigin(0.5)
        .setDepth(41);

      new GameButton(this, 1310, 56, {
        width: 200,
        height: 50,
        label: 'Personalizar',
        variant: 'ghost',
        fontSize: 18,
        onClick: () => {
          this.cameras.main.fadeOut(200, 6, 16, 26);
          this.time.delayedCall(210, () => this.scene.start(T.SCENES.character));
        },
      }).setDepth(42);

      new GameButton(this, 1508, 56, {
        width: 150,
        height: 50,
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
      const isBridge = region.id === 'ponte-agachurical';
      this.time.delayedCall(230, () => {
        if (isBridge) this.scene.start(T.SCENES.bridge);
        else this.scene.start(T.SCENES.region, { regionId: region.id });
      });
    }

    openLocked(region) {
      P2M.audio.play('error');
      openAdminModal(this, {
        title: region.name,
        message:
          region.lockedLine ||
          'Ei, essa região ainda está bloqueada! Continue sua jornada e descubra o que está esperando por você nas próximas áreas.',
        buttonLabel: 'Continuar jornada',
      });
    }

    /** Diálogo do personagem no mapa: três escolhas de fala. */
    openCharacterDialog() {
      const save = getSave();
      if (!save.profile) return;
      const profile = save.profile;

      const replies = {
        feeling:
          'Sinceramente? Às vezes eu acho que não sou bom o bastante para isso. Mas alguma coisa me diz que eu preciso tentar.',
        mission:
          'Siga até a Ponte Agachuriçal. Do outro lado ficam as Casas Antigas — e a Grécia Antiga precisa de ajuda.',
        hello: 'Oi! Cuidado com os Carniceiros de Magma. E obrigado por passar aqui para conversar.',
      };

      openModal(this, 720, 580, (body, close) => {
        body.add(buildAvatar(this, 0, -150, profile.look, 0.42));

        body.add(this.add.text(0, -38, profile.nickname, T.titleStyle(26, PALETTE.ivory)).setOrigin(0.5));
        body.add(
          this.add
            .text(0, -4, 'Explorador do reino', T.textStyle(13, PALETTE.mist))
            .setOrigin(0.5)
            .setAlpha(0.8),
        );

        const speech = this.add
          .text(0, 24, 'O que você quer dizer?', {
            ...T.textStyle(16, PALETTE.ivory),
            wordWrap: { width: 560, useAdvancedWrap: true },
            align: 'center',
            lineSpacing: 5,
          })
          .setOrigin(0.5, 0);
        body.add(speech);

        const options = [
          { label: 'Como você está se sentindo?', reply: replies.feeling },
          { label: 'O que devo fazer agora?', reply: replies.mission },
          { label: 'Só passei para dizer oi.', reply: replies.hello },
        ];

        options.forEach((option, index) => {
          body.add(
            new GameButton(this, 0, 140 + index * 56, {
              width: 520,
              height: 46,
              label: option.label,
              variant: 'ghost',
              fontSize: 17,
              onClick: () => speech.setText(option.reply),
            }),
          );
        });
      });
    }

    openMenu(nickname) {
      openModal(this, 640, 560, (body, close) => {
        body.add(this.add.text(0, -228, 'Menu', T.titleStyle(34, PALETTE.ivory)).setOrigin(0.5));
        body.add(this.add.text(0, -192, nickname, T.textStyle(15, PALETTE.mist)).setOrigin(0.5));

        body.add(
          new GameButton(this, 0, -140, {
            width: 460,
            height: 56,
            label: 'Continuar jornada',
            fontSize: 20,
            onClick: close,
          }),
        );

        body.add(
          new GameButton(this, 0, -78, {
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
          new GameButton(this, 0, -16, {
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
          new GameButton(this, 0, 46, {
            width: 460,
            height: 56,
            label: 'Voltar ao início',
            variant: 'ghost',
            fontSize: 20,
            onClick: () => {
              close();
              this.cameras.main.fadeOut(220, 6, 16, 26);
              this.time.delayedCall(230, () => this.scene.start(T.SCENES.menu));
            },
          }),
        );

        const divider = this.add.graphics();
        divider.lineStyle(1.5, PALETTE.line, 0.5);
        divider.lineBetween(-210, 92, 210, 92);
        body.add(divider);

        body.add(
          this.add
            .text(0, 104, 'OPÇÕES DA CONTA', Object.assign(T.textStyle(11, PALETTE.mist), { fontStyle: 'bold' }))
            .setOrigin(0.5)
            .setAlpha(0.6),
        );

        body.add(
          new GameButton(this, 0, 138, {
            width: 300,
            height: 40,
            label: 'Apagar progresso…',
            variant: 'ghost',
            fontSize: 15,
            onClick: () => {
              close();
              this.time.delayedCall(200, () => this.openResetConfirm());
            },
          }),
        );

        body.add(
          this.add
            .text(0, 176, 'O progresso é salvo neste dispositivo.', T.textStyle(12, PALETTE.mist))
            .setOrigin(0.5)
            .setAlpha(0.55),
        );
      });
    }

    openResetConfirm() {
      openModal(this, 620, 460, (body, close) => {
        body.add(this.add.text(0, -170, 'Apagar todo o progresso?', T.titleStyle(28, PALETTE.ivory)).setOrigin(0.5));
        body.add(
          this.add
            .text(
              0,
              -112,
              'Isso apaga o personagem e a aparência escolhida, as fases concluídas e as regiões desbloqueadas. O progresso fica salvo apenas neste dispositivo e não pode ser recuperado.',
              Object.assign(T.textStyle(16, PALETTE.mist), {
                wordWrap: { width: 500, useAdvancedWrap: true },
                align: 'center',
                lineSpacing: 5,
              }),
            )
            .setOrigin(0.5, 0),
        );

        body.add(
          new GameButton(this, -120, 110, {
            width: 220,
            height: 52,
            label: 'Cancelar',
            variant: 'ghost',
            fontSize: 18,
            onClick: close,
          }),
        );
        body.add(
          new GameButton(this, 120, 110, {
            width: 220,
            height: 52,
            label: 'Sim, apagar tudo',
            variant: 'danger',
            fontSize: 17,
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
