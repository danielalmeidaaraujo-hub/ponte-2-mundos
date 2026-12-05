/*
 * Camadas de vida dos cenários.
 *
 * As artes de referência do menu e do mapa continuam intactas: em vez de
 * redesenhar nuvens, rios ou árvores, desenhamos camadas atmosféricas muito
 * leves por cima delas. Nas telas vetoriais (batalha, região, ponte e criação
 * de personagem) as mesmas camadas completam o cenário sem substituir nada.
 *
 * Tudo é desenhado no Canvas do próprio motor, sem DOM e sem imagens novas,
 * para funcionar igual no computador e no celular. As camadas ficam dentro de
 * um container criado antes da interface, então nunca cobrem botões ou textos.
 */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const E = P2M.engine;
  const T = P2M.theme;
  const PALETTE = T.PALETTE;

  const W = T.GAME_WIDTH;

  // --------------------------------------------------------------- utilidades

  function spriteFromPuffs(puffs) {
    const width = 340;
    const height = 160;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const g = canvas.getContext('2d');
    for (const puff of puffs) {
      const gradient = g.createRadialGradient(puff[0], puff[1], 0, puff[0], puff[1], puff[2]);
      gradient.addColorStop(0, 'rgba(255,255,255,' + puff[3] + ')');
      gradient.addColorStop(0.55, 'rgba(226,246,255,' + puff[3] * 0.5 + ')');
      gradient.addColorStop(1, 'rgba(226,246,255,0)');
      g.fillStyle = gradient;
      g.beginPath();
      g.ellipse(puff[0], puff[1], puff[2], puff[2] * 0.62, 0, 0, Math.PI * 2);
      g.fill();
    }
    return canvas;
  }

  let cloudSprite = null;
  function getCloudSprite() {
    if (!cloudSprite) {
      cloudSprite = spriteFromPuffs([
        [95, 96, 54, 0.42],
        [150, 70, 74, 0.56],
        [214, 88, 58, 0.44],
        [126, 108, 48, 0.34],
        [252, 104, 38, 0.24],
      ]);
    }
    return cloudSprite;
  }

  // ------------------------------------------------------------------ nuvens

  class CloudLayer extends E.Node {
    constructor(scene, clouds, opts) {
      super();
      this.scene = scene;
      this.depth = opts.depth === undefined ? 1 : opts.depth;
      this.sprite = getCloudSprite();
      this.speedScale = opts.speedScale === undefined ? 1 : opts.speedScale;
      this.clock = 0;
      this.clouds = clouds.map((cloud) => ({
        x: cloud.x,
        y: cloud.y,
        scale: cloud.scale === undefined ? 1 : cloud.scale,
        alpha: cloud.alpha === undefined ? 0.12 : cloud.alpha,
        speed: cloud.speed === undefined ? 7 : cloud.speed,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    update(dt) {
      const seconds = dt / 1000;
      this.clock += seconds;
      const spriteW = this.sprite.width;
      for (const cloud of this.clouds) {
        cloud.x += cloud.speed * this.speedScale * seconds;
        const half = (spriteW * cloud.scale) / 2;
        if (cloud.x - half > W + 80) cloud.x = -half - 80;
      }
    }

    render(ctx) {
      const sprite = this.sprite;
      for (const cloud of this.clouds) {
        const width = sprite.width * cloud.scale;
        const height = sprite.height * cloud.scale;
        const bob = Math.sin(this.clock * 0.35 + cloud.phase) * 3;
        const previous = ctx.globalAlpha;
        ctx.globalAlpha = previous * cloud.alpha;
        ctx.drawImage(sprite, cloud.x - width / 2, cloud.y + bob - height / 2, width, height);
        ctx.globalAlpha = previous;
      }
    }
  }

  function createClouds(scene, opts) {
    if (!scene || !opts || !opts.clouds) return null;
    const layer = new CloudLayer(scene, opts.clouds, opts);
    scene.add.existing(layer);
    return layer;
  }

  // ------------------------------------------------------------ água corrente

  class WaterShimmer extends E.Node {
    constructor(scene, opts) {
      super();
      this.scene = scene;
      this.area = opts.area;
      this.polygon = opts.polygon || null;
      this.color = opts.color === undefined ? 0xd8f6ff : opts.color;
      this.alpha = opts.alpha === undefined ? 0.22 : opts.alpha;
      this.lines = opts.lines === undefined ? 5 : opts.lines;
      this.speed = opts.speed === undefined ? 0.45 : opts.speed;
      this.depth = opts.depth === undefined ? 3 : opts.depth;
      this.phase = 0;
    }

    update(dt) {
      this.phase += (dt / 1000) * this.speed;
    }

    render(ctx) {
      const area = this.area;
      if (this.polygon) {
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i < this.polygon.length; i += 1) {
          const point = this.polygon[i];
          if (i === 0) ctx.moveTo(point[0], point[1]);
          else ctx.lineTo(point[0], point[1]);
        }
        ctx.closePath();
        ctx.clip();
      }

      ctx.save();
      ctx.lineCap = 'round';
      ctx.setLineDash([18, 34]);
      ctx.lineDashOffset = -this.phase * 62;

      for (let i = 0; i < this.lines; i += 1) {
        const y = area.y + ((i + 0.5) / this.lines) * area.h;
        const sway = Math.sin(this.phase * 1.7 + i * 1.9);
        const x = area.x + 12 + sway * 10;
        const length = area.w * (0.62 + 0.12 * Math.sin(this.phase + i));
        ctx.strokeStyle = E.rgba(this.color, this.alpha * (0.55 + 0.35 * Math.sin(this.phase * 1.3 + i)));
        ctx.lineWidth = 2 + (i % 2);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + length * 0.5, y + Math.sin(this.phase * 1.1 + i) * 5, x + length, y);
        ctx.stroke();
      }

      // Brilhos curtos que correm com a correnteza.
      ctx.setLineDash([]);
      for (let i = 0; i < 7; i += 1) {
        const t = (this.phase * 0.16 + i * 0.143) % 1;
        const x = area.x + 18 + t * (area.w - 36);
        const y = area.y + 20 + ((i * 37) % Math.max(1, area.h - 40));
        const glow = 0.5 + 0.5 * Math.sin(this.phase * 2.2 + i);
        ctx.fillStyle = E.rgba(0xffffff, this.alpha * 0.5 * glow);
        ctx.beginPath();
        ctx.ellipse(x, y, 9 + glow * 8, 1.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (this.polygon) ctx.restore();
    }
  }

  function createWaterShimmer(scene, opts) {
    if (!scene || !opts || !opts.area) return null;
    const water = new WaterShimmer(scene, opts);
    scene.add.existing(water);
    return water;
  }

  // --------------------------------------------------------------- cachoeira

  class Waterfall extends E.Node {
    constructor(scene, opts) {
      super();
      this.scene = scene;
      this.area = opts.area;
      this.color = opts.color === undefined ? 0xd8f6ff : opts.color;
      this.alpha = opts.alpha === undefined ? 0.26 : opts.alpha;
      this.count = opts.count === undefined ? 14 : opts.count;
      this.speed = opts.speed === undefined ? 0.34 : opts.speed;
      this.depth = opts.depth === undefined ? 4 : opts.depth;
      this.phase = 0;
    }

    update(dt) {
      this.phase = (this.phase + (dt / 1000) * this.speed) % 1;
    }

    render(ctx) {
      const area = this.area;
      ctx.save();
      ctx.beginPath();
      ctx.rect(area.x, area.y, area.w, area.h);
      ctx.clip();
      ctx.lineCap = 'round';
      for (let i = 0; i < this.count; i += 1) {
        const t = (i / this.count + this.phase) % 1;
        const x = area.x + area.w * 0.5 + Math.sin((t * 3 + i) * 6.283) * area.w * 0.24;
        const y = area.y + t * area.h;
        const length = area.h * (0.05 + 0.04 * Math.sin(t * Math.PI));
        ctx.strokeStyle = E.rgba(this.color, this.alpha * (0.35 + 0.65 * Math.sin(t * Math.PI)));
        ctx.lineWidth = 1.4 + (i % 3) * 0.7;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.sin(t * 5 + i) * 2, y + length);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function createWaterfall(scene, opts) {
    if (!scene || !opts || !opts.area) return null;
    const fall = new Waterfall(scene, opts);
    scene.add.existing(fall);
    return fall;
  }

  // ------------------------------------------------------------ fumaça e névoa

  function createSmoke(scene, opts) {
    if (!scene || !scene.add || !scene.add.particles) return null;
    const emitter = scene.add.particles(opts.x || 0, opts.y || 0, 'mote', {
      x: { min: -12, max: 12 },
      y: { min: -6, max: 6 },
      lifespan: opts.lifespan || 6800,
      speedX: { min: -10, max: 10 },
      speedY: { min: -30, max: -14 },
      scale: { start: opts.startScale || 0.5, end: opts.endScale || 2.2 },
      alpha: { start: opts.alpha || 0.16, end: 0 },
      frequency: opts.frequency || 420,
      tint: opts.tint === undefined ? 0x9aa6b4 : opts.tint,
    });
    emitter.setDepth(opts.depth === undefined ? 2 : opts.depth);
    return emitter;
  }

  function createMist(scene, opts) {
    if (!scene || !scene.add || !scene.add.particles) return null;
    const emitter = scene.add.particles(opts.x || 0, opts.y || 0, 'mote', {
      x: { min: -18, max: 18 },
      y: { min: -6, max: 6 },
      lifespan: opts.lifespan || 2600,
      speedX: { min: -12, max: 12 },
      speedY: { min: -18, max: -6 },
      scale: { start: 0.35, end: 1.5 },
      alpha: { start: opts.alpha || 0.16, end: 0 },
      frequency: opts.frequency || 170,
      tint: opts.tint === undefined ? 0xd8f4ff : opts.tint,
    });
    emitter.setDepth(opts.depth === undefined ? 5 : opts.depth);
    return emitter;
  }

  // --------------------------------------------------------- folhas e pétalas

  class LeafDrift extends E.Node {
    constructor(scene, opts) {
      super();
      this.scene = scene;
      this.areas = opts.areas || [];
      this.depth = opts.depth === undefined ? 6 : opts.depth;
      this.alpha = opts.alpha === undefined ? 0.36 : opts.alpha;
      this.clock = 0;
      const colors = opts.colors || [0x8fe0b0, 0xffd98a, 0x9fe8ff, 0xe0b3ff];
      this.leaves = [];

      for (const area of this.areas) {
        for (let i = 0; i < (area.count || 4); i += 1) {
          this.leaves.push({
            area,
            x: area.x + Math.random() * area.w,
            y: area.y + Math.random() * area.h,
            vx: 4 + Math.random() * 9,
            vy: -5 - Math.random() * 8,
            rot: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.5,
            size: 2.6 + Math.random() * 3.2,
            sway: 0.7 + Math.random() * 1.2,
            phase: Math.random() * Math.PI * 2,
            color: colors[Math.floor(Math.random() * colors.length)],
            alpha: this.alpha * (0.55 + Math.random() * 0.45),
          });
        }
      }
    }

    update(dt) {
      const seconds = dt / 1000;
      this.clock += seconds;
      for (const leaf of this.leaves) {
        leaf.x += leaf.vx * seconds;
        leaf.y += (leaf.vy + Math.sin(this.clock * leaf.sway + leaf.phase) * 3) * seconds;
        leaf.rot += leaf.vr * seconds;
        const area = leaf.area;
        if (leaf.x > area.x + area.w + 16) leaf.x = area.x - 16;
        if (leaf.y < area.y - 16) {
          leaf.y = area.y + area.h + 12;
          leaf.x = area.x + Math.random() * area.w;
        }
      }
    }

    render(ctx) {
      for (const leaf of this.leaves) {
        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.rot);
        ctx.fillStyle = E.rgba(leaf.color, leaf.alpha);
        ctx.beginPath();
        ctx.ellipse(0, 0, leaf.size, leaf.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = E.rgba(0xffffff, leaf.alpha * 0.35);
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(-leaf.size * 0.6, 0);
        ctx.lineTo(leaf.size * 0.6, 0);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function createLeaves(scene, opts) {
    if (!scene || !opts || !opts.areas) return null;
    const leaves = new LeafDrift(scene, opts);
    scene.add.existing(leaves);
    return leaves;
  }

  // ------------------------------------------------------- vegetação balançando

  class FoliageSway extends E.Node {
    constructor(scene, opts) {
      super();
      this.scene = scene;
      this.areas = opts.areas || [];
      this.depth = opts.depth === undefined ? 2.4 : opts.depth;
      this.alpha = opts.alpha === undefined ? 0.34 : opts.alpha;
      this.clock = 0;
      const colors = opts.colors || [0x5cbb8d, 0x8fe0b0, 0x6fae8a, 0xffd98a];
      this.leaves = [];

      for (const area of this.areas) {
        const count = area.count || 10;
        for (let i = 0; i < count; i += 1) {
          this.leaves.push({
            x: area.x + Math.random() * area.w,
            y: area.y + Math.random() * area.h,
            size: 3.4 + Math.random() * 4.6,
            phase: Math.random() * Math.PI * 2,
            speed: 0.35 + Math.random() * 0.45,
            color: colors[Math.floor(Math.random() * colors.length)],
            alpha: this.alpha * (0.45 + Math.random() * 0.55),
          });
        }
      }
    }

    update(dt) {
      this.clock += dt / 1000;
    }

    render(ctx) {
      for (const leaf of this.leaves) {
        const sway = Math.sin(this.clock * leaf.speed + leaf.phase);
        const lift = Math.cos(this.clock * leaf.speed * 0.7 + leaf.phase);
        ctx.save();
        ctx.translate(leaf.x + sway * 5, leaf.y + lift * 2);
        ctx.rotate(sway * 0.55);
        ctx.fillStyle = E.rgba(leaf.color, leaf.alpha);
        ctx.beginPath();
        ctx.ellipse(0, 0, leaf.size, leaf.size * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function createFoliage(scene, opts) {
    if (!scene || !opts || !opts.areas) return null;
    const foliage = new FoliageSway(scene, opts);
    scene.add.existing(foliage);
    return foliage;
  }

  // -------------------------------------------------------------- brilho suave

  function createGlowPulse(scene, opts) {
    if (!scene || !scene.add || !scene.add.circle) return null;
    const circle = scene.add
      .circle(opts.x, opts.y, opts.radius || 80, opts.color === undefined ? PALETTE.gold : opts.color, 0)
      .setDepth(opts.depth === undefined ? 0.4 : opts.depth);
    circle.alpha = opts.alpha === undefined ? 0.12 : opts.alpha;
    scene.tweens.add({
      targets: circle,
      alpha: { from: (opts.alpha === undefined ? 0.12 : opts.alpha) * 0.35, to: opts.alpha === undefined ? 0.12 : opts.alpha },
      scale: { from: 0.9, to: 1.12 },
      duration: opts.duration || 2600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    return circle;
  }

  // ------------------------------------------------------------------ presets

  function createMotes(scene, opts) {
    if (!scene || !scene.add || !scene.add.particles) return null;
    const emitter = scene.add.particles(0, 0, 'mote', {
      x: { min: 0, max: W },
      y: { min: opts.minY === undefined ? 260 : opts.minY, max: opts.maxY === undefined ? 900 : opts.maxY },
      lifespan: opts.lifespan || 9000,
      speedY: { min: -16, max: -4 },
      scale: { start: 0.34, end: 0 },
      alpha: { start: opts.alpha || 0.28, end: 0 },
      frequency: opts.frequency || 480,
      tint: opts.tint === undefined ? PALETTE.teal : opts.tint,
    });
    emitter.setDepth(opts.depth === undefined ? 0.6 : opts.depth);
    return emitter;
  }

  // A tela de criação desenha a prévia em x=420; mantemos o valor local para
  // não depender do módulo da cena.
  const PREVIEW_X = 420;

  const PRESETS = {
    menu(scene) {
      createClouds(scene, {
        depth: 1,
        clouds: [
          { x: 170, y: 118, scale: 1.0, alpha: 0.1, speed: 7 },
          { x: 610, y: 76, scale: 0.78, alpha: 0.08, speed: 5 },
          { x: 1080, y: 166, scale: 1.12, alpha: 0.1, speed: 9 },
          { x: 1460, y: 96, scale: 0.7, alpha: 0.08, speed: 6 },
        ],
      });
      createSmoke(scene, { x: 1245, y: 95, depth: 2, alpha: 0.15 });
      createWaterShimmer(scene, {
        depth: 3,
        area: { x: 580, y: 500, w: 360, h: 380 },
        polygon: [
          [600, 500],
          [790, 490],
          [890, 560],
          [920, 680],
          [980, 900],
          [540, 900],
          [520, 760],
          [540, 600],
        ],
        color: 0xd8f6ff,
        alpha: 0.24,
        lines: 5,
      });
      createWaterfall(scene, {
        depth: 4,
        area: { x: 505, y: 270, w: 48, h: 115 },
        color: 0xe8fbff,
        alpha: 0.3,
        count: 13,
      });
      createMist(scene, { x: 530, y: 390, depth: 5, alpha: 0.17, frequency: 150 });
      createWaterfall(scene, {
        depth: 4,
        area: { x: 305, y: 590, w: 40, h: 100 },
        color: 0xe8fbff,
        alpha: 0.24,
        count: 10,
      });
      createMist(scene, { x: 325, y: 690, depth: 5, alpha: 0.13, frequency: 200 });
      createFoliage(scene, {
        depth: 2.4,
        areas: [
          { x: 30, y: 640, w: 300, h: 220, count: 10 },
          { x: 400, y: 250, w: 260, h: 180, count: 8 },
          { x: 1350, y: 480, w: 250, h: 280, count: 10 },
        ],
      });
      createLeaves(scene, {
        depth: 6,
        areas: [
          { x: 40, y: 640, w: 300, h: 220, count: 3 },
          { x: 400, y: 250, w: 260, h: 180, count: 2 },
          { x: 1350, y: 500, w: 250, h: 280, count: 3 },
        ],
      });
    },

    map(scene) {
      createClouds(scene, {
        depth: 1,
        clouds: [
          { x: 500, y: 110, scale: 0.95, alpha: 0.09, speed: 6 },
          { x: 900, y: 78, scale: 0.75, alpha: 0.07, speed: 5 },
          { x: 1180, y: 190, scale: 1.05, alpha: 0.08, speed: 8 },
          { x: 1510, y: 110, scale: 0.68, alpha: 0.07, speed: 6 },
        ],
      });
      createSmoke(scene, { x: 1255, y: 85, depth: 2, alpha: 0.15 });
      createWaterShimmer(scene, {
        depth: 3,
        area: { x: 520, y: 400, w: 400, h: 500 },
        polygon: [
          [520, 400],
          [780, 380],
          [880, 460],
          [920, 620],
          [980, 900],
          [540, 900],
          [520, 760],
          [500, 560],
        ],
        color: 0xd8f6ff,
        alpha: 0.23,
        lines: 5,
      });
      createWaterShimmer(scene, {
        depth: 3,
        area: { x: 820, y: 210, w: 240, h: 120 },
        polygon: [
          [830, 220],
          [1000, 210],
          [1060, 250],
          [1040, 310],
          [900, 330],
          [820, 280],
        ],
        color: 0xe8fbff,
        alpha: 0.16,
        lines: 3,
        speed: 0.28,
      });
      createWaterfall(scene, {
        depth: 4,
        area: { x: 505, y: 270, w: 48, h: 115 },
        color: 0xe8fbff,
        alpha: 0.3,
        count: 13,
      });
      createMist(scene, { x: 530, y: 390, depth: 5, alpha: 0.16, frequency: 150 });
      createWaterfall(scene, {
        depth: 4,
        area: { x: 305, y: 590, w: 40, h: 100 },
        color: 0xe8fbff,
        alpha: 0.24,
        count: 10,
      });
      createMist(scene, { x: 325, y: 690, depth: 5, alpha: 0.13, frequency: 200 });
      createFoliage(scene, {
        depth: 2.4,
        areas: [
          { x: 20, y: 620, w: 260, h: 240, count: 10 },
          { x: 440, y: 250, w: 260, h: 180, count: 8 },
          { x: 1340, y: 480, w: 260, h: 300, count: 10 },
        ],
      });
      createLeaves(scene, {
        depth: 6,
        areas: [
          { x: 20, y: 620, w: 260, h: 240, count: 3 },
          { x: 440, y: 250, w: 260, h: 180, count: 2 },
          { x: 1340, y: 500, w: 260, h: 300, count: 3 },
        ],
      });
    },

    battle(scene) {
      createClouds(scene, {
        depth: 0.4,
        speedScale: 0.8,
        clouds: [
          { x: 300, y: 150, scale: 1.35, alpha: 0.14, speed: 8 },
          { x: 850, y: 110, scale: 0.95, alpha: 0.12, speed: 6 },
          { x: 1300, y: 184, scale: 1.15, alpha: 0.12, speed: 10 },
        ],
      });
      createSmoke(scene, {
        x: 1498,
        y: 470,
        depth: 2,
        alpha: 0.13,
        tint: 0xb7c2cc,
        frequency: 520,
        startScale: 0.45,
        endScale: 2.6,
      });
      createFoliage(scene, {
        depth: 0.8,
        alpha: 0.3,
        areas: [
          { x: 0, y: 560, w: 220, h: 250, count: 12 },
          { x: 1380, y: 540, w: 220, h: 280, count: 12 },
        ],
      });
      createLeaves(scene, {
        depth: 0.6,
        areas: [
          { x: 0, y: 100, w: 300, h: 760, count: 5 },
          { x: 1300, y: 100, w: 300, h: 760, count: 5 },
        ],
        alpha: 0.3,
      });
    },

    region(scene) {
      createClouds(scene, {
        depth: 0,
        clouds: [
          { x: 300, y: 120, scale: 1.2, alpha: 0.06, speed: 5 },
          { x: 1000, y: 90, scale: 0.95, alpha: 0.05, speed: 7 },
        ],
      });
      createFoliage(scene, {
        depth: 0.4,
        alpha: 0.26,
        areas: [
          { x: 0, y: 620, w: 360, h: 260, count: 10 },
          { x: 1240, y: 620, w: 360, h: 260, count: 10 },
        ],
      });
      createLeaves(scene, {
        depth: 0.5,
        areas: [
          { x: 0, y: 300, w: 380, h: 560, count: 3 },
          { x: 1220, y: 300, w: 380, h: 560, count: 3 },
        ],
        alpha: 0.24,
      });
    },

    bridge(scene) {
      createClouds(scene, {
        depth: 0,
        clouds: [
          { x: 400, y: 160, scale: 1.0, alpha: 0.07, speed: 6 },
          { x: 1120, y: 118, scale: 0.8, alpha: 0.06, speed: 5 },
        ],
      });
      createGlowPulse(scene, {
        x: 800,
        y: 250,
        radius: 78,
        color: PALETTE.gold,
        alpha: 0.1,
        depth: 0.2,
        duration: 3000,
      });
      createMist(scene, {
        x: 800,
        y: 700,
        depth: 0.5,
        alpha: 0.12,
        frequency: 220,
        tint: 0xc9a6ff,
        lifespan: 3200,
      });
      createLeaves(scene, {
        depth: 0.6,
        areas: [
          { x: 0, y: 520, w: 280, h: 340, count: 3 },
          { x: 1320, y: 520, w: 280, h: 340, count: 3 },
        ],
        alpha: 0.24,
      });
    },

    character(scene) {
      createClouds(scene, {
        depth: 0,
        clouds: [
          { x: 260, y: 130, scale: 1.1, alpha: 0.05, speed: 5 },
          { x: 1180, y: 100, scale: 0.9, alpha: 0.045, speed: 6 },
        ],
      });
      createGlowPulse(scene, {
        x: PREVIEW_X,
        y: 500,
        radius: 210,
        color: PALETTE.teal,
        alpha: 0.06,
        depth: 0.1,
        duration: 3400,
      });
      createMotes(scene, { minY: 280, maxY: 900, alpha: 0.22, frequency: 560, depth: 0.2 });
    },
  };

  /**
   * Cria um container antes da interface e move para dentro dele todas as
   * camadas recém-criadas. Assim nuvens, água e folhas ficam atrás dos botões,
   * mesmo que seus depths internos sejam maiores que zero.
   */
  function ambient(scene, preset) {
    if (!scene || !PRESETS[preset]) return null;
    const layer = scene.add.container(0, 0);
    const before = new Set(scene.root.children);
    PRESETS[preset](scene);
    const added = scene.root.children.filter((node) => !before.has(node));
    for (const node of added) layer.add(node);
    return layer;
  }

  P2M.anim = {
    ambient,
    createClouds,
    createWaterShimmer,
    createWaterfall,
    createSmoke,
    createMist,
    createLeaves,
    createFoliage,
    createGlowPulse,
    createMotes,
  };
})(window);
