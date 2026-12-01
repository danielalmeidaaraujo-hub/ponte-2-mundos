/* Identidade visual central: cores, fontes e o título oficial. */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const engine = P2M.engine;

  const GAME_WIDTH = 1600;
  const GAME_HEIGHT = 900;

  /** Nome oficial do jogo. */
  const GAME_TITLE = 'THE HIDDEN EMBER';
  const GAME_SUBTITLE = 'A Brasa Oculta';
  const GAME_FULL_TITLE = 'The Hidden Ember: A Brasa Oculta';
  const GAME_TAGLINE = 'A Brasa Oculta · uma aventura no reino';
  const COPYRIGHT = 'Todos os direitos reservados Daniel Araújo · 2026';

  const FONT_TITLE = '"Baloo 2", "Trebuchet MS", system-ui, sans-serif';
  const FONT_BODY = '"Nunito", "Segoe UI", system-ui, sans-serif';

  const PALETTE = {
    ink: 0x06101a,
    night: 0x081a28,
    deep: 0x0b2233,
    slate: 0x123243,
    slateLight: 0x1c4a5e,
    line: 0x2c5a70,
    mist: 0xa7c4d0,
    ivory: 0xf2f8f6,
    teal: 0x35e0c4,
    tealDeep: 0x1b9e93,
    tealSoft: 0x8df6e2,
    gold: 0xffc857,
    goldSoft: 0xffe6a6,
    orchid: 0xb96bff,
    orchidSoft: 0xe0b3ff,
    magma: 0xff5a3c,
    magmaSoft: 0xffa15c,
    moss: 0x3f8f6b,
    ice: 0x9fe8ff,
    lotus: 0xff8fd1,
    sand: 0xd9b98a,
  };

  const toHex = engine.toHex;

  function mixColor(a, b, t) {
    return engine.mixColor(a, b, t);
  }

  function lighten(color, t) {
    return mixColor(color, 0xffffff, t);
  }

  function darken(color, t) {
    return mixColor(color, 0x000000, t);
  }

  function textStyle(size, color, extra) {
    return Object.assign(
      {
        fontFamily: FONT_BODY,
        fontSize: size + 'px',
        color: toHex(color === undefined ? PALETTE.ivory : color),
      },
      extra || {},
    );
  }

  function titleStyle(size, color, extra) {
    return Object.assign(
      {
        fontFamily: FONT_TITLE,
        fontStyle: 'bold',
        fontSize: size + 'px',
        color: toHex(color === undefined ? PALETTE.ivory : color),
      },
      extra || {},
    );
  }

  const SCENES = {
    boot: 'Boot',
    menu: 'Menu',
    character: 'Character',
    map: 'Map',
    region: 'Region',
    bridge: 'Bridge',
    battle: 'Battle',
  };

  P2M.theme = {
    GAME_WIDTH,
    GAME_HEIGHT,
    GAME_TITLE,
    GAME_SUBTITLE,
    GAME_FULL_TITLE,
    GAME_TAGLINE,
    COPYRIGHT,
    FONT_TITLE,
    FONT_BODY,
    PALETTE,
    SCENES,
    toHex,
    mixColor,
    lighten,
    darken,
    textStyle,
    titleStyle,
  };
})(window);
