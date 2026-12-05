/*
 * Repositório de dados do jogo.
 *
 * Hoje ele grava no localStorage do navegador, que é persistente: os dados
 * continuam lá quando o jogador fecha e abre o jogo de novo, inclusive em um
 * site estático (Render). Não é um banco temporário em memória.
 *
 * Para sincronizar entre dispositivos no futuro, basta trocar as funções
 * read()/write() por chamadas a uma API (por exemplo Supabase ou uma API com
 * Postgres). Todo o resto do jogo fala apenas com P2M.db.
 */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});

  const DB_KEY = 'agachurisso.db.v1';
  const LEGACY_KEY = 'florauna.save.v1';
  // Regiões que já aparecem abertas na arte do mapa (sem cadeado).
  const DEFAULT_UNLOCKED = ['cidade-tecnologica', 'ponte-agachurical', 'casas-antigas', 'templo'];

  function uid() {
    return 'p_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function emptyDb() {
    return {
      version: 2,
      activePlayerId: null,
      players: {},
      unlockedRegions: DEFAULT_UNLOCKED.slice(),
      flags: {},
    };
  }

  function safeParse(raw) {
    try {
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  /** Importa o formato antigo (um único perfil) sem perder progresso. */
  function fromLegacy(legacy) {
    const db = emptyDb();
    if (!legacy) return db;

    if (Array.isArray(legacy.unlockedRegions) && legacy.unlockedRegions.length) {
      db.unlockedRegions = legacy.unlockedRegions.filter((id) => typeof id === 'string');
    }
    if (legacy.flags && typeof legacy.flags === 'object') db.flags = legacy.flags;

    const profile = legacy.profile;
    if (profile && typeof profile.nickname === 'string' && profile.look) {
      const player = normalizePlayer({
        nickname: profile.nickname,
        look: profile.look,
      });
      db.players[player.id] = player;
      db.activePlayerId = player.id;
    }
    return db;
  }

  /** Garante que um jogador salvo tenha todos os campos esperados. */
  function normalizePlayer(raw) {
    const hasLook = raw && raw.look && typeof raw.look === 'object';
    const look = Object.assign(
      { fur: 0, ear: 'floppy', accessory: 'scarf', accessoryColor: 0x35e0c4 },
      hasLook ? raw.look : {},
    );

    const nickname = typeof raw.nickname === 'string' ? raw.nickname.trim().slice(0, 14) : 'Explorador';
    const colors = Object.assign(
      { fur: look.fur, accessory: look.accessoryColor },
      raw.colors && typeof raw.colors === 'object' ? raw.colors : {},
    );
    const appearance = Object.assign(
      { ear: look.ear, accessory: look.accessory },
      raw.appearance && typeof raw.appearance === 'object' ? raw.appearance : {},
    );

    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : uid(),
      nickname: nickname || 'Explorador',
      raceId: typeof raw.raceId === 'string' ? raw.raceId : 'do-reino',
      level: Number.isFinite(raw.level) && raw.level > 0 ? Math.round(raw.level) : 1,
      look: {
        fur: Math.max(0, Math.min(7, Number(colors.fur) || 0)),
        ear: appearance.ear || 'floppy',
        accessory: appearance.accessory || 'scarf',
        accessoryColor: Number(colors.accessory) || 0x35e0c4,
      },
      colors,
      appearance,
      createdAt: raw.createdAt || Date.now(),
      updatedAt: raw.updatedAt || Date.now(),
    };
  }

  function read() {
    let db = safeParse(global.localStorage.getItem(DB_KEY));
    if (!db || typeof db !== 'object') {
      db = fromLegacy(safeParse(global.localStorage.getItem(LEGACY_KEY)));
      write(db);
    }
    db.players = db.players && typeof db.players === 'object' ? db.players : {};
    // Mantém as regiões iniciais abertas mesmo em saves antigos: a arte do
    // mapa já as mostra sem cadeado.
    const savedUnlocked = Array.isArray(db.unlockedRegions)
      ? db.unlockedRegions.filter((id) => typeof id === 'string')
      : [];
    db.unlockedRegions = Array.from(new Set(DEFAULT_UNLOCKED.concat(savedUnlocked)));
    db.flags = db.flags && typeof db.flags === 'object' ? db.flags : {};

    // Normaliza todos os jogadores ao ler (migrações futuras entram aqui).
    for (const id of Object.keys(db.players)) {
      db.players[id] = normalizePlayer(db.players[id] || {});
    }
    if (db.activePlayerId && !db.players[db.activePlayerId]) db.activePlayerId = null;
    return db;
  }

  function write(db) {
    try {
      global.localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (err) {
      /* armazenamento indisponível: o jogo segue apenas em memória */
    }
    return db;
  }

  function getActivePlayer() {
    const db = read();
    return db.activePlayerId ? db.players[db.activePlayerId] || null : null;
  }

  function savePlayer(player) {
    const db = read();
    const normalized = normalizePlayer(Object.assign({}, player, { updatedAt: Date.now() }));
    if (db.players[normalized.id]) {
      normalized.createdAt = db.players[normalized.id].createdAt || normalized.createdAt;
    }
    db.players[normalized.id] = normalized;
    db.activePlayerId = normalized.id;
    write(db);
    return normalized;
  }

  function setActivePlayer(id) {
    const db = read();
    if (db.players[id]) {
      db.activePlayerId = id;
      write(db);
    }
    return db.players[id] || null;
  }

  function listPlayers() {
    const db = read();
    return Object.keys(db.players).map((id) => db.players[id]);
  }

  function getProgress() {
    const db = read();
    return { unlockedRegions: db.unlockedRegions, flags: db.flags };
  }

  function updateProgress(mutate) {
    const db = read();
    mutate(db);
    write(db);
    return db;
  }

  function clearAll() {
    write(emptyDb());
  }

  P2M.db = {
    DB_KEY,
    LEGACY_KEY,
    emptyDb,
    read,
    write,
    getActivePlayer,
    savePlayer,
    setActivePlayer,
    listPlayers,
    getProgress,
    updateProgress,
    clearAll,
    normalizePlayer,
    newId: uid,
  };
})(window);
