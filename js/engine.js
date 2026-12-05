/*
 * The Hidden Ember — motor 2D em Canvas puro.
 * Substitui o Phaser mantendo a mesma API usada pelos desenhos e telas,
 * para que todo o visual vetorial do protótipo continue funcionando.
 */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});

  const GAME_WIDTH = 1600;
  const GAME_HEIGHT = 900;

  // ------------------------------------------------------------------ cores

  function toHex(color) {
    return '#' + (color >>> 0).toString(16).padStart(6, '0').slice(-6);
  }

  function rgba(color, alpha) {
    const r = (color >> 16) & 0xff;
    const g = (color >> 8) & 0xff;
    const b = color & 0xff;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function mixColor(a, b, t) {
    const ar = (a >> 16) & 0xff;
    const ag = (a >> 8) & 0xff;
    const ab = a & 0xff;
    const br = (b >> 16) & 0xff;
    const bg = (b >> 8) & 0xff;
    const bb = b & 0xff;
    const r = Math.round(ar + (br - ar) * t);
    const g = Math.round(ag + (bg - ag) * t);
    const bl = Math.round(ab + (bb - ab) * t);
    return (r << 16) | (g << 8) | bl;
  }

  // ------------------------------------------------------------------- math

  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
  const Between = (min, max) => Math.floor(min + Math.random() * (max - min + 1));
  const FloatBetween = (min, max) => min + Math.random() * (max - min);

  class Vector2 {
    constructor(x, y) {
      this.x = x || 0;
      this.y = y || 0;
    }
    clone() {
      return new Vector2(this.x, this.y);
    }
    add(v) {
      this.x += v.x;
      this.y += v.y;
      return this;
    }
    scale(s) {
      this.x *= s;
      this.y *= s;
      return this;
    }
  }

  class Rectangle {
    constructor(x, y, width, height) {
      this.x = x;
      this.y = y;
      this.width = width;
      this.height = height;
    }
    static Contains(rect, x, y) {
      return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
    }
  }

  class Circle {
    constructor(x, y, radius) {
      this.x = x;
      this.y = y;
      this.radius = radius;
    }
    static Contains(circle, x, y) {
      const dx = x - circle.x;
      const dy = y - circle.y;
      return dx * dx + dy * dy <= circle.radius * circle.radius;
    }
  }

  class Polygon {
    constructor(points) {
      this.points = points || [];
    }
    static Contains(poly, x, y) {
      const pts = poly.points;
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i].x;
        const yi = pts[i].y;
        const xj = pts[j].x;
        const yj = pts[j].y;
        const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-9) + xi;
        if (intersect) inside = !inside;
      }
      return inside;
    }
  }

  /** Curva de Catmull-Rom, equivalente ao Phaser.Curves.Spline. */
  class Spline {
    constructor(points) {
      this.points = points.slice();
    }
    getPoint(t) {
      const pts = this.points;
      if (pts.length < 2) return pts[0] ? pts[0].clone() : new Vector2();
      const scaled = clamp(t, 0, 1) * (pts.length - 1);
      const i = Math.min(Math.floor(scaled), pts.length - 2);
      const local = scaled - i;
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const t2 = local * local;
      const t3 = t2 * local;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * local +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * local +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      return new Vector2(x, y);
    }
    getPoints(divisions) {
      const out = [];
      for (let i = 0; i <= divisions; i += 1) out.push(this.getPoint(i / divisions));
      return out;
    }
  }

  class QuadraticBezier {
    constructor(a, control, b) {
      this.a = a;
      this.control = control;
      this.b = b;
    }
    getPoint(t) {
      const mt = 1 - t;
      return new Vector2(
        mt * mt * this.a.x + 2 * mt * t * this.control.x + t * t * this.b.x,
        mt * mt * this.a.y + 2 * mt * t * this.control.y + t * t * this.b.y,
      );
    }
    getPoints(divisions) {
      const out = [];
      for (let i = 0; i <= divisions; i += 1) out.push(this.getPoint(i / divisions));
      return out;
    }
  }

  // ------------------------------------------------------------------- eases

  const EASES = {
    Linear: (t) => t,
    'Quad.easeIn': (t) => t * t,
    'Quad.easeOut': (t) => t * (2 - t),
    'Quad.easeInOut': (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
    'Cubic.easeOut': (t) => 1 - Math.pow(1 - t, 3),
    'Sine.easeInOut': (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    'Back.easeOut': (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
    Stepped: (t) => (t < 0.5 ? 0 : 1),
  };

  function ease(name) {
    return EASES[name] || EASES.Linear;
  }

  // -------------------------------------------------------------------- nós

  let uid = 0;

  class Node {
    constructor() {
      this._id = ++uid;
      this.x = 0;
      this.y = 0;
      this.scaleX = 1;
      this.scaleY = 1;
      this.rotation = 0;
      this.alpha = 1;
      this.visible = true;
      this.depth = 0;
      this.children = [];
      this.parent = null;
      this.scene = null;
      this.destroyed = false;
      this.active = true;
      this._events = {};
      this._hit = null;
      this._cursor = null;
      this._hover = false;
    }

    setDepth(d) {
      this.depth = d;
      return this;
    }
    setAlpha(a) {
      this.alpha = a;
      return this;
    }
    setScale(x, y) {
      this.scaleX = x;
      this.scaleY = y === undefined ? x : y;
      return this;
    }
    setPosition(x, y) {
      this.x = x;
      this.y = y;
      return this;
    }
    setVisible(v) {
      this.visible = v;
      return this;
    }
    setRotation(r) {
      this.rotation = r;
      return this;
    }
    setAngle(deg) {
      this.rotation = (deg * Math.PI) / 180;
      return this;
    }
    get angle() {
      return (this.rotation * 180) / Math.PI;
    }
    set angle(v) {
      this.rotation = (v * Math.PI) / 180;
    }
    get scale() {
      return this.scaleX;
    }
    set scale(v) {
      this.scaleX = v;
      this.scaleY = v;
    }

    add(child) {
      const list = Array.isArray(child) ? child : [child];
      for (const c of list) {
        if (!c) continue;
        if (c.parent) c.parent.remove(c);
        c.parent = this;
        c.scene = this.scene || c.scene;
        this.children.push(c);
      }
      return this;
    }

    remove(child) {
      const i = this.children.indexOf(child);
      if (i >= 0) this.children.splice(i, 1);
      if (child) child.parent = null;
      return this;
    }

    setSize(w, h) {
      this.width = w;
      this.height = h;
      return this;
    }

    setInteractive(shape, contains) {
      if (shape && shape.width !== undefined && shape.height !== undefined && !shape.radius) {
        this._hit = { type: 'rect', shape: new Rectangle(shape.x, shape.y, shape.width, shape.height) };
      } else if (shape && shape.radius !== undefined) {
        this._hit = { type: 'circle', shape: new Circle(shape.x, shape.y, shape.radius) };
      } else {
        const w = this.width || 0;
        const h = this.height || 0;
        this._hit = { type: 'rect', shape: new Rectangle(-w / 2, -h / 2, w, h) };
      }
      this.scene && this.scene._registerInteractive(this);
      return this;
    }

    setCursor(cursor) {
      this._cursor = cursor;
      return this;
    }

    on(event, handler) {
      (this._events[event] = this._events[event] || []).push(handler);
      return this;
    }

    off(event, handler) {
      const list = this._events[event];
      if (!list) return this;
      if (!handler) this._events[event] = [];
      else this._events[event] = list.filter((h) => h !== handler);
      return this;
    }

    emit(event, ...args) {
      const list = this._events[event];
      if (list) for (const h of list.slice()) h.apply(this, args);
      return this;
    }

    destroy(fromParent) {
      if (this.destroyed) return;
      this.destroyed = true;
      this.active = false;
      if (this.parent && fromParent !== false) this.parent.remove(this);
      for (const child of this.children.slice()) child.destroy(false);
      this.children.length = 0;
      if (this.scene) this.scene._unregisterInteractive(this);
      this._events = {};
    }

    /** Matriz acumulada (posição, escala e rotação) até a raiz da cena. */
    worldTransform() {
      let a = 1;
      let b = 0;
      let c = 0;
      let d = 1;
      let e = 0;
      let f = 0;
      let node = this;
      const chain = [];
      while (node) {
        chain.push(node);
        node = node.parent;
      }
      for (let i = chain.length - 1; i >= 0; i -= 1) {
        const n = chain[i];
        const cos = Math.cos(n.rotation);
        const sin = Math.sin(n.rotation);
        const sx = n.scaleX;
        const sy = n.scaleY;
        const na = cos * sx;
        const nb = sin * sx;
        const nc = -sin * sy;
        const nd = cos * sy;
        const ne = n.x;
        const nf = n.y;
        const ra = a * na + c * nb;
        const rb = b * na + d * nb;
        const rc = a * nc + c * nd;
        const rd = b * nc + d * nd;
        const re = a * ne + c * nf + e;
        const rf = b * ne + d * nf + f;
        a = ra;
        b = rb;
        c = rc;
        d = rd;
        e = re;
        f = rf;
      }
      return { a, b, c, d, e, f };
    }

    /** Converte um ponto global para as coordenadas locais deste nó. */
    toLocal(px, py) {
      const m = this.worldTransform();
      const det = m.a * m.d - m.b * m.c || 1e-9;
      const dx = px - m.e;
      const dy = py - m.f;
      return {
        x: (m.d * dx - m.c * dy) / det,
        y: (-m.b * dx + m.a * dy) / det,
      };
    }

    hitTest(px, py) {
      if (!this._hit || !this.visible) return false;
      const p = this.toLocal(px, py);
      if (this._hit.type === 'rect') return Rectangle.Contains(this._hit.shape, p.x, p.y);
      return Circle.Contains(this._hit.shape, p.x, p.y);
    }

    effectiveDepth() {
      let total = 0;
      let node = this;
      while (node) {
        total += node.depth;
        node = node.parent;
      }
      return total;
    }

    update() {}

    render() {}

    renderChildren(ctx) {
      if (!this.children.length) return;
      const sorted = this.children.slice().sort((m, n) => {
        if (m.depth !== n.depth) return m.depth - n.depth;
        return m._id - n._id;
      });
      for (const child of sorted) child._renderTree(ctx);
    }

    _renderTree(ctx) {
      if (this.destroyed || !this.visible || this.alpha <= 0) return;
      const prevAlpha = ctx.globalAlpha;
      ctx.globalAlpha = prevAlpha * this.alpha;
      if (this.children.length) {
        ctx.save();
        ctx.translate(this.x, this.y);
        if (this.rotation) ctx.rotate(this.rotation);
        ctx.scale(this.scaleX || 1, this.scaleY || 1);
        this.render(ctx);
        this.renderChildren(ctx);
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(this.x, this.y);
        if (this.rotation) ctx.rotate(this.rotation);
        ctx.scale(this.scaleX || 1, this.scaleY || 1);
        this.render(ctx);
        ctx.restore();
      }
      ctx.globalAlpha = prevAlpha;
    }
  }

  class Container extends Node {
    constructor(x, y) {
      super();
      this.x = x || 0;
      this.y = y || 0;
    }
    setOrigin() {
      return this;
    }
  }

  // ---------------------------------------------------------------- graphics

  function roundedPath(ctx, x, y, w, h, radius) {
    let tl;
    let tr;
    let br;
    let bl;
    if (typeof radius === 'number') {
      tl = tr = br = bl = radius;
    } else {
      tl = radius.tl || 0;
      tr = radius.tr || 0;
      br = radius.br || 0;
      bl = radius.bl || 0;
    }
    const max = Math.min(w, h) / 2;
    tl = Math.min(tl, max);
    tr = Math.min(tr, max);
    br = Math.min(br, max);
    bl = Math.min(bl, max);
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
    ctx.lineTo(x + w, y + h - br);
    ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    ctx.lineTo(x + bl, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
    ctx.lineTo(x, y + tl);
    ctx.quadraticCurveTo(x, y, x + tl, y);
    ctx.closePath();
  }

  class Graphics extends Node {
    constructor(scene) {
      super();
      this.scene = scene || null;
      this.cmds = [];
      this._fill = 0xffffff;
      this._fillA = 1;
      this._stroke = 0xffffff;
      this._strokeA = 1;
      this._lw = 1;
      this._grad = null;
      this._path = [];
    }

    clear() {
      this.cmds.length = 0;
      this._path.length = 0;
      return this;
    }

    fillStyle(color, alpha) {
      this._fill = color;
      this._fillA = alpha === undefined ? 1 : alpha;
      this._grad = null;
      return this;
    }

    lineStyle(width, color, alpha) {
      this._lw = width;
      this._stroke = color;
      this._strokeA = alpha === undefined ? 1 : alpha;
      return this;
    }

    fillGradientStyle(tl, tr, bl, br, alpha) {
      this._grad = { tl, bl, alpha: alpha === undefined ? 1 : alpha };
      return this;
    }

    fillRect(x, y, w, h) {
      this.cmds.push({ t: 'fillRect', x, y, w, h, grad: this._grad, fill: this._fill, a: this._fillA });
      return this;
    }

    fillRoundedRect(x, y, w, h, radius) {
      this.cmds.push({ t: 'fillRound', x, y, w, h, r: radius || 0, fill: this._fill, a: this._fillA });
      return this;
    }

    strokeRoundedRect(x, y, w, h, radius) {
      this.cmds.push({
        t: 'strokeRound',
        x,
        y,
        w,
        h,
        r: radius || 0,
        stroke: this._stroke,
        a: this._strokeA,
        lw: this._lw,
      });
      return this;
    }

    strokeRect(x, y, w, h) {
      this.cmds.push({ t: 'strokeRect', x, y, w, h, stroke: this._stroke, a: this._strokeA, lw: this._lw });
      return this;
    }

    fillCircle(x, y, r) {
      this.cmds.push({ t: 'fillCircle', x, y, r, fill: this._fill, a: this._fillA });
      return this;
    }

    strokeCircle(x, y, r) {
      this.cmds.push({ t: 'strokeCircle', x, y, r, stroke: this._stroke, a: this._strokeA, lw: this._lw });
      return this;
    }

    fillEllipse(x, y, w, h) {
      this.cmds.push({ t: 'fillEllipse', x, y, w, h, fill: this._fill, a: this._fillA });
      return this;
    }

    strokeEllipse(x, y, w, h) {
      this.cmds.push({ t: 'strokeEllipse', x, y, w, h, stroke: this._stroke, a: this._strokeA, lw: this._lw });
      return this;
    }

    fillTriangle(x1, y1, x2, y2, x3, y3) {
      this.cmds.push({ t: 'fillTri', pts: [x1, y1, x2, y2, x3, y3], fill: this._fill, a: this._fillA });
      return this;
    }

    fillPoints(points, close) {
      const flat = [];
      for (const p of points) {
        flat.push(p.x, p.y);
      }
      this.cmds.push({ t: 'fillPoly', pts: flat, close: !!close, fill: this._fill, a: this._fillA });
      return this;
    }

    strokePoints(points, close) {
      const flat = [];
      for (const p of points) {
        flat.push(p.x, p.y);
      }
      this.cmds.push({ t: 'strokePoly', pts: flat, close: !!close, stroke: this._stroke, a: this._strokeA, lw: this._lw });
      return this;
    }

    lineBetween(x1, y1, x2, y2) {
      this.cmds.push({ t: 'line', x1, y1, x2, y2, stroke: this._stroke, a: this._strokeA, lw: this._lw });
      return this;
    }

    beginPath() {
      this._path = [];
      return this;
    }

    moveTo(x, y) {
      this._path.push({ t: 'm', x, y });
      return this;
    }

    lineTo(x, y) {
      this._path.push({ t: 'l', x, y });
      return this;
    }

    arc(x, y, r, start, end, anticlockwise) {
      this._path.push({ t: 'a', x, y, r, start, end, anti: !!anticlockwise });
      return this;
    }

    closePath() {
      this._path.push({ t: 'c' });
      return this;
    }

    strokePath() {
      this.cmds.push({ t: 'strokePath', path: this._path.slice(), stroke: this._stroke, a: this._strokeA, lw: this._lw });
      return this;
    }

    fillPath() {
      this.cmds.push({ t: 'fillPath', path: this._path.slice(), fill: this._fill, a: this._fillA });
      return this;
    }

    render(ctx) {
      for (const cmd of this.cmds) {
        switch (cmd.t) {
          case 'fillRect': {
            if (cmd.grad) {
              const g = ctx.createLinearGradient(0, cmd.y, 0, cmd.y + cmd.h);
              g.addColorStop(0, rgba(cmd.grad.tl, cmd.grad.alpha));
              g.addColorStop(1, rgba(cmd.grad.bl, cmd.grad.alpha));
              ctx.fillStyle = g;
            } else {
              ctx.fillStyle = rgba(cmd.fill, cmd.a);
            }
            ctx.fillRect(cmd.x, cmd.y, cmd.w, cmd.h);
            break;
          }
          case 'fillRound': {
            ctx.fillStyle = rgba(cmd.fill, cmd.a);
            roundedPath(ctx, cmd.x, cmd.y, cmd.w, cmd.h, cmd.r);
            ctx.fill();
            break;
          }
          case 'strokeRound': {
            ctx.strokeStyle = rgba(cmd.stroke, cmd.a);
            ctx.lineWidth = cmd.lw;
            roundedPath(ctx, cmd.x, cmd.y, cmd.w, cmd.h, cmd.r);
            ctx.stroke();
            break;
          }
          case 'strokeRect': {
            ctx.strokeStyle = rgba(cmd.stroke, cmd.a);
            ctx.lineWidth = cmd.lw;
            ctx.strokeRect(cmd.x, cmd.y, cmd.w, cmd.h);
            break;
          }
          case 'fillCircle': {
            ctx.fillStyle = rgba(cmd.fill, cmd.a);
            ctx.beginPath();
            ctx.arc(cmd.x, cmd.y, Math.max(0.1, cmd.r), 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'strokeCircle': {
            ctx.strokeStyle = rgba(cmd.stroke, cmd.a);
            ctx.lineWidth = cmd.lw;
            ctx.beginPath();
            ctx.arc(cmd.x, cmd.y, Math.max(0.1, cmd.r), 0, Math.PI * 2);
            ctx.stroke();
            break;
          }
          case 'fillEllipse': {
            ctx.fillStyle = rgba(cmd.fill, cmd.a);
            ctx.beginPath();
            ctx.ellipse(cmd.x, cmd.y, Math.max(0.1, cmd.w / 2), Math.max(0.1, cmd.h / 2), 0, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'strokeEllipse': {
            ctx.strokeStyle = rgba(cmd.stroke, cmd.a);
            ctx.lineWidth = cmd.lw;
            ctx.beginPath();
            ctx.ellipse(cmd.x, cmd.y, Math.max(0.1, cmd.w / 2), Math.max(0.1, cmd.h / 2), 0, 0, Math.PI * 2);
            ctx.stroke();
            break;
          }
          case 'fillTri': {
            const p = cmd.pts;
            ctx.fillStyle = rgba(cmd.fill, cmd.a);
            ctx.beginPath();
            ctx.moveTo(p[0], p[1]);
            ctx.lineTo(p[2], p[3]);
            ctx.lineTo(p[4], p[5]);
            ctx.closePath();
            ctx.fill();
            break;
          }
          case 'fillPoly': {
            ctx.fillStyle = rgba(cmd.fill, cmd.a);
            ctx.beginPath();
            for (let i = 0; i < cmd.pts.length; i += 2) {
              if (i === 0) ctx.moveTo(cmd.pts[i], cmd.pts[i + 1]);
              else ctx.lineTo(cmd.pts[i], cmd.pts[i + 1]);
            }
            if (cmd.close) ctx.closePath();
            ctx.fill();
            break;
          }
          case 'strokePoly': {
            ctx.strokeStyle = rgba(cmd.stroke, cmd.a);
            ctx.lineWidth = cmd.lw;
            ctx.beginPath();
            for (let i = 0; i < cmd.pts.length; i += 2) {
              if (i === 0) ctx.moveTo(cmd.pts[i], cmd.pts[i + 1]);
              else ctx.lineTo(cmd.pts[i], cmd.pts[i + 1]);
            }
            if (cmd.close) ctx.closePath();
            ctx.stroke();
            break;
          }
          case 'line': {
            ctx.strokeStyle = rgba(cmd.stroke, cmd.a);
            ctx.lineWidth = cmd.lw;
            ctx.beginPath();
            ctx.moveTo(cmd.x1, cmd.y1);
            ctx.lineTo(cmd.x2, cmd.y2);
            ctx.stroke();
            break;
          }
          case 'strokePath':
          case 'fillPath': {
            const isFill = cmd.t === 'fillPath';
            ctx.beginPath();
            for (const p of cmd.path) {
              if (p.t === 'm') ctx.moveTo(p.x, p.y);
              else if (p.t === 'l') ctx.lineTo(p.x, p.y);
              else if (p.t === 'a') ctx.arc(p.x, p.y, p.r, p.start, p.end, p.anti);
              else if (p.t === 'c') ctx.closePath();
            }
            if (isFill) {
              ctx.fillStyle = rgba(cmd.fill, cmd.a);
              ctx.fill();
            } else {
              ctx.strokeStyle = rgba(cmd.stroke, cmd.a);
              ctx.lineWidth = cmd.lw;
              ctx.stroke();
            }
            break;
          }
          default:
            break;
        }
      }
    }
  }

  // ------------------------------------------------------------------- texto

  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');

  function fontString(style) {
    const weight = style.fontStyle === 'bold' ? '700' : '400';
    return weight + ' ' + (style.fontSize || '16px') + ' ' + (style.fontFamily || 'sans-serif');
  }

  class Text extends Node {
    constructor(scene, x, y, text, style) {
      super();
      this.scene = scene || null;
      this.x = x || 0;
      this.y = y || 0;
      this.text = text === undefined || text === null ? '' : String(text);
      this.style = style || {};
      this.originX = 0;
      this.originY = 0;
      this._lines = null;
      this._w = 0;
      this._h = 0;
      this._shadow = null;
      this._strokeStyle = null;
    }

    setOrigin(x, y) {
      this.originX = x;
      this.originY = y === undefined ? x : y;
      return this;
    }

    setText(value) {
      this.text = value === undefined || value === null ? '' : String(value);
      this._lines = null;
      return this;
    }

    setColor(color) {
      this.style = Object.assign({}, this.style, { color: typeof color === 'number' ? toHex(color) : color });
      return this;
    }

    setFontSize(size) {
      this.style = Object.assign({}, this.style, { fontSize: size + 'px' });
      this._lines = null;
      return this;
    }

    setStyle(style) {
      this.style = Object.assign({}, this.style, style);
      this._lines = null;
      return this;
    }

    setShadow(x, y, color, blur) {
      this._shadow = { x, y, color, blur };
      return this;
    }

    setStroke(color, thickness) {
      this._strokeStyle = { color, thickness };
      return this;
    }

    _measure() {
      if (this._lines) return;
      const style = this.style;
      measureCtx.font = fontString(style);
      const wrap = style.wordWrap && style.wordWrap.width;
      const raw = this.text.split('\n');
      let lines = [];
      if (wrap) {
        for (const paragraph of raw) {
          const words = paragraph.split(' ');
          let current = '';
          for (const word of words) {
            const test = current ? current + ' ' + word : word;
            if (measureCtx.measureText(test).width > wrap && current) {
              lines.push(current);
              current = word;
            } else {
              current = test;
            }
          }
          lines.push(current);
        }
      } else {
        lines = raw;
      }
      this._lines = lines;
      const lineHeight = parseInt(style.fontSize || '16', 10) * 1.28;
      const spacing = style.lineSpacing || 0;
      let maxW = 0;
      for (const line of lines) maxW = Math.max(maxW, measureCtx.measureText(line).width);
      this._w = maxW;
      this._h = lines.length * lineHeight + (lines.length - 1) * spacing;
      this._lineHeight = lineHeight;
    }

    get width() {
      this._measure();
      return this._w;
    }

    get height() {
      this._measure();
      return this._h;
    }

    render(ctx) {
      this._measure();
      const style = this.style;
      ctx.font = fontString(style);
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      const blockLeft = -this._w * this.originX;
      const blockTop = -this._h * this.originY;
      const color = style.color || '#ffffff';
      const spacing = style.lineSpacing || 0;
      const align = style.align || 'left';
      for (let i = 0; i < this._lines.length; i += 1) {
        const line = this._lines[i];
        const ly = blockTop + i * (this._lineHeight + spacing);
        const lineWidth = ctx.measureText(line).width;
        let lx = blockLeft;
        if (align === 'center') lx = blockLeft + (this._w - lineWidth) / 2;
        else if (align === 'right') lx = blockLeft + (this._w - lineWidth);
        if (this._shadow) {
          ctx.save();
          ctx.shadowColor = this._shadow.color;
          ctx.shadowBlur = this._shadow.blur;
          ctx.shadowOffsetX = this._shadow.x;
          ctx.shadowOffsetY = this._shadow.y;
          ctx.fillStyle = color;
          ctx.fillText(line, lx, ly);
          ctx.restore();
        }
        if (this._strokeStyle) {
          ctx.strokeStyle = this._strokeStyle.color;
          ctx.lineWidth = this._strokeStyle.thickness;
          ctx.lineJoin = 'round';
          ctx.strokeText(line, lx, ly);
        }
        ctx.fillStyle = color;
        ctx.fillText(line, lx, ly);
      }
    }
  }

  // ------------------------------------------------------- formas simples

  class Shape extends Node {
    constructor(scene, x, y, color, alpha) {
      super();
      this.scene = scene || null;
      this.x = x || 0;
      this.y = y || 0;
      this.fill = color === undefined ? 0xffffff : color;
      this.fillAlpha = alpha === undefined ? 1 : alpha;
      this.stroke = null;
      this.strokeAlpha = 1;
      this.strokeWidth = 1;
    }
    setFillStyle(color, alpha) {
      this.fill = color;
      this.fillAlpha = alpha === undefined ? 1 : alpha;
      return this;
    }
    setStrokeStyle(width, color, alpha) {
      this.strokeWidth = width;
      this.stroke = color;
      this.strokeAlpha = alpha === undefined ? 1 : alpha;
      return this;
    }
  }

  class RectangleNode extends Shape {
    constructor(scene, x, y, w, h, color, alpha) {
      super(scene, x, y, color, alpha);
      this.width = w;
      this.height = h;
    }
    render(ctx) {
      ctx.fillStyle = rgba(this.fill, this.fillAlpha);
      ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
      if (this.stroke !== null) {
        ctx.strokeStyle = rgba(this.stroke, this.strokeAlpha);
        ctx.lineWidth = this.strokeWidth;
        ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);
      }
    }
  }

  class CircleNode extends Shape {
    constructor(scene, x, y, radius, color, alpha) {
      super(scene, x, y, color, alpha);
      this.radius = radius;
      this.width = radius * 2;
      this.height = radius * 2;
    }
    render(ctx) {
      ctx.fillStyle = rgba(this.fill, this.fillAlpha);
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0.1, this.radius), 0, Math.PI * 2);
      ctx.fill();
      if (this.stroke !== null) {
        ctx.strokeStyle = rgba(this.stroke, this.strokeAlpha);
        ctx.lineWidth = this.strokeWidth;
        ctx.stroke();
      }
    }
  }

  class EllipseNode extends Shape {
    constructor(scene, x, y, w, h, color, alpha) {
      super(scene, x, y, color, alpha);
      this.width = w;
      this.height = h;
    }
    render(ctx) {
      ctx.fillStyle = rgba(this.fill, this.fillAlpha);
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(0.1, this.width / 2), Math.max(0.1, this.height / 2), 0, 0, Math.PI * 2);
      ctx.fill();
      if (this.stroke !== null) {
        ctx.strokeStyle = rgba(this.stroke, this.strokeAlpha);
        ctx.lineWidth = this.strokeWidth;
        ctx.stroke();
      }
    }
  }

  // ------------------------------------------------------------------ imagem

  /** Camada de imagem (usada pelos cenários de referência do menu e do mapa). */
  class ImageNode extends Node {
    constructor(scene, x, y, texture) {
      super();
      this.scene = scene || null;
      this.x = x || 0;
      this.y = y || 0;
      this.texture = texture || null;
      this.originX = 0;
      this.originY = 0;
      this.displayWidth = 0;
      this.displayHeight = 0;
      this.smooth = true;
    }

    setOrigin(x, y) {
      this.originX = x;
      this.originY = y === undefined ? x : y;
      return this;
    }

    setDisplaySize(w, h) {
      this.displayWidth = w;
      this.displayHeight = h;
      return this;
    }

    setTexture(texture) {
      this.texture = texture || null;
      return this;
    }

    get ready() {
      if (!this.texture) return false;
      // Canvas (usado para recortar o busto do personagem) já está pronto.
      if (typeof this.texture.getContext === 'function') return true;
      return !!(this.texture.complete || this.texture.readyState === 4);
    }

    render(ctx) {
      if (!this.ready) return;
      const w = this.displayWidth || this.texture.naturalWidth || this.texture.width;
      const h = this.displayHeight || this.texture.naturalHeight || this.texture.height;
      if (!w || !h) return;
      ctx.imageSmoothingEnabled = this.smooth;
      ctx.drawImage(this.texture, -w * this.originX, -h * this.originY, w, h);
    }
  }

  // --------------------------------------------------------------- partículas

  class ParticleEmitter extends Node {
    constructor(scene, x, y, config) {
      super();
      this.scene = scene || null;
      this.x = x || 0;
      this.y = y || 0;
      this.config = config || {};
      this.parts = [];
      this.timer = 0;
      this.depth = 5;
    }
    update(dt) {
      const cfg = this.config;
      const freq = cfg.frequency === undefined ? 250 : cfg.frequency;
      const dtSec = dt / 1000;
      this.timer += dt;
      if (freq > 0) {
        while (this.timer >= freq) {
          this.timer -= freq;
          this._spawn();
        }
      }
      for (const p of this.parts) {
        p.life -= dt;
        p.x += p.vx * dtSec;
        p.y += p.vy * dtSec;
      }
      this.parts = this.parts.filter((p) => p.life > 0);
    }
    _spawn() {
      const cfg = this.config;
      const range = (v, fallback) => {
        if (v === undefined) return fallback;
        if (typeof v === 'number') return v;
        if (v.min !== undefined) return FloatBetween(v.min, v.max);
        return fallback;
      };
      const lifespan = cfg.lifespan || 4000;
      this.parts.push({
        x: range(cfg.x, 0),
        y: range(cfg.y, 0),
        vx: range(cfg.speedX, 0),
        vy: range(cfg.speedY, -20),
        life: lifespan,
        max: lifespan,
        start: cfg.scale ? cfg.scale.start || 0.4 : 0.4,
        end: cfg.scale ? (cfg.scale.end === undefined ? 0 : cfg.scale.end) : 0,
        a0: cfg.alpha ? cfg.alpha.start || 0.4 : 0.4,
        a1: cfg.alpha ? (cfg.alpha.end === undefined ? 0 : cfg.alpha.end) : 0,
        tint: cfg.tint === undefined ? 0xffffff : cfg.tint,
      });
    }
    render(ctx) {
      for (const p of this.parts) {
        const t = 1 - p.life / p.max;
        const scale = p.start + (p.end - p.start) * t;
        const alpha = p.a0 + (p.a1 - p.a0) * t;
        const r = Math.max(0.5, 26 * scale);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, rgba(p.tint, alpha));
        g.addColorStop(0.4, rgba(p.tint, alpha * 0.55));
        g.addColorStop(1, rgba(p.tint, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // ------------------------------------------------------------------ tweens

  const TWEEN_RESERVED = [
    'targets',
    'duration',
    'delay',
    'ease',
    'yoyo',
    'repeat',
    'repeatDelay',
    'onComplete',
    'onUpdate',
    'hold',
  ];

  class Tween {
    constructor(config) {
      this.config = config;
      this.targets = Array.isArray(config.targets) ? config.targets : [config.targets];
      this.duration = Math.max(1, config.duration === undefined ? 300 : config.duration);
      this.delay = config.delay || 0;
      this.repeatLeft = config.repeat === undefined ? 0 : config.repeat;
      this.repeatDelay = config.repeatDelay || 0;
      this.yoyo = !!config.yoyo;
      this.fn = ease(config.ease);
      this.elapsed = 0;
      this.reverse = false;
      this.done = false;
      this.onComplete = config.onComplete;
      this.onUpdate = config.onUpdate;
      this.props = [];
      for (const key of Object.keys(config)) {
        if (TWEEN_RESERVED.indexOf(key) >= 0) continue;
        this.props.push({ key, value: config[key] });
      }
      this.startValues = this.targets.map((target) => {
        const map = {};
        for (const p of this.props) {
          map[p.key] = typeof p.value === 'number' ? target[p.key] : target[p.key];
        }
        return map;
      });
    }

    update(dt) {
      if (this.done) return;
      if (this.delay > 0) {
        this.delay -= dt;
        if (this.delay > 0) return;
        dt = -this.delay;
        this.delay = 0;
      }
      this.elapsed += dt;
      let t = clamp(this.elapsed / this.duration, 0, 1);
      let e = this.fn(t);
      if (this.reverse) e = 1 - e;

      this.targets.forEach((target, index) => {
        const startMap = this.startValues[index];
        for (const p of this.props) {
          const cfg = p.value;
          const from = cfg && typeof cfg === 'object' && cfg.from !== undefined ? cfg.from : startMap[p.key];
          const to = cfg && typeof cfg === 'object' && cfg.to !== undefined ? cfg.to : cfg;
          target[p.key] = from + (to - from) * e;
        }
      });
      if (this.onUpdate) this.onUpdate();

      if (t >= 1) {
        if (this.yoyo && !this.reverse) {
          this.reverse = true;
          this.elapsed = 0;
        } else if (this.repeatLeft > 0 || this.repeatLeft === -1) {
          if (this.repeatLeft > 0) this.repeatLeft -= 1;
          this.reverse = false;
          this.elapsed = 0;
          if (this.repeatDelay) this.delay = this.repeatDelay;
        } else {
          this.done = true;
          if (this.onComplete) this.onComplete();
        }
      }
    }
  }

  class TweenManager {
    constructor(scene) {
      this.scene = scene;
      this.list = [];
    }
    add(config) {
      const tween = new Tween(config);
      this.list.push(tween);
      return tween;
    }
    killTweensOf(target) {
      this.list = this.list.filter((t) => t.targets.indexOf(target) === -1);
    }
    update(dt) {
      for (const t of this.list) t.update(dt);
      this.list = this.list.filter((t) => !t.done);
    }
    clear() {
      this.list = [];
    }
  }

  // ------------------------------------------------------------------- clock

  class Clock {
    constructor(scene) {
      this.scene = scene;
      this.events = [];
    }
    delayedCall(ms, callback) {
      const ev = { remaining: ms, delay: ms, callback, loop: false, removed: false };
      ev.remove = () => {
        ev.removed = true;
      };
      this.events.push(ev);
      return ev;
    }
    addEvent(config) {
      const ev = {
        remaining: config.delay,
        delay: config.delay,
        callback: config.callback,
        loop: !!config.loop,
        removed: false,
      };
      ev.remove = () => {
        ev.removed = true;
      };
      this.events.push(ev);
      return ev;
    }
    update(dt) {
      for (const ev of this.events) {
        if (ev.removed) continue;
        ev.remaining -= dt;
        if (ev.remaining <= 0) {
          if (ev.loop) {
            ev.remaining += ev.delay;
            ev.callback();
          } else {
            ev.removed = true;
            ev.callback();
          }
        }
      }
      this.events = this.events.filter((ev) => !ev.removed);
    }
    clear() {
      this.events = [];
    }
  }

  // ------------------------------------------------------------------- cena

  class Scene {
    constructor(key) {
      this.key = key;
      this.root = new Container(0, 0);
      this.root.scene = this;
      this.tweens = new TweenManager(this);
      this.time = new Clock(this);
      this.interactives = [];
      this.shake = null;
      this.overlay = null;
      this._keyEvents = {};
      this._pointerEvents = {};
      this.cameras = {
        main: {
          fadeIn: (duration) => this._fade(1, 0, duration || 300),
          fadeOut: (duration) => this._fade(0, 1, duration || 200),
          shake: (duration, intensity) => {
            this.shake = { remaining: duration, intensity: intensity || 0.006 };
          },
        },
      };
      this.textures = { exists: () => true };
      this.scene = {
        start: (key2, data) => {
          if (this.game) this.game.start(key2, data);
        },
        restart: () => {
          if (this.game) this.game.start(this.key);
        },
      };
      this.add = {
        graphics: () => {
          const g = new Graphics(this);
          this.root.add(g);
          return g;
        },
        container: (x, y, children) => {
          const c = new Container(x, y);
          this.root.add(c);
          if (children) c.add(children);
          return c;
        },
        text: (x, y, text, style) => {
          const t = new Text(this, x, y, text, style);
          this.root.add(t);
          return t;
        },
        rectangle: (x, y, w, h, color, alpha) => {
          const r = new RectangleNode(this, x, y, w, h, color, alpha);
          this.root.add(r);
          return r;
        },
        circle: (x, y, radius, color, alpha) => {
          const c = new CircleNode(this, x, y, radius, color, alpha);
          this.root.add(c);
          return c;
        },
        ellipse: (x, y, w, h, color, alpha) => {
          const e = new EllipseNode(this, x, y, w, h, color, alpha);
          this.root.add(e);
          return e;
        },
        particles: (x, y, key, config) => {
          const p = new ParticleEmitter(this, x, y, config);
          this.root.add(p);
          return p;
        },
        image: (x, y, texture) => {
          const node = new ImageNode(this, x, y, texture);
          this.root.add(node);
          return node;
        },
        existing: (node) => {
          const assign = (n) => {
            n.scene = this;
            for (const c of n.children) assign(c);
          };
          assign(node);
          this.root.add(node);
          return node;
        },
      };
      this.input = {
        on: (event, handler) => {
          this._pointerEvents[event] = handler;
        },
        keyboard: {
          on: (event, handler) => {
            const list = this._keyEvents[event] || (this._keyEvents[event] = []);
            if (list.indexOf(handler) === -1) list.push(handler);
          },
          off: (event, handler) => {
            if (!handler) {
              delete this._keyEvents[event];
              return;
            }
            const list = this._keyEvents[event];
            if (list) this._keyEvents[event] = list.filter((h) => h !== handler);
          },
        },
      };
    }

    _registerInteractive(node) {
      if (this.interactives.indexOf(node) === -1) this.interactives.push(node);
    }

    _unregisterInteractive(node) {
      const i = this.interactives.indexOf(node);
      if (i >= 0) this.interactives.splice(i, 1);
    }

    _fade(from, to, duration) {
      const overlay = new RectangleNode(this, GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x06101a, 1);
      overlay.setDepth(9000);
      overlay.alpha = from;
      this.root.add(overlay);
      this.overlay = overlay;
      this.tweens.add({ targets: overlay, alpha: to, duration, ease: 'Quad.easeOut' });
    }

    create() {}

    update() {}

    shutdown() {
      this.tweens.clear();
      this.time.clear();
      this.interactives.length = 0;
      this.root.destroy(false);
      this.root = new Container(0, 0);
      this.root.scene = this;
    }

    /** Nó interativo mais acima na pilha de desenho. */
    _topInteractive(x, y) {
      const list = [];
      const collect = (node) => {
        if (node.destroyed || !node.visible) return;
        if (node._hit) list.push(node);
        for (const child of node.children) collect(child);
      };
      collect(this.root);
      list.sort((a, b) => {
        const da = a.effectiveDepth();
        const db = b.effectiveDepth();
        if (da !== db) return da - db;
        return a._id - b._id;
      });
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (list[i].hitTest(x, y)) return list[i];
      }
      return null;
    }
  }

  // ------------------------------------------------------------------- jogo

  class Game {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.scenes = {};
      this.current = null;
      this.scale = 1;
      this.offsetX = 0;
      this.offsetY = 0;
      this.pointer = { x: 0, y: 0, down: false };
      this.hovered = null;
      this.pressed = null;
      this.lastTime = 0;
      this._bind();
      this._resize();
      global.addEventListener('resize', () => this._resize());
      requestAnimationFrame((t) => this._loop(t));
    }

    register(key, SceneClass) {
      this.scenes[key] = SceneClass;
    }

    start(key, data) {
      const SceneClass = this.scenes[key];
      if (!SceneClass) {
        console.warn('Cena não encontrada:', key);
        return;
      }
      if (this.current) {
        this.current.shutdown();
        this.current = null;
      }
      this.hovered = null;
      this.pressed = null;
      const scene = new SceneClass();
      scene.game = this;
      this.current = scene;
      try {
        scene.create(data);
      } catch (err) {
        console.error('Erro ao criar a cena ' + key, err);
      }
    }

    _resize() {
      const parent = this.canvas.parentElement;
      const rect = parent
        ? parent.getBoundingClientRect()
        : { width: global.innerWidth, height: global.innerHeight };
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      const scale = Math.min(rect.width / GAME_WIDTH, rect.height / GAME_HEIGHT) || 1;

      this.scale = scale;
      this.offsetX = Math.max(0, (rect.width - GAME_WIDTH * scale) / 2);
      this.offsetY = Math.max(0, (rect.height - GAME_HEIGHT * scale) / 2);
      this.dpr = dpr;

      this.canvas.width = Math.max(1, Math.round(GAME_WIDTH * scale * dpr));
      this.canvas.height = Math.max(1, Math.round(GAME_HEIGHT * scale * dpr));
      this.canvas.style.position = 'absolute';
      this.canvas.style.width = GAME_WIDTH * scale + 'px';
      this.canvas.style.height = GAME_HEIGHT * scale + 'px';
      this.canvas.style.left = this.offsetX + 'px';
      this.canvas.style.top = this.offsetY + 'px';
    }

    _toWorld(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const sx = rect.width / GAME_WIDTH || 1;
      const sy = rect.height / GAME_HEIGHT || 1;
      return { x: (clientX - rect.left) / sx, y: (clientY - rect.top) / sy };
    }

    _bind() {
      const canvas = this.canvas;

      const move = (event) => {
        const p = this._toWorld(event.clientX, event.clientY);
        this.pointer.x = p.x;
        this.pointer.y = p.y;
        if (!this.current) return;
        const top = this.current._topInteractive(p.x, p.y);
        if (top !== this.hovered) {
          if (this.hovered && !this.hovered.destroyed) this.hovered.emit('pointerout');
          this.hovered = top;
          if (top) top.emit('pointerover');
        }
        canvas.style.cursor = top && top._cursor ? top._cursor : 'default';
        this.pointer.target = top;
        const handler = this.current._pointerEvents.pointermove;
        if (handler) handler(this.pointer, event);
      };

      const down = (event) => {
        const p = this._toWorld(event.clientX, event.clientY);
        this.pointer.x = p.x;
        this.pointer.y = p.y;
        this.pointer.down = true;
        if (!this.current) return;
        const top = this.current._topInteractive(p.x, p.y);
        this.pressed = top;
        this.pointer.target = top;
        if (top) top.emit('pointerdown');
        const handler = this.current._pointerEvents.pointerdown;
        if (handler) handler(this.pointer, event);
      };

      const up = (event) => {
        const p = this._toWorld(event.clientX, event.clientY);
        this.pointer.x = p.x;
        this.pointer.y = p.y;
        this.pointer.down = false;
        if (!this.current) return;
        const top = this.current._topInteractive(p.x, p.y);
        if (top) top.emit('pointerup');
        if (this.pressed && this.pressed !== top && !this.pressed.destroyed) {
          this.pressed.emit('pointerout');
        }
        this.pressed = null;
        const handler = this.current._pointerEvents.pointerup;
        if (handler) handler(this.pointer, event);
      };

      canvas.addEventListener('pointermove', move);
      canvas.addEventListener('pointerdown', down);
      global.addEventListener('pointerup', up);
      canvas.addEventListener('contextmenu', (e) => e.preventDefault());

      global.addEventListener('keydown', (event) => {
        if (!this.current) return;
        const code = event.key === 'Escape' ? 'keydown-ESC' : 'keydown-' + event.key;
        const handlers = this.current._keyEvents[code];
        if (handlers) for (const handler of handlers.slice()) handler(event);
      });
    }

    _loop(timestamp) {
      const dt = Math.min(60, this.lastTime ? timestamp - this.lastTime : 16);
      this.lastTime = timestamp;

      const scene = this.current;
      if (scene) {
        try {
          scene.time.update(dt);
          scene.tweens.update(dt);
          if (scene.update) scene.update(timestamp, dt);
          this._updateTree(scene.root, dt);
        } catch (err) {
          console.error('Erro na atualização da cena', err);
        }
      }

      const ctx = this.ctx;
      ctx.save();
      ctx.setTransform(
        this.canvas.width / GAME_WIDTH,
        0,
        0,
        this.canvas.height / GAME_HEIGHT,
        0,
        0,
      );
      ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      if (scene) {
        let sx = 0;
        let sy = 0;
        if (scene.shake && scene.shake.remaining > 0) {
          scene.shake.remaining -= dt;
          const k = scene.shake.intensity * GAME_WIDTH;
          sx = (Math.random() - 0.5) * k;
          sy = (Math.random() - 0.5) * k;
        }
        ctx.save();
        ctx.translate(sx, sy);
        scene.root._renderTree(ctx);
        ctx.restore();
      }
      ctx.restore();

      requestAnimationFrame((next) => this._loop(next));
    }

    _updateTree(node, dt) {
      if (node.destroyed) return;
      if (node.update !== Node.prototype.update) node.update(dt);
      for (const child of node.children.slice()) this._updateTree(child, dt);
    }
  }

  P2M.engine = {
    GAME_WIDTH,
    GAME_HEIGHT,
    Game,
    Scene,
    Node,
    Container,
    Graphics,
    Text,
    RectangleNode,
    CircleNode,
    EllipseNode,
    ImageNode,
    ParticleEmitter,
    Vector2,
    Rectangle,
    Circle,
    Polygon,
    Spline,
    QuadraticBezier,
    toHex,
    rgba,
    mixColor,
    clamp,
    Between,
    FloatBetween,
    math: { Between, FloatBetween, Clamp: clamp },
  };
})(window);
