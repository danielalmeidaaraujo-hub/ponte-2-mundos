/* Tela inicial com o título, os botões e o guia Kennedyto. */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const E = P2M.engine;
  const T = P2M.theme;
  const PALETTE = T.PALETTE;
  const { GameButton, drawPanel, openHelpModal, openModal } = P2M.ui;
  const { buildKennedyto } = P2M.art;
  const { getSave, getFlag, setFlag } = P2M.state;

  /** Árvore ilustrada: tronco com raízes, copa em camadas e brilho nas folhas. */
  function drawMenuTree(g, x, y, scale, dark, light) {
    const s = scale;
    g.fillStyle(0x000000, 0.2);
    g.fillEllipse(x, y + 6 * s, 150 * s, 30 * s);

    g.fillStyle(0x4a3524, 1);
    g.fillRoundedRect(x - 12 * s, y - 120 * s, 24 * s, 126 * s, 10 * s);
    g.fillStyle(0x63472f, 1);
    g.fillRoundedRect(x - 8 * s, y - 118 * s, 12 * s, 122 * s, 6 * s);
    g.fillStyle(0x4a3524, 1);
    g.fillTriangle(x - 12 * s, y - 6 * s, x - 44 * s, y + 8 * s, x - 8 * s, y + 6 * s);
    g.fillTriangle(x + 12 * s, y - 6 * s, x + 44 * s, y + 8 * s, x + 8 * s, y + 6 * s);

    g.fillStyle(dark, 1);
    g.fillEllipse(x - 42 * s, y - 148 * s, 108 * s, 92 * s);
    g.fillEllipse(x + 44 * s, y - 156 * s, 100 * s, 86 * s);
    g.fillEllipse(x, y - 200 * s, 124 * s, 104 * s);
    g.fillStyle(light, 1);
    g.fillEllipse(x - 16 * s, y - 196 * s, 92 * s, 74 * s);
    g.fillEllipse(x + 40 * s, y - 160 * s, 62 * s, 50 * s);
    g.fillStyle(0x5cbb8d, 0.7);
    g.fillEllipse(x - 34 * s, y - 214 * s, 40 * s, 26 * s);
    g.fillEllipse(x + 18 * s, y - 168 * s, 30 * s, 20 * s);
  }


  class MenuScene extends E.Scene {
    constructor() {
      super(T.SCENES.menu);
    }

    create() {
      P2M.audio.startMusic('menu');
      const save = getSave();
      this.cameras.main.fadeIn(420, 6, 16, 26);

      this.buildBackground();
      this.buildTitleBlock(save.profile !== null);
      this.buildGuide(save.profile ? save.profile.nickname : null);
      this.buildSoundToggle();
    }

    buildSoundToggle() {
      const label = () => (P2M.audio.isMuted() ? 'Som: desligado' : 'Som: ligado');
      const button = new GameButton(this, 1450, 56, {
        width: 190,
        height: 44,
        label: label(),
        variant: 'ghost',
        fontSize: 15,
        onClick: () => {
          P2M.audio.toggleMute();
          button.setLabel(label());
        },
      });
      button.setDepth(6);
    }

    buildBackground() {
      const g = this.add.graphics();
      const W = T.GAME_WIDTH;
      const H = T.GAME_HEIGHT;

      g.fillGradientStyle(0x0f2c3d, 0x0f2c3d, 0x06101a, 0x06101a, 1);
      g.fillRect(0, 0, W, H);

      g.fillStyle(PALETTE.teal, 0.05);
      g.fillEllipse(1250, 430, 1000, 340);
      g.fillStyle(PALETTE.orchid, 0.045);
      g.fillEllipse(430, 300, 760, 280);

      g.fillStyle(PALETTE.gold, 0.06);
      g.fillCircle(1200, 320, 220);
      g.fillStyle(PALETTE.gold, 0.1);
      g.fillCircle(1200, 320, 140);
      g.fillStyle(PALETTE.goldSoft, 0.85);
      g.fillCircle(1200, 320, 58);
      g.fillStyle(0xffffff, 0.35);
      g.fillCircle(1182, 302, 18);

      for (let i = 0; i < 90; i += 1) {
        const x = E.Between(20, W - 20);
        const y = E.Between(20, 560);
        g.fillStyle(0xffffff, E.FloatBetween(0.18, 0.75));
        g.fillCircle(x, y, E.FloatBetween(0.7, 2));
      }

      g.fillStyle(0x0a1d28, 1);
      g.fillPoints(
        [
          new E.Vector2(0, 720),
          new E.Vector2(180, 600),
          new E.Vector2(420, 690),
          new E.Vector2(700, 580),
          new E.Vector2(980, 690),
          new E.Vector2(1260, 590),
          new E.Vector2(1600, 700),
          new E.Vector2(1600, 900),
          new E.Vector2(0, 900),
        ],
        true,
      );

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
      city.fillRect(0, 778, W, 122);

      this.add.particles(0, 0, 'mote', {
        x: { min: 0, max: W },
        y: { min: 260, max: H },
        lifespan: 9000,
        speedY: { min: -22, max: -6 },
        speedX: { min: -8, max: 8 },
        scale: { start: 0.4, end: 0 },
        alpha: { start: 0.45, end: 0 },
        frequency: 240,
        tint: 0x8df6e2,
      });

      this.buildScenery();
    }

    /** Vegetação e colinas em primeiro plano, para o menu não parecer vazio. */
    buildScenery() {
      const g = this.add.graphics().setDepth(0);

      // colinas em camadas
      g.fillStyle(0x0b2530, 0.9);
      g.fillPoints(
        [
          new E.Vector2(0, 760),
          new E.Vector2(210, 690),
          new E.Vector2(430, 742),
          new E.Vector2(640, 668),
          new E.Vector2(860, 736),
          new E.Vector2(1080, 680),
          new E.Vector2(1320, 748),
          new E.Vector2(1600, 700),
          new E.Vector2(1600, 900),
          new E.Vector2(0, 900),
        ],
        true,
      );
      g.fillStyle(0x0f2f38, 0.85);
      g.fillEllipse(180, 830, 720, 220);
      g.fillEllipse(900, 872, 980, 200);
      g.fillEllipse(1480, 820, 640, 220);

      // árvores ilustradas nas laterais
      drawMenuTree(g, 96, 742, 1.25, 0x2f7a5f, 0x46a37c);
      drawMenuTree(g, 214, 790, 0.9, 0x276b55, 0x3f9673);
      drawMenuTree(g, 1516, 760, 1.15, 0x2f7a5f, 0x46a37c);
      drawMenuTree(g, 1408, 806, 0.82, 0x276b55, 0x3f9673);

      // arbustos
      for (const bush of [
        [330, 828, 1],
        [1210, 842, 0.85],
        [760, 862, 0.7],
      ]) {
        g.fillStyle(0x1f5c4c, 0.95);
        g.fillEllipse(bush[0], bush[1], 96 * bush[2], 46 * bush[2]);
        g.fillStyle(0x2c7a63, 0.9);
        g.fillEllipse(bush[0] - 18 * bush[2], bush[1] - 8 * bush[2], 58 * bush[2], 34 * bush[2]);
        g.fillStyle(0x3f9673, 0.7);
        g.fillEllipse(bush[0] + 16 * bush[2], bush[1] - 12 * bush[2], 40 * bush[2], 24 * bush[2]);
      }

      // nuvens baixas
      const clouds = [
        [420, 168, 1],
        [980, 120, 0.75],
        [760, 250, 0.55],
      ];
      for (const cloud of clouds) {
        g.fillStyle(0xbfe9ef, 0.07 * cloud[2] + 0.03);
        g.fillEllipse(cloud[0], cloud[1], 300 * cloud[2], 66 * cloud[2]);
        g.fillEllipse(cloud[0] - 90 * cloud[2], cloud[1] + 10 * cloud[2], 180 * cloud[2], 48 * cloud[2]);
        g.fillEllipse(cloud[0] + 110 * cloud[2], cloud[1] + 6 * cloud[2], 200 * cloud[2], 52 * cloud[2]);
      }
    }

    buildTitleBlock(hasProfile) {
      this.add.text(140, 196, 'UMA AVENTURA NO REINO', {
        ...T.textStyle(14, PALETTE.tealSoft),
        fontStyle: 'bold',
      });

      const title = this.add.text(140, 220, T.GAME_TITLE, T.titleStyle(72, PALETTE.ivory));
      title.setShadow(0, 8, '#030a10', 22);
      title.setStroke(T.toHex(PALETTE.tealDeep), 1.5);

      const ember = this.add.graphics();
      ember.fillStyle(PALETTE.gold, 0.18);
      ember.fillCircle(158, 330, 16);
      ember.fillStyle(PALETTE.gold, 0.35);
      ember.fillCircle(158, 330, 10);
      ember.fillStyle(PALETTE.goldSoft, 1);
      ember.fillCircle(158, 330, 5);

      this.add.text(184, 312, T.GAME_SUBTITLE, T.titleStyle(42, PALETTE.goldSoft));
      this.add.text(146, 374, 'Defenda o reino com suas Floraunas.', T.textStyle(22, PALETTE.mist));

      const divider = this.add.graphics();
      divider.lineStyle(2, PALETTE.teal, 0.4);
      divider.lineBetween(140, 424, 440, 424);
      divider.fillStyle(PALETTE.teal, 1);
      divider.fillCircle(452, 424, 3);

      new GameButton(this, 330, 500, {
        width: 380,
        height: 70,
        label: hasProfile ? 'Continuar jornada' : 'Iniciar jornada',
        fontSize: 27,
        onClick: () => this.startJourney(hasProfile),
      });

      new GameButton(this, 330, 588, {
        width: 380,
        height: 58,
        label: 'Como funciona',
        variant: 'ghost',
        fontSize: 20,
        onClick: () => openHelpModal(this),
      });

      if (hasProfile) {
        new GameButton(this, 330, 666, {
          width: 380,
          height: 52,
          label: 'Editar personagem',
          variant: 'ghost',
          fontSize: 18,
          onClick: () => this.scene.start(T.SCENES.character),
        });
      }

      new GameButton(this, 330, hasProfile ? 740 : 666, {
        width: 380,
        height: 46,
        label: 'A história',
        variant: 'ghost',
        fontSize: 16,
        onClick: () => this.openStoryIntro(null),
      });

      this.add
        .text(140, 862, T.COPYRIGHT, T.textStyle(13, PALETTE.mist))
        .setAlpha(0.5)
        .setDepth(5);
    }

    startJourney(hasProfile) {
      if (!hasProfile && !getFlag('storyIntro')) {
        this.openStoryIntro(() => this.fadeToScene(T.SCENES.character));
        return;
      }
      this.fadeToScene(hasProfile ? T.SCENES.map : T.SCENES.character);
    }

    fadeToScene(sceneKey) {
      this.cameras.main.fadeOut(220, 6, 16, 26);
      this.time.delayedCall(230, () => this.scene.start(sceneKey));
    }

    /**
     * Cena de abertura em três quadros: a cidade indiferente, os cartazes
     * sobre a Grécia Antiga e o encontro com Kennedyto.
     */
    openStoryIntro(onDone) {
      const pages = [
        {
          title: 'A cidade que não olha para cima',
          text:
            'Você mora na Cidade Tecnológica. Tudo funciona — e ninguém parece notar quando algo está errado. Você também duvida de si: por que justamente você?',
        },
        {
          title: 'Cartazes sobre a Grécia Antiga',
          text:
            'Um avião cruza o céu soltando cartazes. Eles mostram templos em chamas e uma brasa escondida. A Grécia Antiga está em perigo — e quase todos seguem indiferentes.',
        },
        {
          title: 'Kennedyto',
          text:
            'Você se aproxima de um cartaz. Um holograma se acende: Kennedyto, com placa, rodinhas e uma figura viva. “Você não precisa estar pronto. Só precisa começar.”',
        },
      ];

      openModal(this, 900, 660, (body, close) => {
        const city = this.add.graphics();
        const poster = this.add.graphics();
        const glow = this.add.graphics();
        body.add([city, poster, glow]);
        this.drawStoryCity(city);
        this.drawStoryPoster(poster);
        this.drawStoryGlow(glow);

        const holo = buildKennedyto(this, 0, -118, 0.82, false);
        body.add(holo);

        const title = this.add
          .text(0, -300, pages[0].title, T.titleStyle(30, PALETTE.goldSoft))
          .setOrigin(0.5);
        const text = this.add
          .text(0, 12, pages[0].text, {
            ...T.textStyle(19, PALETTE.ivory),
            wordWrap: { width: 720, useAdvancedWrap: true },
            align: 'center',
            lineSpacing: 7,
          })
          .setOrigin(0.5, 0);
        const counter = this.add
          .text(0, 292, '1 / 3', T.textStyle(14, PALETTE.mist))
          .setOrigin(0.5)
          .setAlpha(0.7);
        body.add([title, text, counter]);

        let page = 0;

        const back = new GameButton(this, -250, 232, {
          width: 190,
          height: 48,
          label: 'Voltar',
          variant: 'ghost',
          fontSize: 17,
          onClick: () => {
            page = Math.max(0, page - 1);
            render();
          },
        });

        const next = new GameButton(this, 0, 232, {
          width: 220,
          height: 52,
          label: 'Continuar',
          fontSize: 18,
          onClick: () => {
            if (page < pages.length - 1) {
              page += 1;
              render();
              return;
            }
            setFlag('storyIntro', true);
            close();
            if (onDone) this.time.delayedCall(170, onDone);
          },
        });

        const skip = new GameButton(this, 250, 232, {
          width: 190,
          height: 48,
          label: 'Pular história',
          variant: 'ghost',
          fontSize: 16,
          onClick: () => {
            setFlag('storyIntro', true);
            close();
            if (onDone) this.time.delayedCall(170, onDone);
          },
        });

        body.add([back, next, skip]);

        const render = () => {
          const current = pages[page];
          title.setText(current.title);
          text.setText(current.text);
          counter.setText(page + 1 + ' / ' + pages.length);
          city.setVisible(page === 0);
          poster.setVisible(page === 1);
          glow.setVisible(page === 2);
          holo.setVisible(page === 2);
          back.setDisabled(page === 0);
          back.setAlpha(page === 0 ? 0.45 : 1);
          next.labelText.setText(page === pages.length - 1 ? (onDone ? 'Criar personagem' : 'Concluir') : 'Continuar');
          skip.setVisible(page === 0);
        };

        render();
      });
    }

    /** Quadro 1: cidade noturna, avião e cartazes caindo. */
    drawStoryCity(g) {
      g.fillStyle(0x081c2a, 1);
      g.fillRoundedRect(-380, -265, 760, 230, 18);
      g.fillStyle(0x123a4d, 0.65);
      g.fillEllipse(-40, -190, 680, 150);

      g.fillStyle(0xf7e8bd, 0.85);
      g.fillCircle(238, -222, 26);
      g.fillStyle(0x0b2231, 1);
      g.fillCircle(224, -230, 24);

      const stars = [
        [-300, -236],
        [-210, -214],
        [-120, -244],
        [20, -228],
        [110, -248],
        [320, -212],
        [-60, -204],
      ];
      for (const star of stars) {
        g.fillStyle(0xbfe9ef, 0.5);
        g.fillCircle(star[0], star[1], 2);
      }

      const buildings = [
        [-345, 74, 92],
        [-260, 108, 58],
        [-178, 62, 118],
        [-88, 96, 72],
        [18, 136, 54],
        [96, 78, 104],
        [206, 118, 70],
        [300, 58, 96],
      ];
      for (const b of buildings) {
        const x = b[0];
        const h = b[1];
        const w = b[2];
        g.fillStyle(0x0d2a3a, 1);
        g.fillRect(x, -35 - h, w, h);
        g.fillStyle(0x123a4d, 0.8);
        g.fillRect(x, -35 - h, w * 0.22, h);
        for (let wy = -35 - h + 14; wy < -48; wy += 20) {
          for (let wx = x + 10; wx < x + w - 12; wx += 18) {
            const lit = ((wx + wy) | 0) % 3 !== 0;
            g.fillStyle(lit ? 0xffd27a : 0x1a4256, lit ? 0.75 : 0.5);
            g.fillRect(wx, wy, 6, 8);
          }
        }
      }

      // avião
      g.fillStyle(0x16394a, 1);
      g.fillEllipse(64, -204, 76, 16);
      g.fillTriangle(40, -206, 8, -228, 34, -204);
      g.fillTriangle(40, -202, 6, -184, 34, -204);
      g.fillTriangle(96, -208, 118, -228, 104, -206);
      g.fillStyle(0x2b6b7d, 1);
      g.fillEllipse(72, -207, 26, 8);

      const posters = [
        [6, -170, 12, 15],
        [26, -152, 10, 13],
        [52, -176, 9, 12],
        [-18, -148, 11, 14],
        [78, -140, 8, 11],
      ];
      for (const p of posters) {
        g.fillStyle(0x0b2231, 0.35);
        g.fillRect(p[0] + 3, p[1] + 4, p[2], p[3]);
        g.fillStyle(0xf2e6c8, 0.95);
        g.fillRect(p[0], p[1], p[2], p[3]);
        g.fillStyle(0xc9772f, 0.9);
        g.fillRect(p[0] + 2, p[1] + 2, p[2] - 4, 3);
        g.fillStyle(0x2f6f7a, 0.8);
        g.fillRect(p[0] + 2, p[1] + 7, p[2] - 4, 1.5);
      }

      g.fillStyle(0x06131d, 1);
      g.fillRect(-380, -35, 760, 10);
    }

    /** Quadro 2: cartaz com o templo grego e a brasa. */
    drawStoryPoster(g) {
      g.fillStyle(0x081c2a, 1);
      g.fillRoundedRect(-380, -265, 760, 230, 18);
      g.fillStyle(0x123a4d, 0.4);
      g.fillEllipse(0, -150, 700, 180);

      g.fillStyle(0x03080d, 0.45);
      g.fillRoundedRect(-142, -247, 320, 200, 10);
      g.fillStyle(0xf2e6c8, 1);
      g.fillRoundedRect(-150, -255, 320, 200, 10);

      g.fillStyle(0xc9772f, 1);
      g.fillRect(-150, -255, 320, 16);
      g.fillStyle(0x1d5a66, 0.85);
      g.fillRect(-150, -239, 320, 5);

      // templo
      g.fillStyle(0xd8c7a0, 1);
      g.fillRect(-92, -128, 204, 10);
      g.fillStyle(0xc4b08a, 1);
      g.fillRect(-80, -118, 180, 8);
      for (let i = 0; i < 5; i += 1) {
        const x = -72 + i * 34;
        g.fillStyle(0xe4d6b4, 1);
        g.fillRect(x, -168, 14, 50);
        g.fillStyle(0xc4b08a, 1);
        g.fillRect(x + 10, -168, 4, 50);
      }
      g.fillStyle(0xe4d6b4, 1);
      g.fillTriangle(-92, -168, 10, -196, 112, -168);
      g.fillStyle(0xc4b08a, 1);
      g.fillTriangle(-76, -168, 10, -190, 96, -168);

      // brasa
      g.fillStyle(0xffc857, 0.18);
      g.fillCircle(10, -208, 34);
      g.fillStyle(0xffc857, 0.4);
      g.fillCircle(10, -208, 20);
      g.fillStyle(0xffd97a, 1);
      g.fillEllipse(10, -206, 12, 22);
      g.fillStyle(0xfff1d6, 1);
      g.fillEllipse(10, -210, 6, 12);

      // faixas de texto do cartaz
      g.fillStyle(0x6b4a2e, 0.8);
      g.fillRect(-108, -70, 180, 5);
      g.fillRect(-108, -58, 130, 5);
      g.fillRect(-108, -46, 152, 4);

      g.fillStyle(0x9c2b2b, 0.9);
      g.fillRoundedRect(78, -250, 78, 30, 6);
      g.fillStyle(0xfff1d6, 1);
      g.fillRect(88, -242, 58, 4);
      g.fillRect(88, -233, 40, 3);

      // cartazes ao fundo
      const loose = [
        [-320, -120, 30, 40],
        [-270, -60, 24, 32],
        [250, -100, 34, 44],
        [310, -40, 26, 34],
      ];
      for (const p of loose) {
        g.fillStyle(0xf2e6c8, 0.5);
        g.fillRect(p[0], p[1], p[2], p[3]);
        g.fillStyle(0xc9772f, 0.5);
        g.fillRect(p[0] + 3, p[1] + 3, p[2] - 6, 5);
      }
    }

    /** Quadro 3: halo holográfico atrás do Kennedyto. */
    drawStoryGlow(g) {
      g.fillStyle(0x081c2a, 1);
      g.fillRoundedRect(-380, -265, 760, 230, 18);
      g.fillStyle(PALETTE.teal, 0.05);
      g.fillEllipse(0, -140, 620, 200);
      g.fillStyle(PALETTE.teal, 0.08);
      g.fillEllipse(0, -130, 420, 170);
      g.fillStyle(PALETTE.tealSoft, 0.1);
      g.fillCircle(0, -140, 88);
      g.lineStyle(2, PALETTE.tealSoft, 0.28);
      g.strokeCircle(0, -140, 108);
      g.lineStyle(1.5, PALETTE.tealSoft, 0.18);
      g.strokeCircle(0, -140, 132);
    }

    buildGuide(nickname) {
      buildKennedyto(this, 1230, 500, 1.12).setDepth(2);

      const bubble = this.add.graphics().setDepth(3);
      drawPanel(bubble, 950, 118, 570, 152, {
        radius: 24,
        glowAlpha: 0.12,
        fillAlpha: 0.96,
      });
      bubble.fillStyle(PALETTE.slate, 0.96);
      bubble.fillTriangle(1170, 268, 1230, 268, 1194, 302);

      this.add.text(980, 96, 'KENNEDYTO · GUIA HOLOGRÁFICO', { ...T.textStyle(14, PALETTE.tealSoft), fontStyle: 'bold' }).setDepth(4);

      const message = nickname
        ? 'Bem-vindo de volta, ' + nickname + '. A Grécia Antiga continua em perigo — e você é a nossa melhor chance.'
        : 'Olá! Eu sou Kennedyto, seu guia holográfico. Um avião passou sobre a cidade soltando cartazes: a Grécia Antiga está em perigo. Poucos se importaram. Você se aproximou de um cartaz — e eu apareci. Vamos criar seu personagem?';

      this.add
        .text(980, 138, message, {
          ...T.textStyle(18, PALETTE.ivory),
          wordWrap: { width: 510, useAdvancedWrap: true },
          lineSpacing: 5,
        })
        .setDepth(4);

      this.add
        .text(1230, 770, 'toque em Kennedyto para conversar', T.textStyle(12, PALETTE.mist))
        .setOrigin(0.5)
        .setAlpha(0.6)
        .setDepth(4);

      const guideHit = this.add.rectangle(1230, 548, 250, 430, 0x000000, 0).setDepth(4);
      guideHit.setInteractive(new E.Rectangle(-125, -215, 250, 430), E.Rectangle.Contains);
      guideHit.setCursor('pointer');
      guideHit.on('pointerup', () => this.openGuideDialog());
    }

    /** Kennedyto responde a três perguntas rápidas no menu. */
    openGuideDialog() {
      const replies = {
        ember:
          'A Brasa Oculta é uma chama antiga ligada ao coração do reino. Os Carniceiros de Magma querem apagá-la; nós vamos protegê-la.',
        play:
          'Colete Sóis, transforme 5 deles em eletricidade e use cápsulas para plantar Floraunas. Elas defendem o reino enquanto você avança.',
        start:
          'Crie seu personagem e siga para a Cidade Tecnológica. Atravesse a Ponte Agachuriçal e eu te encontro no caminho.',
      };

      openModal(this, 720, 600, (body, close) => {
        body.add(buildKennedyto(this, 0, -196, 0.38, false));
        body.add(this.add.text(0, -52, 'Kennedyto', T.titleStyle(26, PALETTE.tealSoft)).setOrigin(0.5));

        const speech = this.add
          .text(0, -16, 'O que você quer saber?', {
            ...T.textStyle(16, PALETTE.ivory),
            wordWrap: { width: 560, useAdvancedWrap: true },
            align: 'center',
            lineSpacing: 5,
          })
          .setOrigin(0.5, 0);
        body.add(speech);

        const options = [
          { label: 'O que é a Brasa Oculta?', reply: replies.ember },
          { label: 'Como eu jogo?', reply: replies.play },
          { label: 'Por onde começo?', reply: replies.start },
        ];

        options.forEach((option, index) => {
          body.add(
            new GameButton(this, 0, 132 + index * 56, {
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
  }

  P2M.scenes = P2M.scenes || {};
  P2M.scenes.menu = MenuScene;
})(window);
