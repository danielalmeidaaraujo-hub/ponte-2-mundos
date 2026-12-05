/*
 * Mapa do Reino Caníria.
 *
 * A arte de referência é usada inteira, sem placas desenhadas por cima: as
 * regiões, cadeados, botões e molduras que já existem na imagem continuam
 * visíveis. Sobre ela desenhamos apenas o que muda de jogador para jogador
 * (nível, nome e o busto do personagem) e criamos áreas clicáveis invisíveis
 * exatamente sobre os elementos da arte.
 */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const E = P2M.engine;
  const T = P2M.theme;
  const PALETTE = T.PALETTE;
  const {
    GameButton,
    openModal,
    openAdminModal,
    openHelpModal,
    openSettingsModal,
    showToast,
    drawStarIcon,
    decorateHotspot,
  } = P2M.ui;
  const { buildAvatar, buildKennedyto } = P2M.art;
  const { getSave, getFlag, isRegionUnlocked, resetProgress, setFlag } = P2M.state;
  const { REGIONS, getRegion } = P2M.regions;

  /**
   * Cadeados que já fazem parte da arte. Guardamos a posição (em coordenadas
   * do jogo) para cobri-los com um selo de concluída caso a região seja
   * liberada depois.
   */
  const BAKED_LOCKS = {
    'rio-lotus': { x: 483, y: 160 },
    'picos-congelados': { x: 801, y: 140 },
    lago: { x: 1043, y: 230 },
    vulcao: { x: 1276, y: 140 },
    pantano: { x: 1481, y: 584 },
    'terra-dos-sonhos': { x: 256, y: 651 },
  };

  function drawCheck(g, x, y, radius) {
    g.fillStyle(0x071026, 1);
    g.fillCircle(x, y, radius);
    g.lineStyle(3, PALETTE.teal, 0.9);
    g.strokeCircle(x, y, radius);
    g.lineStyle(4, PALETTE.tealSoft, 1);
    g.beginPath();
    g.moveTo(x - radius * 0.34, y + radius * 0.02);
    g.lineTo(x - radius * 0.08, y + radius * 0.28);
    g.lineTo(x + radius * 0.36, y - radius * 0.28);
    g.strokePath();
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

      this.profile = save.profile;
      this.cameras.main.fadeIn(340, 6, 16, 26);

      if (!P2M.assets.drawCover(this, 'map', 0, 0, T.GAME_WIDTH, T.GAME_HEIGHT)) {
        this.buildFallbackBackground();
      }

      P2M.anim.ambient(this, 'map');
      this.buildPlayerInfo();
      this.buildPlayerAvatar();
      this.buildLockStates();
      this.buildHotspots();
    }

    buildFallbackBackground() {
      const g = this.add.graphics();
      const W = T.GAME_WIDTH;
      const H = T.GAME_HEIGHT;
      g.fillGradientStyle(0x1a5a8a, 0x1a5a8a, 0x06101a, 0x06101a, 1);
      g.fillRect(0, 0, W, H);
      g.fillStyle(0x2f7a5a, 0.55);
      g.fillEllipse(330, 560, 640, 380);
      g.fillEllipse(1000, 620, 620, 360);
      g.fillEllipse(1260, 330, 480, 280);
      g.fillEllipse(700, 230, 520, 260);
      for (let i = 0; i < 80; i += 1) {
        g.fillStyle(0xffffff, E.FloatBetween(0.08, 0.35));
        g.fillCircle(E.Between(10, W - 10), E.Between(10, H - 10), E.FloatBetween(0.7, 2));
      }
    }

    /** Escreve nível e nome sobre as linhas em branco do painel da arte. */
    buildPlayerInfo() {
      const style = {
        fontFamily: T.FONT_TITLE,
        fontStyle: 'bold',
        fontSize: '22px',
        color: T.toHex(PALETTE.ivory),
      };

      const level = this.add
        .text(242, 43, String(this.profile.level || 1), style)
        .setOrigin(0, 0.5)
        .setDepth(10);
      level.setShadow(0, 2, 'rgba(0, 0, 0, 0.45)', 4);

      const name = this.add
        .text(242, 86, this.profile.nickname, style)
        .setOrigin(0, 0.5)
        .setDepth(10);
      name.setShadow(0, 2, 'rgba(0, 0, 0, 0.45)', 4);
    }

    /** Busto do personagem dentro do círculo branco que já existe na arte. */
    buildPlayerAvatar() {
      const radius = 49;
      const bust = P2M.art.createAvatarBust(this.profile.look, radius);
      this.add
        .image(1499, 72, bust)
        .setOrigin(0.5)
        .setDisplaySize(radius * 2, radius * 2)
        .setDepth(10);
    }

    /**
     * Regiões que a arte mostra com cadeado mas que já foram liberadas ganham
     * um selo de concluída no lugar do cadeado. Enquanto nada foi liberado,
     * a arte permanece exatamente como na referência.
     */
    buildLockStates() {
      const g = this.add.graphics().setDepth(11);
      Object.keys(BAKED_LOCKS).forEach((id) => {
        if (!isRegionUnlocked(id)) return;
        const pos = BAKED_LOCKS[id];
        drawCheck(g, pos.x, pos.y, 26);
      });
    }

    /** Área clicável invisível sobre um elemento da arte. */
    addHotspot(x, y, width, height, onClick, opts) {
      const zone = this.add.container(x, y).setDepth((opts && opts.depth) || 20);
      zone.setInteractive(new E.Rectangle(-width / 2, -height / 2, width, height), E.Rectangle.Contains);
      zone.setCursor('pointer');
      decorateHotspot(this, zone, Object.assign({ width, height }, opts));
      zone.on('pointerup', () => {
        P2M.audio.play('click');
        onClick();
      });
      return zone;
    }

    buildHotspots() {
      // Engrenagem de configurações.
      this.addHotspot(98, 74, 150, 120, () => this.openSettings(), {
        shape: 'octagon',
        width: 86,
        height: 86,
        color: PALETTE.orchidSoft,
      });

      // Aba do personagem.
      this.addHotspot(1500, 72, 220, 132, () => this.openCharacterDialog(), {
        shape: 'circle',
        width: 104,
        height: 104,
        color: PALETTE.orchid,
      });

      // Evento especial.
      this.addHotspot(172, 167, 310, 70, () => this.openEventInfo(), {
        shape: 'round',
        radius: 16,
        fxWidth: 290,
        fxHeight: 60,
        color: PALETTE.gold,
      });

      // Placas das regiões (incluindo o cadeado, quando existe).
      REGIONS.forEach((region) => {
        const lock = BAKED_LOCKS[region.id];
        const extra = lock ? Math.max(0, region.map.y - lock.y + 26) : 0;
        const width = Math.max(region.map.w + 20, 92);
        const height = region.map.h + extra + 8;
        const cy = region.map.y - extra / 2 + 4;
        const unlocked = isRegionUnlocked(region.id);
        this.addHotspot(region.map.x, cy, width, height, () => {
          if (unlocked) this.openRegion(region);
          else this.openLocked(region);
        }, {
          shape: 'plate',
          fxWidth: region.map.w + 20,
          fxHeight: region.map.h + 8,
          offsetY: extra / 2 - 4,
          color: unlocked ? 0x7fb4ff : 0x8fa6d8,
        });
      });

      // Botões inferiores.
      this.addHotspot(199, 803, 360, 84, () => openHelpModal(this), {
        shape: 'plate',
        fxWidth: 320,
        fxHeight: 74,
        color: 0x7fb4ff,
      });
      this.addHotspot(1447, 803, 292, 84, () => this.openMenu(this.profile.nickname), {
        shape: 'plate',
        fxWidth: 270,
        fxHeight: 74,
        color: 0x7fb4ff,
      });
    }

    openEventInfo() {
      const unlocked = isRegionUnlocked('rio-lotus');
      openModal(this, 700, 520, (body, close) => {
        const star = this.add.graphics();
        drawStarIcon(star, 0, -186, 26, PALETTE.gold);
        body.add(star);
        body.add(this.add.text(0, -136, 'Evento Especial', T.titleStyle(30, PALETTE.goldSoft)).setOrigin(0.5));
        body.add(
          this.add
            .text(
              0,
              -84,
              'O Rio de Lótus é um acontecimento especial escondido entre os Picos Congelados. Ele não é uma região comum: aparece quando a jornada pede e pode mudar o rumo da história.',
              {
                ...T.textStyle(17, PALETTE.ivory),
                wordWrap: { width: 560, useAdvancedWrap: true },
                align: 'center',
                lineSpacing: 7,
              },
            )
            .setOrigin(0.5, 0),
        );

        body.add(
          new GameButton(this, 0, 146, {
            width: 300,
            height: 54,
            label: unlocked ? 'Visitar Rio de Lótus' : 'Entendi',
            fontSize: 19,
            onClick: () => {
              close();
              if (unlocked) {
                const region = getRegion('rio-lotus');
                this.time.delayedCall(180, () => this.openRegion(region));
              }
            },
          }),
        );
      });
    }

    openSettings() {
      openSettingsModal(this, {
        onCharacter: () => {
          this.cameras.main.fadeOut(220, 6, 16, 26);
          this.time.delayedCall(230, () => this.scene.start(T.SCENES.character));
        },
        onReset: () => {
          this.cameras.main.fadeOut(240, 6, 16, 26);
          this.time.delayedCall(250, () => this.scene.start(T.SCENES.menu));
        },
      });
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
          'Siga até a Ponte Agachurisso. Do outro lado ficam as Casas Antigas — e o reino precisa de ajuda.',
        hello: 'Oi! Cuidado com os Carniceiros de Magma. E obrigado por passar aqui para conversar.',
      };

      openModal(this, 720, 580, (body, close) => {
        body.add(buildAvatar(this, 0, -150, profile.look, 0.42));

        body.add(this.add.text(0, -38, profile.nickname, T.titleStyle(26, PALETTE.ivory)).setOrigin(0.5));
        body.add(
          this.add
            .text(0, -6, 'Nível ' + (profile.level || 1) + ' · Explorador do reino', T.textStyle(13, PALETTE.mist))
            .setOrigin(0.5)
            .setAlpha(0.85),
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
      openModal(this, 640, 620, (body, close) => {
        body.add(this.add.text(0, -252, 'Menu', T.titleStyle(34, PALETTE.ivory)).setOrigin(0.5));
        body.add(this.add.text(0, -216, nickname, T.textStyle(15, PALETTE.mist)).setOrigin(0.5));

        body.add(
          new GameButton(this, 0, -162, {
            width: 460,
            height: 52,
            label: 'Continuar jornada',
            fontSize: 20,
            onClick: close,
          }),
        );

        body.add(
          new GameButton(this, 0, -100, {
            width: 460,
            height: 52,
            label: 'Como funciona',
            variant: 'ghost',
            fontSize: 19,
            onClick: () => {
              close();
              this.time.delayedCall(180, () => openHelpModal(this));
            },
          }),
        );

        body.add(
          new GameButton(this, 0, -38, {
            width: 460,
            height: 52,
            label: getFlag('tutorialDone') ? 'Rever tutorial do Kennedyto' : 'Tutorial do Kennedyto',
            variant: 'ghost',
            fontSize: 19,
            onClick: () => {
              close();
              this.time.delayedCall(180, () => this.startTutorial());
            },
          }),
        );

        body.add(
          new GameButton(this, 0, 24, {
            width: 460,
            height: 52,
            label: 'Editar personagem',
            variant: 'ghost',
            fontSize: 19,
            onClick: () => {
              close();
              this.time.delayedCall(180, () => this.scene.start(T.SCENES.character));
            },
          }),
        );

        body.add(
          new GameButton(this, 0, 86, {
            width: 460,
            height: 52,
            label: 'Voltar ao início',
            variant: 'ghost',
            fontSize: 19,
            onClick: () => {
              close();
              this.cameras.main.fadeOut(220, 6, 16, 26);
              this.time.delayedCall(230, () => this.scene.start(T.SCENES.menu));
            },
          }),
        );

        const divider = this.add.graphics();
        divider.lineStyle(1.5, PALETTE.line, 0.5);
        divider.lineBetween(-210, 126, 210, 126);
        body.add(divider);

        body.add(
          this.add
            .text(0, 140, 'OPÇÕES DA CONTA', Object.assign(T.textStyle(11, PALETTE.mist), { fontStyle: 'bold' }))
            .setOrigin(0.5)
            .setAlpha(0.6),
        );

        body.add(
          new GameButton(this, 0, 178, {
            width: 300,
            height: 40,
            label: 'Apagar progresso…',
            variant: 'ghost',
            fontSize: 15,
            onClick: () => {
              close();
              this.time.delayedCall(180, () => this.openResetConfirm());
            },
          }),
        );

        body.add(
          this.add
            .text(0, 218, 'O progresso é salvo neste dispositivo.', T.textStyle(12, PALETTE.mist))
            .setOrigin(0.5)
            .setAlpha(0.55),
        );
      });
    }

    /** Tutorial curto do Kennedyto, acessível pelo Menu. */
    startTutorial() {
      const steps = [
        {
          title: 'Kennedyto, seu guia',
          text: 'Olá! Eu sou Kennedyto, o guia holográfico do reino. Vou te acompanhar do primeiro passo até a Brasa Oculta. São só alguns pontos rápidos.',
        },
        {
          title: 'O menu',
          text: 'No canto inferior direito fica o Menu. Abrir o menu nunca apaga seu progresso. Para apagar, existe uma opção separada, com confirmação do que será perdido.',
        },
        {
          title: 'Seu personagem',
          text: 'A aba no canto superior direito mostra seu personagem. Toque nela para conversar ou para mudar a aparência quando quiser — as escolhas ficam salvas neste dispositivo.',
        },
        {
          title: 'As regiões',
          text: 'Toque em uma região para explorar. As que ainda não abriram mostram um cadeado e uma mensagem do Administrador explicando o que falta para liberar.',
        },
        {
          title: 'Sua primeira missão',
          text: 'Comece pela Cidade Tecnológica e siga para a Ponte Agachurisso. Do outro lado ficam as Casas Antigas — e o reino precisa de ajuda.',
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
