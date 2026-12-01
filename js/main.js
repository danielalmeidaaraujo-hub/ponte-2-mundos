/* Inicialização: registra as telas e liga o motor ao <canvas>. */
(function (global) {
  'use strict';

  const P2M = global.P2M;

  function boot() {
    const app = document.getElementById('app');
    if (!app) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'game-canvas';
    canvas.setAttribute('aria-label', 'The Hidden Ember: A Brasa Oculta');
    app.appendChild(canvas);

    const game = new P2M.engine.Game(canvas);
    P2M.game = game;

    // O navegador só libera áudio depois de um gesto do jogador.
    const unlockAudio = () => P2M.audio.unlock();
    global.addEventListener('pointerdown', unlockAudio, { passive: true });
    global.addEventListener('keydown', (event) => {
      P2M.audio.unlock();
      if (event.key === 'm' || event.key === 'M') {
        const muted = P2M.audio.toggleMute();
        if (game.current) {
          P2M.ui.showToast(game.current, muted ? 'Som desligado' : 'Som ligado', 0x8df6e2);
        }
      }
    });

    const S = P2M.theme.SCENES;
    game.register(S.menu, P2M.scenes.menu);
    game.register(S.character, P2M.scenes.character);
    game.register(S.map, P2M.scenes.map);
    game.register(S.region, P2M.scenes.region);
    game.register(S.bridge, P2M.scenes.bridge);
    game.register(S.battle, P2M.scenes.battle);

    game.start(S.menu);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
