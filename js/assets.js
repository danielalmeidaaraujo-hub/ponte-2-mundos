/* Pré-carregamento das imagens de cenário e utilidades de desenho. */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});

  /** Manifesto: para trocar um cenário, basta apontar o caminho aqui. */
  const FILES = {
    menu: 'images/menu-principal.png',
    map: 'images/mapa-reino.png',
  };

  const cache = {};
  const failed = [];
  let loading = null;

  function loadOne(key, src) {
    return new Promise((resolve) => {
      const image = new global.Image();
      image.decoding = 'async';
      image.onload = () => {
        cache[key] = image;
        resolve(true);
      };
      image.onerror = () => {
        failed.push(key);
        resolve(false);
      };
      image.src = src;
    });
  }

  function loadAll() {
    if (loading) return loading;
    const keys = Object.keys(FILES);
    loading = Promise.all(keys.map((key) => loadOne(key, FILES[key]))).then(() => cache);
    return loading;
  }

  function get(key) {
    return cache[key] || null;
  }

  function has(key) {
    return !!cache[key];
  }

  /**
   * Desenha a imagem cobrindo toda a área indicada, sem distorcer.
   * Se a imagem não estiver disponível, devolve false para o chamador
   * desenhar o cenário vetorial de reserva.
   */
  function drawCover(scene, key, x, y, width, height) {
    const image = get(key);
    if (!image) return null;
    const iw = image.naturalWidth || image.width;
    const ih = image.naturalHeight || image.height;
    if (!iw || !ih) return null;

    const scale = Math.max(width / iw, height / ih);
    const w = iw * scale;
    const h = ih * scale;

    return scene.add
      .image(x + width / 2, y + height / 2, image)
      .setDisplaySize(w, h)
      .setOrigin(0.5);
  }

  P2M.assets = {
    FILES,
    loadAll,
    get,
    has,
    drawCover,
    failures: () => failed.slice(),
  };
})(window);
