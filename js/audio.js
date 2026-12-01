/* Áudio do jogo: efeitos e trilhas sintetizadas com Web Audio.
   Nenhum arquivo externo é necessário — funciona abrindo o index.html. */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const STORAGE_KEY = 'florauna.audio.v1';

  let ctx = null;
  let master = null;
  let muted = false;
  let started = false;
  let theme = null;
  let lastTheme = null;
  let timer = null;
  let step = 0;

  try {
    muted = global.localStorage.getItem(STORAGE_KEY) === 'muted';
  } catch (err) {
    muted = false;
  }

  function ensure() {
    if (ctx) return ctx;
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch (err) {
      return null;
    }
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.7;
    master.connect(ctx.destination);
    return ctx;
  }

  /** Precisa ser chamado a partir de um gesto do usuário (clique/toque). */
  function unlock() {
    const c = ensure();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    started = true;
    if (lastTheme && !theme) startMusic(lastTheme);
  }

  function blip(freq, dur, type, gain, slideTo, delay) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const env = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    }
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env);
    env.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  const SFX = {
    click() {
      blip(520, 0.06, 'triangle', 0.045, 660);
    },
    confirm() {
      blip(440, 0.09, 'sine', 0.06, 660);
      blip(660, 0.12, 'sine', 0.05, 880, 0.06);
    },
    back() {
      blip(420, 0.08, 'sine', 0.045, 300);
    },
    error() {
      blip(190, 0.16, 'sawtooth', 0.05, 120);
    },
    pop() {
      blip(300, 0.07, 'square', 0.045, 620);
    },
    plant() {
      blip(330, 0.1, 'triangle', 0.055, 500);
    },
    hit() {
      blip(150, 0.1, 'sawtooth', 0.055, 70);
    },
    victory() {
      [523, 659, 784, 1046].forEach((f, i) => blip(f, 0.2, 'triangle', 0.055, null, i * 0.12));
    },
    defeat() {
      [330, 262, 196].forEach((f, i) => blip(f, 0.24, 'sine', 0.055, null, i * 0.15));
    },
  };

  function play(name) {
    if (muted) return;
    const fn = SFX[name];
    if (fn) fn();
  }

  const THEMES = {
    menu: { notes: [220, 277.18, 329.63, 415.3, 329.63, 277.18], every: 620, type: 'sine', gain: 0.045, dur: 0.9 },
    map: { notes: [196, 246.94, 293.66, 349.23, 293.66, 246.94], every: 560, type: 'triangle', gain: 0.035, dur: 0.7 },
    battle: { notes: [110, 110, 146.83, 110, 164.81, 146.83], every: 340, type: 'square', gain: 0.025, dur: 0.24 },
  };

  function startMusic(name) {
    lastTheme = name;
    if (!started || muted) return;
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    theme = name;
    step = 0;
    const t = THEMES[name];
    if (!t) return;

    const tick = () => {
      if (!theme || muted) return;
      const f = t.notes[step % t.notes.length];
      step += 1;
      blip(f, t.dur, t.type, t.gain);
      if (step % 4 === 1) blip(f / 2, t.dur * 1.6, 'sine', t.gain * 0.9);
    };

    tick();
    timer = setInterval(tick, t.every);
  }

  function stopMusic() {
    theme = null;
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function setMuted(value) {
    muted = !!value;
    try {
      global.localStorage.setItem(STORAGE_KEY, muted ? 'muted' : 'on');
    } catch (err) {
      /* armazenamento indisponível */
    }
    if (master) master.gain.value = muted ? 0 : 0.7;
    if (muted) {
      stopMusic();
    } else if (started && lastTheme) {
      startMusic(lastTheme);
    }
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  P2M.audio = {
    unlock,
    play,
    startMusic,
    stopMusic,
    setMuted,
    toggleMute,
    isMuted: () => muted,
  };
})(window);
