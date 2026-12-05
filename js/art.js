/*
 * Todo o desenho do jogo é vetorial (Canvas 2D), sem imagens externas.
 * Floraunas não têm rosto — apenas olhos brilhantes nos inimigos.
 */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const E = P2M.engine;
  const PALETTE = P2M.theme.PALETTE;
  const { darken, lighten } = P2M.theme;
  const Vector2 = E.Vector2;

  // --------------------------------------------------------------- avatar

  const FUR_OPTIONS = [
    { name: 'Caramelo', base: 0xd79a5f, shade: 0xb5793f, muzzle: 0xf3dfc4, inner: 0xe8b3a8 },
    { name: 'Chocolate', base: 0x8a5a3c, shade: 0x6b4229, muzzle: 0xe4cdb4, inner: 0xd9a99e },
    { name: 'Creme', base: 0xe8d3ae, shade: 0xc9b089, muzzle: 0xfaf0dd, inner: 0xe3b8ac },
    { name: 'Carvão', base: 0x4a5560, shade: 0x333c46, muzzle: 0xc9d3d8, inner: 0xc79a95 },
    { name: 'Prata', base: 0xa9b8c4, shade: 0x8494a2, muzzle: 0xe8eff3, inner: 0xd7a9a4 },
    { name: 'Ruivo', base: 0xc86a3e, shade: 0x9f4c28, muzzle: 0xf0d6bd, inner: 0xdd9d8f },
    { name: 'Branco', base: 0xeeeae1, shade: 0xcfc8bb, muzzle: 0xfffaf2, inner: 0xe9c2ba },
    { name: 'Preto', base: 0x353c46, shade: 0x232932, muzzle: 0x8f9aa4, inner: 0xb98f8a },
  ];

  const ACCESSORY_COLORS = [
    PALETTE.teal,
    PALETTE.gold,
    PALETTE.orchid,
    PALETTE.magma,
    PALETTE.ice,
    PALETTE.moss,
  ];

  const EARS = [
    { id: 'floppy', label: 'Caídas' },
    { id: 'pointy', label: 'Em pé' },
    { id: 'folded', label: 'Dobradas' },
  ];

  const ACCESSORIES = [
    { id: 'none', label: 'Nenhum' },
    { id: 'collar', label: 'Coleira' },
    { id: 'scarf', label: 'Cachecol' },
    { id: 'goggles', label: 'Óculos' },
    { id: 'bandana', label: 'Bandana' },
    { id: 'flower', label: 'Flor' },
  ];

  const OUTLINE = 0x1b2530;

  function drawAvatar(g, look) {
    const fur = FUR_OPTIONS[look.fur] || FUR_OPTIONS[0];

    // sombra no chão
    g.fillStyle(0x000000, 0.22);
    g.fillEllipse(0, 214, 168, 30);

    // orelhas (atrás da cabeça)
    if (look.ear === 'floppy') {
      g.fillStyle(fur.shade, 1);
      g.fillEllipse(-86, -4, 46, 120);
      g.fillEllipse(86, -4, 46, 120);
      g.fillStyle(fur.inner, 0.9);
      g.fillEllipse(-86, 2, 26, 84);
      g.fillEllipse(86, 2, 26, 84);
    } else if (look.ear === 'folded') {
      g.fillStyle(fur.shade, 1);
      g.fillPoints(
        [new Vector2(-94, -62), new Vector2(-44, -98), new Vector2(-20, -60), new Vector2(-56, 8), new Vector2(-88, 2)],
        true,
      );
      g.fillPoints(
        [new Vector2(94, -62), new Vector2(44, -98), new Vector2(20, -60), new Vector2(56, 8), new Vector2(88, 2)],
        true,
      );
      g.fillStyle(fur.inner, 0.85);
      g.fillPoints(
        [new Vector2(-82, -56), new Vector2(-52, -80), new Vector2(-38, -56), new Vector2(-62, -4)],
        true,
      );
      g.fillPoints(
        [new Vector2(82, -56), new Vector2(52, -80), new Vector2(38, -56), new Vector2(62, -4)],
        true,
      );
    } else {
      g.fillStyle(fur.shade, 1);
      g.fillTriangle(-92, -70, -34, -132, -16, -62);
      g.fillTriangle(92, -70, 34, -132, 16, -62);
      g.fillStyle(fur.inner, 0.85);
      g.fillTriangle(-80, -72, -44, -116, -32, -68);
      g.fillTriangle(80, -72, 44, -116, 32, -68);
    }

    // braços
    g.fillStyle(fur.shade, 1);
    g.fillRoundedRect(-100, 78, 44, 100, 22);
    g.fillRoundedRect(56, 78, 44, 100, 22);

    // tronco
    g.fillStyle(fur.base, 1);
    g.fillRoundedRect(-64, 50, 128, 148, 46);
    g.lineStyle(4, OUTLINE, 0.22);
    g.strokeRoundedRect(-64, 50, 128, 148, 46);

    // peito claro
    g.fillStyle(fur.muzzle, 0.95);
    g.fillEllipse(0, 126, 78, 96);

    // cabeça
    g.fillStyle(fur.base, 1);
    g.fillCircle(0, -42, 84);
    g.lineStyle(4, OUTLINE, 0.22);
    g.strokeCircle(0, -42, 84);

    // luz de contorno
    g.lineStyle(6, lighten(fur.base, 0.35), 0.32);
    g.beginPath();
    g.arc(0, -42, 78, Math.PI * 1.05, Math.PI * 1.45);
    g.strokePath();

    // tufo de pelo
    g.fillStyle(fur.base, 1);
    g.fillTriangle(-26, -114, -8, -150, 8, -112);
    g.fillTriangle(-4, -118, 14, -146, 26, -110);

    // focinho
    g.fillStyle(fur.muzzle, 1);
    g.fillEllipse(0, 2, 100, 70);

    // olhos
    g.fillStyle(0x1d2730, 1);
    g.fillEllipse(-33, -54, 22, 26);
    g.fillEllipse(33, -54, 22, 26);
    g.fillStyle(0xffffff, 0.95);
    g.fillCircle(-37, -60, 5);
    g.fillCircle(29, -60, 5);

    // sobrancelhas
    g.fillStyle(fur.shade, 0.9);
    g.fillRoundedRect(-48, -80, 30, 8, 4);
    g.fillRoundedRect(18, -80, 30, 8, 4);

    // nariz
    g.fillStyle(0x2a1d1c, 1);
    g.fillEllipse(0, -12, 36, 26);
    g.fillStyle(0xffffff, 0.45);
    g.fillEllipse(-8, -18, 10, 6);

    // boca
    g.lineStyle(3, 0x4a3330, 0.5);
    g.beginPath();
    g.moveTo(0, -2);
    g.lineTo(0, 8);
    g.strokePath();
    g.beginPath();
    g.arc(-10, 6, 11, 0.1 * Math.PI, 0.8 * Math.PI);
    g.strokePath();
    g.beginPath();
    g.arc(10, 6, 11, 0.2 * Math.PI, 0.9 * Math.PI);
    g.strokePath();

    // acessórios
    const color = look.accessoryColor;
    if (look.accessory === 'collar') {
      g.fillStyle(darken(color, 0.28), 1);
      g.fillRoundedRect(-44, 36, 88, 22, 11);
      g.fillStyle(color, 1);
      g.fillRoundedRect(-44, 34, 88, 18, 9);
      g.fillStyle(PALETTE.gold, 1);
      g.fillCircle(0, 58, 9);
      g.fillStyle(0xffffff, 0.5);
      g.fillCircle(-3, 55, 3);
    } else if (look.accessory === 'scarf') {
      g.fillStyle(darken(color, 0.2), 1);
      g.fillTriangle(28, 48, 80, 98, 22, 90);
      g.fillStyle(darken(color, 0.08), 1);
      g.fillTriangle(14, 48, 56, 102, 4, 92);
      g.fillStyle(color, 1);
      g.fillRoundedRect(-54, 30, 108, 24, 12);
      g.fillStyle(0xffffff, 0.16);
      g.fillRoundedRect(-54, 37, 108, 5, 2);
    } else if (look.accessory === 'goggles') {
      g.fillStyle(0x1d2b33, 1);
      g.fillRoundedRect(-72, -104, 144, 14, 7);
      g.fillStyle(color, 1);
      g.fillCircle(-34, -97, 26);
      g.fillCircle(34, -97, 26);
      g.fillStyle(0x0b2233, 1);
      g.fillCircle(-34, -97, 19);
      g.fillCircle(34, -97, 19);
      g.fillStyle(PALETTE.ice, 0.4);
      g.fillCircle(-34, -97, 14);
      g.fillCircle(34, -97, 14);
      g.fillStyle(0xffffff, 0.55);
      g.fillEllipse(-40, -103, 9, 6);
      g.fillEllipse(28, -103, 9, 6);
      g.fillStyle(color, 1);
      g.fillRoundedRect(-12, -101, 24, 8, 4);
    } else if (look.accessory === 'bandana') {
      g.fillStyle(darken(color, 0.25), 1);
      g.fillRoundedRect(-50, 34, 100, 20, 10);
      g.fillStyle(color, 1);
      g.fillRoundedRect(-50, 32, 100, 16, 8);
      g.fillStyle(0xffffff, 0.18);
      g.fillRoundedRect(-50, 36, 100, 4, 2);
      g.fillStyle(darken(color, 0.12), 1);
      g.fillTriangle(34, 44, 74, 86, 30, 74);
      g.fillTriangle(26, 44, 48, 92, 12, 76);
    } else if (look.accessory === 'flower') {
      const petals = 5;
      for (let i = 0; i < petals; i += 1) {
        const angle = (i / petals) * Math.PI * 2 - Math.PI / 2;
        g.fillStyle(color, 1);
        g.fillEllipse(54 + Math.cos(angle) * 14, -104 + Math.sin(angle) * 14, 20, 20);
      }
      g.fillStyle(PALETTE.goldSoft, 1);
      g.fillCircle(54, -104, 7);
      g.fillStyle(PALETTE.gold, 0.8);
      g.fillCircle(54, -104, 4);
    }
  }

  function buildAvatar(scene, x, y, look, scale) {
    const g = scene.add.graphics();
    drawAvatar(g, look);
    const container = scene.add.container(x, y, [g]);
    container.setScale(scale === undefined ? 1 : scale);
    return container;
  }

  /**
   * Busto do personagem recortado em círculo, para caber na moldura que já
   * existe na arte do menu e do mapa. Desenha em um canvas fora da tela e
   * devolve a imagem pronta para ser usada como textura.
   */
  function createAvatarBust(look, radius) {
    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    const size = Math.max(4, Math.round(radius * 2 * dpr));
    const canvas = global.document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext('2d');
    const g = new E.Graphics(null);
    drawAvatar(g, look);

    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, radius * dpr, 0, Math.PI * 2);
    ctx.clip();
    ctx.scale(dpr, dpr);
    ctx.translate(radius, radius + radius * 0.42);
    const scale = radius / 118;
    ctx.scale(scale, scale);
    g.render(ctx);
    ctx.restore();

    return canvas;
  }

  // ------------------------------------------------------------- Kennedyto

  function buildKennedyto(scene, x, y, scale, withParticles) {
    const root = scene.add.container(x, y);
    const cyan = PALETTE.ice;

    const base = scene.add.graphics();
    base.fillStyle(0x06121a, 0.9);
    base.fillEllipse(0, 198, 196, 44);
    base.lineStyle(2, cyan, 0.4);
    base.strokeEllipse(0, 198, 196, 44);
    base.lineStyle(1.5, cyan, 0.25);
    base.strokeEllipse(0, 198, 150, 28);
    base.fillStyle(cyan, 0.1);
    base.fillEllipse(0, 198, 120, 18);

    // placa holográfica com rodinhas
    base.fillStyle(0x0b2233, 1);
    base.fillRoundedRect(-92, 184, 184, 24, 12);
    base.lineStyle(2, cyan, 0.45);
    base.strokeRoundedRect(-92, 184, 184, 24, 12);
    base.fillStyle(cyan, 0.12);
    base.fillRoundedRect(-84, 188, 168, 8, 4);

    [-62, 62].forEach((wx) => {
      base.fillStyle(0x040d14, 1);
      base.fillCircle(wx, 214, 15);
      base.lineStyle(2, cyan, 0.3);
      base.strokeCircle(wx, 214, 15);
      base.fillStyle(cyan, 0.55);
      base.fillCircle(wx, 214, 4);
    });

    // lente do projetor
    base.fillStyle(0x06121a, 1);
    base.fillEllipse(0, 196, 46, 12);
    base.fillStyle(cyan, 0.85);
    base.fillEllipse(0, 196, 24, 7);

    base.fillStyle(cyan, 0.05);
    base.fillPoints(
      [new Vector2(-74, 190), new Vector2(74, 190), new Vector2(42, -4), new Vector2(-42, -4)],
      true,
    );
    base.lineStyle(1.5, cyan, 0.14);
    base.lineBetween(-74, 190, -42, -4);
    base.lineBetween(74, 190, 42, -4);

    root.add(base);

    const holo = scene.add.container(0, 0);

    const body = scene.add.graphics();
    body.fillStyle(cyan, 0.07);
    body.fillCircle(0, -22, 96);
    body.fillStyle(cyan, 0.05);
    body.fillCircle(0, 92, 86);

    body.fillStyle(cyan, 0.12);
    body.fillRoundedRect(-42, 46, 84, 100, 32);
    body.lineStyle(2, cyan, 0.36);
    body.strokeRoundedRect(-42, 46, 84, 100, 32);

    body.fillStyle(cyan, 0.16);
    body.fillTriangle(-58, -34, -74, 22, -30, -4);
    body.fillTriangle(58, -34, 74, 22, 30, -4);

    body.fillStyle(cyan, 0.16);
    body.fillCircle(0, -22, 50);
    body.lineStyle(2, cyan, 0.5);
    body.strokeCircle(0, -22, 50);

    body.fillStyle(cyan, 0.1);
    body.fillEllipse(0, 6, 54, 38);
    body.lineStyle(1.5, cyan, 0.25);
    body.strokeEllipse(0, 6, 54, 38);

    body.fillStyle(cyan, 0.5);
    body.fillEllipse(0, -2, 16, 10);

    [-18, 18].forEach((ex) => {
      body.fillStyle(cyan, 0.22);
      body.fillCircle(ex, -30, 12);
      body.fillStyle(0xe6ffff, 0.95);
      body.fillCircle(ex, -30, 5);
    });

    for (let sy = -70; sy <= 144; sy += 8) {
      let half = 0;
      if (sy < 28) {
        const dy = sy + 22;
        half = Math.sqrt(Math.max(0, 50 * 50 - dy * dy));
      } else if (sy >= 46) {
        half = 40;
      }
      if (half > 2) {
        body.lineStyle(1, cyan, 0.07);
        body.lineBetween(-half, sy, half, sy);
      }
    }

    body.lineStyle(2, cyan, 0.3);
    body.strokeEllipse(0, 150, 120, 26);
    body.lineStyle(1.5, cyan, 0.16);
    body.strokeEllipse(0, 150, 168, 38);

    holo.add(body);
    root.add(holo);

    if (withParticles !== false && scene.textures.exists('mote')) {
      const emitter = scene.add.particles(0, 160, 'mote', {
        x: { min: -44, max: 44 },
        y: { min: -6, max: 6 },
        lifespan: 2400,
        speedY: { min: -95, max: -45 },
        speedX: { min: -12, max: 12 },
        scale: { start: 0.5, end: 0 },
        alpha: { start: 0.85, end: 0 },
        frequency: 180,
        tint: 0x8df6e2,
      });
      root.add(emitter);
    }

    scene.tweens.add({
      targets: holo,
      y: -8,
      duration: 2600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    scene.tweens.add({
      targets: holo,
      alpha: 0.9,
      duration: 140,
      yoyo: true,
      repeat: -1,
      repeatDelay: 2600,
      ease: 'Stepped',
    });

    root.setScale(scale === undefined ? 1 : scale);
    return root;
  }

  // ------------------------------------------------------------ Administrador

  /**
   * Administrador do jogo: cachorro de uniforme, boné e headset, flutuando
   * sobre uma plataforma dourada. É ele quem recebe o jogador e explica o mundo.
   */
  function buildAdministrador(scene, x, y, scale) {
    const root = scene.add.container(x, y);
    const g = scene.add.graphics();

    const sand = 0xe3c08a;
    const sandDark = 0xc79a63;
    const uniform = 0x1d3f4c;

    g.fillStyle(PALETTE.gold, 0.07);
    g.fillEllipse(0, 150, 230, 58);
    g.fillStyle(PALETTE.gold, 0.12);
    g.fillEllipse(0, 148, 152, 32);
    g.lineStyle(2, PALETTE.gold, 0.35);
    g.strokeEllipse(0, 148, 230, 58);
    g.lineStyle(2.5, PALETTE.goldSoft, 0.45);
    g.strokeEllipse(0, 148, 176, 36);

    // braços atrás do tronco
    g.fillStyle(uniform, 1);
    g.fillRoundedRect(-84, 44, 28, 76, 14);
    g.fillRoundedRect(56, 44, 28, 76, 14);

    // tronco
    g.fillStyle(uniform, 1);
    g.fillRoundedRect(-58, 18, 116, 114, 34);
    g.lineStyle(3, 0x0b2233, 0.45);
    g.strokeRoundedRect(-58, 18, 116, 114, 34);

    // painel do peito
    g.fillStyle(0x0b2233, 1);
    g.fillRoundedRect(-34, 46, 68, 44, 12);
    g.fillStyle(PALETTE.teal, 0.9);
    g.fillCircle(-16, 68, 6);
    g.fillStyle(PALETTE.gold, 0.9);
    g.fillCircle(4, 68, 6);
    g.fillStyle(PALETTE.magma, 0.9);
    g.fillCircle(24, 68, 6);

    // crachá
    g.fillStyle(PALETTE.gold, 1);
    g.fillCircle(-42, 38, 11);
    g.fillStyle(0x0b2233, 1);
    g.fillCircle(-42, 38, 5);

    // patas
    g.fillStyle(sand, 1);
    g.fillCircle(-70, 120, 15);
    g.fillCircle(70, 120, 15);
    g.fillStyle(sandDark, 0.5);
    g.fillEllipse(-70, 126, 22, 8);
    g.fillEllipse(70, 126, 22, 8);

    // prancheta
    g.fillStyle(0x6b4a2e, 1);
    g.fillRoundedRect(62, 92, 48, 64, 6);
    g.fillStyle(0xf2ead7, 1);
    g.fillRoundedRect(66, 100, 40, 50, 4);
    g.fillStyle(0x9fb0bb, 1);
    g.fillRoundedRect(78, 90, 16, 9, 3);
    g.fillStyle(0x8a9aa5, 0.7);
    for (let i = 0; i < 4; i += 1) g.fillRoundedRect(71, 108 + i * 10, 30, 4, 2);
    g.fillStyle(PALETTE.teal, 0.85);
    g.fillCircle(96, 144, 5);

    // cabeça
    g.fillStyle(sand, 1);
    g.fillCircle(0, -46, 64);
    g.lineStyle(3, 0x1b2530, 0.2);
    g.strokeCircle(0, -46, 64);

    // orelhas
    g.fillStyle(sandDark, 1);
    g.fillEllipse(-66, -22, 34, 76);
    g.fillEllipse(66, -22, 34, 76);
    g.fillStyle(0xe8b3a8, 0.8);
    g.fillEllipse(-66, -16, 18, 50);
    g.fillEllipse(66, -16, 18, 50);

    // focinho
    g.fillStyle(0xfaf0dd, 1);
    g.fillEllipse(0, -12, 80, 56);
    g.fillStyle(0x2a1d1c, 1);
    g.fillEllipse(0, -20, 28, 20);
    g.fillStyle(0xffffff, 0.45);
    g.fillEllipse(-5, -25, 8, 5);

    // olhos
    g.fillStyle(0x1d2730, 1);
    g.fillEllipse(-24, -58, 16, 20);
    g.fillEllipse(24, -58, 16, 20);
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(-27, -63, 4);
    g.fillCircle(21, -63, 4);

    // óculos
    g.lineStyle(3, PALETTE.goldSoft, 0.95);
    g.strokeCircle(-24, -58, 20);
    g.strokeCircle(24, -58, 20);
    g.lineBetween(-4, -58, 4, -58);

    // sorriso
    g.lineStyle(3, 0x4a3330, 0.55);
    g.beginPath();
    g.arc(0, -4, 15, 0.15 * Math.PI, 0.85 * Math.PI);
    g.strokePath();

    // headset
    g.lineStyle(4, 0x2b3b44, 1);
    g.beginPath();
    g.arc(0, -46, 72, Math.PI * 1.15, Math.PI * 1.85);
    g.strokePath();
    g.fillStyle(0x2b3b44, 1);
    g.fillCircle(-68, -52, 11);
    g.fillStyle(PALETTE.teal, 0.9);
    g.fillCircle(-68, -52, 5);
    g.lineStyle(3, 0x2b3b44, 1);
    g.beginPath();
    g.arc(-34, -14, 18, 0.2 * Math.PI, 0.9 * Math.PI);
    g.strokePath();
    g.fillStyle(PALETTE.teal, 0.9);
    g.fillCircle(-22, -6, 5);

    // boné
    g.fillStyle(0x16323d, 1);
    g.fillEllipse(24, -94, 92, 20);
    g.fillStyle(uniform, 1);
    g.fillEllipse(0, -104, 108, 40);
    g.fillStyle(0x24505f, 1);
    g.fillRoundedRect(-54, -122, 108, 26, 11);
    g.fillStyle(PALETTE.gold, 0.95);
    g.fillRoundedRect(-10, -120, 20, 8, 3);

    root.add(g);

    scene.tweens.add({
      targets: g,
      y: -7,
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    root.setScale(scale === undefined ? 1 : scale);
    return root;
  }

  // --------------------------------------------------------- Florauna/inimigo

  function buildAppleOwlTree(scene, x, y, scale) {
    const root = scene.add.container(x, y);
    const g = scene.add.graphics();

    g.fillStyle(0x04121a, 0.28);
    g.fillEllipse(0, 64, 108, 22);

    g.fillStyle(0x5e4229, 1);
    g.fillRoundedRect(-25, 24, 14, 38, 6);
    g.fillRoundedRect(11, 24, 14, 38, 6);
    g.fillStyle(0x7a5636, 1);
    g.fillEllipse(-18, 62, 32, 13);
    g.fillEllipse(18, 62, 32, 13);
    g.fillStyle(0x8f6a44, 0.9);
    g.fillEllipse(-18, 60, 18, 7);
    g.fillEllipse(18, 60, 18, 7);

    const wing = (dir) => {
      g.fillStyle(0x255e40, 1);
      g.fillEllipse(dir * 54, -24, 82, 56);
      g.fillStyle(0x357c56, 1);
      g.fillEllipse(dir * 50, -28, 66, 44);
      g.fillStyle(0x47a073, 1);
      g.fillEllipse(dir * 42, -32, 42, 26);
      g.lineStyle(2, 0x1c4a31, 0.55);
      for (let i = 0; i < 3; i += 1) {
        g.lineBetween(dir * (28 + i * 9), -42 + i * 9, dir * (66 + i * 5), -18 + i * 11);
      }
    };
    wing(-1);
    wing(1);

    g.fillStyle(0x7a5535, 1);
    g.fillRoundedRect(-29, -24, 58, 64, 17);
    g.fillStyle(0x936a43, 1);
    g.fillRoundedRect(-21, -20, 17, 50, 8);
    g.lineStyle(2, 0x543a23, 0.45);
    g.lineBetween(-6, -14, -6, 30);
    g.lineBetween(9, -8, 9, 32);
    g.lineStyle(4, 0x8f6a44, 0.3);
    g.strokeRoundedRect(-29, -24, 58, 64, 17);

    g.fillStyle(0x2b6b48, 1);
    g.fillEllipse(0, -58, 104, 62);
    g.fillStyle(0x3f8f6b, 1);
    g.fillEllipse(-18, -62, 62, 48);
    g.fillStyle(0x55b083, 1);
    g.fillEllipse(14, -66, 52, 38);
    g.fillStyle(0x6bcb98, 0.85);
    g.fillEllipse(-6, -76, 30, 18);

    const apples = [
      { x: -30, y: -52, r: 9 },
      { x: 26, y: -46, r: 10 },
      { x: 4, y: -78, r: 8 },
      { x: -44, y: -30, r: 7 },
    ];
    for (const apple of apples) {
      g.fillStyle(0x8e1f2a, 1);
      g.fillCircle(apple.x, apple.y, apple.r);
      g.fillStyle(0xd8384a, 1);
      g.fillCircle(apple.x - 1, apple.y - 1, apple.r - 2);
      g.fillStyle(0xffffff, 0.55);
      g.fillEllipse(apple.x - apple.r * 0.3, apple.y - apple.r * 0.4, apple.r * 0.6, apple.r * 0.4);
      g.fillStyle(0x3f7d43, 1);
      g.fillEllipse(apple.x + 1, apple.y - apple.r - 1, 7, 4);
    }

    g.fillStyle(PALETTE.tealSoft, 0.12);
    g.fillCircle(0, -20, 74);
    g.lineStyle(1.5, PALETTE.tealSoft, 0.25);
    g.strokeCircle(0, -20, 62);

    root.add(g);
    root.setScale(scale === undefined ? 1 : scale);
    return root;
  }

  function buildCarniceiro(scene, x, y, scale) {
    const root = scene.add.container(x, y);
    const g = scene.add.graphics();

    const rock = 0x33223c;
    const rockLight = 0x452f52;
    const rockDark = 0x1e1426;

    g.fillStyle(0x04121a, 0.3);
    g.fillEllipse(0, 46, 88, 18);

    g.fillStyle(rockDark, 1);
    g.fillRoundedRect(-25, 16, 15, 32, 7);
    g.fillRoundedRect(10, 16, 15, 32, 7);
    g.fillStyle(rock, 1);
    g.fillRoundedRect(-27, 38, 21, 10, 5);
    g.fillRoundedRect(8, 38, 21, 10, 5);

    g.fillStyle(rock, 1);
    g.fillRoundedRect(-48, -18, 15, 42, 7);
    g.fillRoundedRect(33, -18, 15, 42, 7);
    g.fillStyle(rockDark, 1);
    [-1, 1].forEach((dir) => {
      for (let i = 0; i < 3; i += 1) {
        g.fillTriangle(
          dir * 40 + i * 5 * dir,
          24,
          dir * 40 + i * 5 * dir + 4 * dir,
          34,
          dir * 40 + i * 5 * dir - 2 * dir,
          32,
        );
      }
    });

    g.fillStyle(rock, 1);
    g.fillRoundedRect(-33, -28, 66, 60, 22);
    g.fillStyle(rockLight, 1);
    g.fillRoundedRect(-24, -22, 30, 46, 13);
    g.lineStyle(3, rockDark, 0.6);
    g.strokeRoundedRect(-33, -28, 66, 60, 22);

    g.lineStyle(3.5, PALETTE.magma, 0.95);
    g.beginPath();
    g.moveTo(-19, -20);
    g.lineTo(-7, 2);
    g.lineTo(6, -10);
    g.strokePath();
    g.lineStyle(2.5, PALETTE.magmaSoft, 0.85);
    g.beginPath();
    g.moveTo(9, 8);
    g.lineTo(19, 22);
    g.strokePath();

    g.fillStyle(rockDark, 1);
    g.fillRoundedRect(-23, -60, 46, 38, 15);
    g.fillStyle(rock, 1);
    g.fillRoundedRect(-20, -57, 40, 32, 13);

    g.fillStyle(rockDark, 1);
    g.fillTriangle(-19, -56, -31, -80, -8, -62);
    g.fillTriangle(19, -56, 31, -80, 8, -62);

    g.fillStyle(PALETTE.magma, 0.35);
    g.fillCircle(-9, -44, 9);
    g.fillCircle(9, -44, 9);
    g.fillStyle(PALETTE.magmaSoft, 1);
    g.fillEllipse(-9, -44, 12, 8);
    g.fillEllipse(9, -44, 12, 8);
    g.fillStyle(0xfff1d6, 1);
    g.fillEllipse(-9, -45, 5, 3);
    g.fillEllipse(9, -45, 5, 3);

    g.lineStyle(2, PALETTE.magmaSoft, 0.8);
    g.lineBetween(-11, -31, 11, -31);
    g.fillStyle(0xfff1d6, 0.9);
    for (let i = 0; i < 4; i += 1) {
      g.fillTriangle(-9 + i * 6, -31, -6 + i * 6, -25, -3 + i * 6, -31);
    }

    g.fillStyle(PALETTE.magma, 0.06);
    g.fillCircle(0, -12, 66);

    root.add(g);
    root.setScale(scale === undefined ? 1 : scale);
    return root;
  }

  function buildAppleProjectile(scene, x, y) {
    const c = scene.add.container(x, y);
    const g = scene.add.graphics();
    g.fillStyle(0x8e1f2a, 1);
    g.fillCircle(0, 0, 7);
    g.fillStyle(0xd8384a, 1);
    g.fillCircle(-0.5, -0.5, 5.4);
    g.fillStyle(0xffffff, 0.6);
    g.fillEllipse(-2, -3, 4, 2.6);
    g.fillStyle(0x3f7d43, 1);
    g.fillEllipse(1, -7, 6, 3);
    c.add(g);
    return c;
  }

  function buildSeedProjectile(scene, x, y) {
    return scene.add.circle(x, y, 3.5, 0xe8c98a).setStrokeStyle(1, darken(0xe8c98a, 0.35));
  }

  function buildSunflower(scene, x, y, scale) {
    const root = scene.add.container(x, y);
    const g = scene.add.graphics();

    g.fillStyle(0x04121a, 0.25);
    g.fillEllipse(0, 62, 74, 16);

    g.fillStyle(0x3f8f6b, 1);
    g.fillRoundedRect(-5, -6, 10, 66, 5);
    g.fillStyle(0x357c56, 1);
    g.fillEllipse(-22, 30, 42, 20);
    g.fillEllipse(22, 44, 40, 18);
    g.fillStyle(0x47a073, 1);
    g.fillEllipse(-20, 28, 30, 13);
    g.fillEllipse(20, 42, 28, 12);

    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      g.fillStyle(i % 2 === 0 ? PALETTE.gold : PALETTE.goldSoft, 1);
      g.fillEllipse(Math.cos(a) * 30, -22 + Math.sin(a) * 30, 22, 13);
    }

    g.fillStyle(0x8a5a22, 1);
    g.fillCircle(0, -22, 21);
    g.fillStyle(0x6b4218, 1);
    g.fillCircle(0, -22, 17);
    g.fillStyle(lighten(0x6b4218, 0.25), 0.8);
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      g.fillCircle(Math.cos(a) * 9, -22 + Math.sin(a) * 9, 1.8);
    }

    g.fillStyle(PALETTE.goldSoft, 0.12);
    g.fillCircle(0, -22, 46);

    root.add(g);
    root.setScale(scale === undefined ? 1 : scale);

    scene.tweens.add({
      targets: root,
      angle: { from: -2.5, to: 2.5 },
      duration: 2600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    return root;
  }

  // --------------------------------------------------------- ícones/brasões

  function drawPadlock(g, x, y, scale) {
    const s = scale === undefined ? 1 : scale;
    g.lineStyle(3 * s, 0xdbe9ee, 0.9);
    g.beginPath();
    g.arc(x, y - 3 * s, 7 * s, Math.PI, Math.PI * 2);
    g.strokePath();
    g.fillStyle(0xdbe9ee, 0.95);
    g.fillRoundedRect(x - 10 * s, y - 3 * s, 20 * s, 16 * s, 4 * s);
    g.fillStyle(0x13232c, 1);
    g.fillCircle(x, y + 4 * s, 2.6 * s);
  }

  function plate(g, base, accent) {
    g.fillStyle(0x081820, 1);
    g.fillCircle(0, 0, 44);
    g.fillStyle(base, 1);
    g.fillCircle(0, 0, 42);
    g.fillStyle(accent, 0.1);
    g.fillCircle(0, 8, 34);
    g.lineStyle(2, accent, 0.5);
    g.strokeCircle(0, 0, 42);
  }

  function drawRegionIcon(g, id) {
    switch (id) {
      case 'cidade-tecnologica': {
        plate(g, 0x0e2b3a, PALETTE.teal);
        g.fillStyle(PALETTE.teal, 0.12);
        g.fillCircle(0, 10, 30);
        const towers = [
          { x: -26, w: 14, h: 38 },
          { x: -8, w: 16, h: 58 },
          { x: 12, w: 12, h: 32 },
          { x: 28, w: 9, h: 22 },
        ];
        for (const t of towers) {
          g.fillStyle(0x1d4f62, 1);
          g.fillRoundedRect(t.x, 26 - t.h, t.w, t.h, 3);
          g.fillStyle(PALETTE.gold, 0.75);
          for (let wy = 26 - t.h + 6; wy < 20; wy += 9) {
            g.fillRect(t.x + 4, wy, 2.5, 3.5);
            g.fillRect(t.x + t.w - 7, wy, 2.5, 3.5);
          }
        }
        g.lineStyle(2, PALETTE.tealSoft, 0.9);
        g.lineBetween(0, 26 - 58, 0, 26 - 70);
        g.fillStyle(PALETTE.tealSoft, 1);
        g.fillCircle(0, 26 - 72, 2.6);
        g.fillStyle(0x0a2230, 1);
        g.fillRoundedRect(-40, 24, 80, 12, 6);
        break;
      }

      case 'ponte-agachurical': {
        plate(g, 0x122b33, PALETTE.gold);
        g.fillStyle(0x16465a, 0.9);
        g.fillRoundedRect(-38, 16, 76, 22, 8);
        g.lineStyle(2, 0x3f8ba0, 0.55);
        g.lineBetween(-28, 27, -8, 27);
        g.lineBetween(4, 31, 24, 31);
        g.fillStyle(0xc9a97a, 1);
        g.fillRoundedRect(-40, -2, 80, 9, 4);
        g.lineStyle(7, PALETTE.sand, 1);
        g.beginPath();
        g.arc(0, 30, 30, Math.PI * 1.12, Math.PI * 1.88);
        g.strokePath();
        g.fillStyle(0xa98a63, 1);
        g.fillRect(-34, 4, 8, 20);
        g.fillRect(26, 4, 8, 20);
        g.lineStyle(2, 0xe8d3a8, 0.8);
        g.lineBetween(-36, -12, 36, -12);
        for (let px = -28; px <= 28; px += 14) {
          g.lineBetween(px, -12, px, -2);
        }
        break;
      }

      case 'casas-antigas': {
        plate(g, 0x2b2820, PALETTE.sand);
        g.fillStyle(0xbfa176, 1);
        g.fillRoundedRect(-38, 22, 76, 8, 3);
        g.fillRoundedRect(-32, 14, 64, 8, 3);
        [-24, -8, 8, 24].forEach((cx) => {
          g.fillStyle(0xd9bd93, 1);
          g.fillRect(cx - 4, -16, 8, 30);
          g.fillStyle(0xe8d3ae, 1);
          g.fillRect(cx - 6, -18, 12, 4);
          g.fillRect(cx - 6, 12, 12, 4);
        });
        g.fillStyle(0xe0c69c, 1);
        g.fillTriangle(-34, -18, 34, -18, 0, -40);
        g.lineStyle(2, 0x8a6f4c, 0.7);
        g.lineBetween(-34, -18, 34, -18);
        g.fillStyle(0x8a6f4c, 0.5);
        g.fillCircle(0, -26, 4);
        break;
      }

      case 'templo': {
        plate(g, 0x2a2418, PALETTE.goldSoft);
        g.fillStyle(0xbfa176, 1);
        g.fillRoundedRect(-38, 24, 76, 7, 3);
        g.fillRoundedRect(-32, 17, 64, 7, 3);
        [-22, -8, 6, 20].forEach((cx) => {
          g.fillStyle(0xd9bd93, 1);
          g.fillRect(cx - 3.5, -12, 7, 26);
          g.fillStyle(0xe8d3ae, 1);
          g.fillRect(cx - 5.5, -15, 11, 4);
        });
        g.fillStyle(0xe0c69c, 1);
        g.fillTriangle(-32, -16, 32, -16, 0, -42);
        g.lineStyle(2, 0x8a6f4c, 0.7);
        g.lineBetween(-32, -16, 32, -16);
        g.fillStyle(0x3a2f22, 1);
        g.fillRoundedRect(-8, 0, 16, 16, 3);
        g.fillStyle(PALETTE.gold, 0.3);
        g.fillCircle(0, -30, 7);
        g.fillStyle(PALETTE.goldSoft, 0.85);
        g.fillCircle(0, -30, 3);
        break;
      }

      case 'terra-dos-sonhos': {
        plate(g, 0x1a1730, PALETTE.orchidSoft);
        g.fillStyle(0x2b2a55, 1);
        g.fillEllipse(0, 34, 80, 26);
        g.fillStyle(PALETTE.orchidSoft, 0.9);
        g.fillCircle(12, -16, 16);
        g.fillStyle(0x1a1730, 1);
        g.fillCircle(20, -22, 14);
        g.fillStyle(0xc9b6ff, 0.45);
        g.fillEllipse(-16, 8, 44, 16);
        g.fillEllipse(6, 18, 36, 13);
        for (const star of [
          [-28, -28, 1.6],
          [-18, -12, 1.2],
          [30, 2, 1.4],
          [-34, 6, 1],
          [24, -34, 1.2],
        ]) {
          g.fillStyle(0xffffff, 0.8);
          g.fillCircle(star[0], star[1], star[2]);
        }
        break;
      }

      case 'pantano': {
        plate(g, 0x0d2a24, PALETTE.moss);
        g.fillStyle(0x0a3b3a, 0.85);
        g.fillEllipse(0, 26, 70, 24);
        g.lineStyle(2, 0x2f7a6a, 0.5);
        g.strokeEllipse(0, 26, 54, 16);
        g.lineStyle(6, 0x2c4a35, 1);
        g.beginPath();
        g.moveTo(-26, 30);
        g.lineTo(-20, 6);
        g.lineTo(-28, -12);
        g.lineTo(-18, -30);
        g.strokePath();
        g.lineStyle(3, 0x3a5a40, 1);
        g.beginPath();
        g.moveTo(-22, 4);
        g.lineTo(-4, -8);
        g.strokePath();
        g.fillStyle(0x1f4a3a, 0.98);
        g.fillCircle(-24, -32, 14);
        g.fillCircle(-8, -38, 16);
        g.fillCircle(10, -30, 12);
        g.lineStyle(2, 0x5b8f6a, 0.7);
        g.lineBetween(-14, -24, -12, 8);
        g.lineBetween(0, -26, 2, 2);
        const mushrooms = [
          { x: 16, y: 12, color: PALETTE.ice },
          { x: 28, y: 20, color: PALETTE.orchid },
          { x: 6, y: 20, color: 0x7fb8ff },
        ];
        for (const m of mushrooms) {
          g.fillStyle(m.color, 0.18);
          g.fillCircle(m.x, m.y - 4, 9);
          g.fillStyle(0xd8e6e0, 0.8);
          g.fillRect(m.x - 1.5, m.y - 2, 3, 7);
          g.fillStyle(m.color, 0.95);
          g.fillEllipse(m.x, m.y - 4, 11, 7);
        }
        g.fillStyle(0x7ff3de, 0.06);
        g.fillEllipse(0, 8, 82, 26);
        break;
      }

      case 'lago': {
        plate(g, 0x0c2436, PALETTE.ice);
        g.fillStyle(0x123f52, 1);
        g.fillCircle(0, 6, 36);
        g.fillStyle(0x1b5a6e, 0.9);
        g.fillCircle(0, 6, 27);
        g.fillStyle(0x2b7d8f, 0.75);
        g.fillCircle(0, 6, 17);
        g.lineStyle(2, PALETTE.ice, 0.5);
        g.strokeEllipse(0, 6, 62, 24);
        g.strokeEllipse(0, 6, 44, 16);
        g.fillStyle(PALETTE.ice, 0.14);
        g.fillTriangle(-7, -36, 7, -36, 16, 6);
        g.fillStyle(0xffffff, 0.85);
        g.fillCircle(-14, -8, 2);
        g.fillCircle(12, 14, 2.4);
        g.fillCircle(-4, 20, 1.8);
        break;
      }

      case 'picos-congelados': {
        plate(g, 0x0e2438, PALETTE.ice);
        g.fillStyle(0x2b4f6b, 1);
        g.fillTriangle(-38, 26, -8, -26, 20, 26);
        g.fillStyle(0x35607f, 1);
        g.fillTriangle(-4, 26, 24, -34, 44, 26);
        g.fillStyle(0xdff4ff, 0.95);
        g.fillTriangle(-8, -26, -18, -6, 2, -6);
        g.fillTriangle(24, -34, 12, -12, 36, -12);
        g.fillStyle(0xdff4ff, 0.9);
        g.fillCircle(26, -30, 6);
        g.fillStyle(PALETTE.ice, 0.12);
        g.fillCircle(26, -30, 12);
        g.fillStyle(0x0a2230, 1);
        g.fillRoundedRect(-40, 24, 80, 10, 5);
        break;
      }

      case 'rio-lotus': {
        plate(g, 0x0d2436, PALETTE.lotus);
        g.fillStyle(0x14405a, 0.95);
        g.fillEllipse(0, 10, 82, 50);
        g.lineStyle(2, PALETTE.lotus, 0.3);
        g.strokeEllipse(0, 10, 66, 38);
        g.strokeEllipse(0, 10, 48, 26);
        const petals = [
          { x: 0, y: -12, w: 20, h: 26, c: PALETTE.lotus },
          { x: -16, y: -2, w: 18, h: 24, c: 0xf3a9d8 },
          { x: 16, y: -2, w: 18, h: 24, c: 0xf3a9d8 },
          { x: -9, y: 12, w: 16, h: 20, c: PALETTE.lotus },
          { x: 9, y: 12, w: 16, h: 20, c: PALETTE.lotus },
        ];
        for (const p of petals) {
          g.fillStyle(p.c, 0.85);
          g.fillEllipse(p.x, p.y, p.w, p.h);
        }
        g.fillStyle(PALETTE.gold, 1);
        g.fillCircle(0, 2, 6);
        g.fillStyle(0xffffff, 0.6);
        g.fillCircle(-2, 0, 2.2);
        g.fillStyle(PALETTE.lotus, 0.16);
        g.fillCircle(0, 0, 34);
        break;
      }

      case 'vulcao': {
        plate(g, 0x2a1410, PALETTE.magma);
        g.fillStyle(0x3a2320, 1);
        g.fillTriangle(-40, 28, 0, -30, 40, 28);
        g.fillStyle(0x1a0f0c, 1);
        g.fillEllipse(0, -26, 22, 9);
        g.fillStyle(PALETTE.magmaSoft, 0.3);
        g.fillCircle(0, -26, 14);
        g.lineStyle(3, PALETTE.magma, 0.95);
        g.beginPath();
        g.moveTo(0, -24);
        g.lineTo(-7, -6);
        g.lineTo(2, 4);
        g.lineTo(-5, 20);
        g.strokePath();
        g.lineStyle(2, PALETTE.magmaSoft, 0.8);
        g.beginPath();
        g.moveTo(4, -18);
        g.lineTo(10, 0);
        g.lineTo(6, 14);
        g.strokePath();
        g.fillStyle(0x6b5a58, 0.4);
        g.fillCircle(-8, -40, 7);
        g.fillCircle(3, -50, 9);
        g.fillCircle(-3, -60, 6);
        g.fillStyle(PALETTE.gold, 0.85);
        g.fillCircle(-16, -46, 2);
        g.fillCircle(14, -54, 1.8);
        g.fillStyle(0x0a0d12, 1);
        g.fillRoundedRect(-40, 26, 80, 10, 5);
        break;
      }
      default:
        plate(g, 0x0e2b3a, PALETTE.teal);
        break;
    }
  }

  P2M.art = {
    FUR_OPTIONS,
    ACCESSORY_COLORS,
    EARS,
    ACCESSORIES,
    buildAvatar,
    createAvatarBust,
    buildKennedyto,
    buildAdministrador,
    buildAppleOwlTree,
    buildCarniceiro,
    buildAppleProjectile,
    buildSeedProjectile,
    buildSunflower,
    drawPadlock,
    drawRegionIcon,
  };
})(window);
