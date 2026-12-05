/*
 * Menu inicial no cenário das ilhas flutuantes.
 *
 * A arte de referência é usada inteira. Os botões Jogar e Como Funciona?, a
 * engrenagem e a moldura do personagem que já existem na imagem continuam
 * visíveis e recebem áreas clicáveis invisíveis. Sobre a arte desenhamos só o
 * busto do personagem (quando já existe) e a faixa de direitos autorais.
 */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const E = P2M.engine;
  const T = P2M.theme;
  const PALETTE = T.PALETTE;
  const {
    GameButton,
    openHelpModal,
    openModal,
    openDialogBox,
    openSettingsModal,
    showToast,
    decorateHotspot,
  } = P2M.ui;
  const { buildAvatar, buildAdministrador } = P2M.art;
  const { getSave, getFlag, setFlag } = P2M.state;

  // Textos oficiais da apresentação do Administrador.
  const WELCOME_TEXT =
    'Seja muito bem-vindo ao Reino Caníria! Estamos felizes em receber você nesta aventura. ' +
    'Antes de explorar nosso reino, precisamos conhecer você! Para isso, vamos criar seu personagem. ' +
    'Ele será sua identidade dentro deste mundo e acompanhará você durante toda a jornada. Está preparado?';

  const CREATION_TEXT =
    'Excelente! Agora chegou a sua vez de escolher! Você poderá personalizar seu personagem da maneira que preferir. ' +
    'Escolha seu nome, sua raça, suas cores e sua aparência. Não existem escolhas certas ou erradas. ' +
    'Este personagem será a sua identidade no reino!';

  class MenuScene extends E.Scene {
    constructor() {
      super(T.SCENES.menu);
    }

    create() {
      P2M.audio.startMusic('menu');
      this.entryBusy = false;
      this.profile = getSave().profile;
      this.cameras.main.fadeIn(420, 6, 16, 26);

      if (!P2M.assets.drawCover(this, 'menu', 0, 0, T.GAME_WIDTH, T.GAME_HEIGHT)) {
        this.buildFallbackBackground();
      }

      P2M.anim.ambient(this, 'menu');
      this.buildPlayerAvatar();
      this.buildCopyright();
      this.buildHotspots();
    }

    /** Cenário vetorial de reserva, caso a imagem não esteja disponível. */
    buildFallbackBackground() {
      const g = this.add.graphics();
      const W = T.GAME_WIDTH;
      const H = T.GAME_HEIGHT;
      g.fillGradientStyle(0x0b2233, 0x0b2233, 0x06101a, 0x06101a, 1);
      g.fillRect(0, 0, W, H);

      g.fillStyle(PALETTE.teal, 0.06);
      g.fillCircle(300, 620, 420);
      g.fillStyle(PALETTE.gold, 0.05);
      g.fillCircle(1240, 240, 380);
      for (let i = 0; i < 90; i += 1) {
        g.fillStyle(0xffffff, E.FloatBetween(0.08, 0.4));
        g.fillCircle(E.Between(20, W - 20), E.Between(20, H - 20), E.FloatBetween(0.6, 1.7));
      }
    }

    /** Busto do personagem dentro do círculo branco que já existe na arte. */
    buildPlayerAvatar() {
      if (!this.profile) return;
      const radius = 47;
      const bust = P2M.art.createAvatarBust(this.profile.look, radius);
      const image = this.add
        .image(1504, 72, bust)
        .setOrigin(0.5)
        .setDisplaySize(radius * 2, radius * 2)
        .setDepth(10)
        .setAlpha(0);

      this.tweens.add({ targets: image, alpha: 1, duration: 420, delay: 220 });
    }

    /**
     * Faixa de direitos autorais. A arte de referência traz outro nome no
     * rodapé, então desenhamos a faixa por cima com o texto oficial.
     */
    buildCopyright() {
      const W = T.GAME_WIDTH;
      const y = 868;
      const half = 575;
      const ribH = 50;

      // A faixa acompanha o tom e a altura da faixa azul que já existe na arte,
      // cobrindo apenas o nome antigo do rodapé.
      const ribbon = this.add.graphics().setDepth(20).setAlpha(0);
      ribbon.fillStyle(0x0d3f9e, 1);
      ribbon.fillRoundedRect(W / 2 - half, y - ribH / 2, half * 2, ribH, 4);
      ribbon.fillTriangle(W / 2 - half, y - ribH / 2, W / 2 - half, y + ribH / 2, W / 2 - half - 32, y);
      ribbon.fillTriangle(W / 2 + half, y - ribH / 2, W / 2 + half, y + ribH / 2, W / 2 + half + 32, y);
      ribbon.lineStyle(2, 0x74a8f0, 0.65);
      ribbon.lineBetween(W / 2 - half, y - ribH / 2, W / 2 + half, y - ribH / 2);
      ribbon.lineBetween(W / 2 - half, y + ribH / 2, W / 2 + half, y + ribH / 2);

      const label = this.add
        .text(W / 2, y + 1, T.COPYRIGHT, {
          fontFamily: T.FONT_TITLE,
          fontStyle: 'bold',
          fontSize: '29px',
          color: T.toHex(PALETTE.ivory),
        })
        .setOrigin(0.5)
        .setDepth(21)
        .setAlpha(0);
      label.setShadow(0, 2, 'rgba(0,0,0,0.55)', 6);

      this.tweens.add({ targets: label, alpha: 1, duration: 600, delay: 500 });
      this.tweens.add({ targets: ribbon, alpha: 1, duration: 500, delay: 460 });
    }

    /** Área clicável invisível sobre um elemento da arte. */
    addHotspot(x, y, width, height, onClick, opts) {
      const zone = this.add.container(x, y).setDepth(25);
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
      this.addHotspot(1500, 72, 220, 132, () => {
        if (this.profile) this.openCharacterCard();
        else showToast(this, 'Seu personagem aparece aqui depois da criação.', PALETTE.teal);
      }, {
        shape: 'circle',
        width: 104,
        height: 104,
        color: PALETTE.orchid,
      });

      // Jogar.
      this.addHotspot(799, 431, 545, 145, () => this.startJourney(), {
        shape: 'plate',
        fxWidth: 500,
        fxHeight: 130,
        color: 0xffc24d,
      });

      // Como Funciona?.
      this.addHotspot(799, 632, 550, 130, () => openHelpModal(this), {
        shape: 'plate',
        fxWidth: 500,
        fxHeight: 116,
        color: 0xa882ff,
      });
    }

    openSettings() {
      openSettingsModal(this, {
        onCharacter: () => this.fadeToScene(T.SCENES.character),
        onReset: () => this.scene.restart(),
      });
    }

    /**
     * "Jogar": quem já tem personagem volta direto ao mapa; quem ainda não tem
     * passa pela conversa do Administrador e pela criação do personagem.
     */
    startJourney() {
      if (this.entryBusy) return;
      this.entryBusy = true;

      if (this.profile) {
        this.fadeToScene(T.SCENES.map);
        return;
      }

      if (getFlag('adminIntro')) {
        this.fadeToScene(T.SCENES.character);
        return;
      }

      this.openAdminSequence();
    }

    openAdminSequence() {
      P2M.audio.play('pop');
      openDialogBox(this, {
        sender: 'ADMINISTRADOR',
        accent: PALETTE.gold,
        message: WELCOME_TEXT,
        buttonLabel: 'Continuar',
        portrait: (scene) => buildAdministrador(scene, 0, 0, 1),
        onDone: () => {
          this.time.delayedCall(240, () => this.openCreationDialog());
        },
      });
    }

    openCreationDialog() {
      P2M.audio.play('pop');
      openDialogBox(this, {
        sender: 'ADMINISTRADOR',
        accent: PALETTE.gold,
        message: CREATION_TEXT,
        buttonLabel: 'Criar personagem',
        portrait: (scene) => buildAdministrador(scene, 0, 0, 1),
        onDone: () => {
          setFlag('adminIntro', true);
          setFlag('storyIntro', true);
          this.fadeToScene(T.SCENES.character);
        },
      });
    }

    fadeToScene(sceneKey) {
      this.cameras.main.fadeOut(260, 6, 16, 26);
      this.time.delayedCall(270, () => this.scene.start(sceneKey));
    }

    /** Ficha rápida do personagem a partir da aba do canto superior direito. */
    openCharacterCard() {
      openModal(this, 620, 560, (body, close) => {
        body.add(buildAvatar(this, 0, -140, this.profile.look, 0.44));
        body.add(this.add.text(0, -18, this.profile.nickname, T.titleStyle(28, PALETTE.ivory)).setOrigin(0.5));

        const race = P2M.characterData.getRace(this.profile.raceId);
        body.add(this.add.text(0, 18, race.name, T.textStyle(15, PALETTE.tealSoft)).setOrigin(0.5));
        body.add(
          this.add.text(0, 48, 'Nível ' + (this.profile.level || 1), T.textStyle(15, PALETTE.mist)).setOrigin(0.5),
        );

        body.add(
          new GameButton(this, 0, 120, {
            width: 300,
            height: 54,
            label: 'Editar personagem',
            fontSize: 19,
            onClick: () => {
              close();
              this.time.delayedCall(180, () => this.fadeToScene(T.SCENES.character));
            },
          }),
        );
        body.add(
          new GameButton(this, 0, 186, {
            width: 300,
            height: 46,
            label: 'Entrar no reino',
            variant: 'ghost',
            fontSize: 17,
            onClick: () => {
              close();
              this.time.delayedCall(180, () => this.fadeToScene(T.SCENES.map));
            },
          }),
        );
      });
    }
  }

  P2M.scenes = P2M.scenes || {};
  P2M.scenes.menu = MenuScene;
})(window);
