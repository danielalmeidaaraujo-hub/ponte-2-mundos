/* Perfil do jogador e progresso: fala com o repositório P2M.db. */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const PALETTE = P2M.theme.PALETTE;

  function defaultLook() {
    return {
      fur: 0,
      ear: 'floppy',
      accessory: 'scarf',
      accessoryColor: PALETTE.teal,
    };
  }

  function defaultPlayer() {
    return P2M.db.normalizePlayer({
      nickname: 'Explorador',
      raceId: 'do-reino',
      level: 1,
      look: defaultLook(),
    });
  }

  /** Visão usada pelas telas: perfil ativo + progresso. */
  function getSave() {
    const player = P2M.db.getActivePlayer();
    const progress = P2M.db.getProgress();
    return {
      version: 2,
      profile: player,
      unlockedRegions: progress.unlockedRegions,
      flags: progress.flags,
    };
  }

  function getProfile() {
    return P2M.db.getActivePlayer();
  }

  function hasProfile() {
    return !!P2M.db.getActivePlayer();
  }

  /** Grava (ou atualiza) o jogador ativo. Mantém id, createdAt e nível. */
  function saveProfile(profile) {
    const current = P2M.db.getActivePlayer();
    const merged = Object.assign({}, current || {}, profile);
    if (!merged.id) merged.id = P2M.db.newId();
    if (!merged.level) merged.level = 1;

    const look = Object.assign(defaultLook(), merged.look || {});
    merged.look = look;
    merged.colors = Object.assign({ fur: look.fur, accessory: look.accessoryColor }, merged.colors || {});
    merged.appearance = Object.assign(
      { ear: look.ear, accessory: look.accessory },
      merged.appearance || {},
    );
    merged.nickname = String(merged.nickname || 'Explorador').trim().slice(0, 14) || 'Explorador';

    return P2M.db.savePlayer(merged);
  }

  function setLevel(level) {
    const player = P2M.db.getActivePlayer();
    if (!player) return null;
    const next = Math.max(1, Math.round(Number(level) || 1));
    return P2M.db.savePlayer(Object.assign({}, player, { level: next }));
  }

  function addLevel(amount) {
    const player = P2M.db.getActivePlayer();
    if (!player) return null;
    return setLevel((player.level || 1) + (Number(amount) || 1));
  }

  /**
   * As regiões liberadas no próprio progresso continuam valendo para todos os
   * jogadores deste dispositivo — é o progresso da aventura, não do personagem.
   */
  function isRegionUnlocked(regionId) {
    return (
      getSave().unlockedRegions.indexOf(regionId) >= 0 ||
      P2M.dev.DEV_UNLOCKED_REGIONS.indexOf(regionId) >= 0
    );
  }

  function unlockRegion(regionId) {
    P2M.db.updateProgress((db) => {
      if (db.unlockedRegions.indexOf(regionId) < 0) db.unlockedRegions.push(regionId);
    });
  }

  function resetProgress() {
    P2M.db.clearAll();
  }

  function getFlag(name) {
    return !!getSave().flags[name];
  }

  function setFlag(name, value) {
    P2M.db.updateProgress((db) => {
      db.flags[name] = !!value;
    });
  }

  P2M.state = {
    defaultLook,
    defaultPlayer,
    getSave,
    getProfile,
    hasProfile,
    saveProfile,
    setLevel,
    addLevel,
    isRegionUnlocked,
    unlockRegion,
    resetProgress,
    getFlag,
    setFlag,
  };
})(window);
