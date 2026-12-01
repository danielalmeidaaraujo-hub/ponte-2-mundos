/* Perfil do jogador e progresso salvo no navegador. */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const PALETTE = P2M.theme.PALETTE;

  const SAVE_KEY = 'florauna.save.v1';
  const DEFAULT_UNLOCKED = ['cidade-tecnologica'];

  function defaultLook() {
    return {
      fur: 0,
      ear: 'floppy',
      accessory: 'scarf',
      accessoryColor: PALETTE.teal,
    };
  }

  function freshSave() {
    return { version: 1, profile: null, unlockedRegions: DEFAULT_UNLOCKED.slice(), flags: {} };
  }

  function readStorage() {
    try {
      const raw = global.localStorage.getItem(SAVE_KEY);
      if (!raw) return freshSave();
      const parsed = JSON.parse(raw) || {};
      const profile = parsed.profile;
      const validProfile =
        profile && typeof profile.nickname === 'string' && profile.look
          ? { nickname: profile.nickname, look: Object.assign(defaultLook(), profile.look) }
          : null;

      return {
        version: 1,
        profile: validProfile,
        unlockedRegions:
          Array.isArray(parsed.unlockedRegions) && parsed.unlockedRegions.length
            ? parsed.unlockedRegions.filter((id) => typeof id === 'string')
            : DEFAULT_UNLOCKED.slice(),
        flags: parsed.flags && typeof parsed.flags === 'object' ? parsed.flags : {},
      };
    } catch (err) {
      return freshSave();
    }
  }

  let cache = null;

  function getSave() {
    if (!cache) cache = readStorage();
    return cache;
  }

  function persist() {
    if (!cache) return;
    try {
      global.localStorage.setItem(SAVE_KEY, JSON.stringify(cache));
    } catch (err) {
      /* armazenamento indisponível: o jogo continua apenas em memória */
    }
  }

  function saveProfile(profile) {
    const data = getSave();
    data.profile = profile;
    persist();
  }

  function isRegionUnlocked(regionId) {
    return (
      getSave().unlockedRegions.indexOf(regionId) >= 0 ||
      P2M.dev.DEV_UNLOCKED_REGIONS.indexOf(regionId) >= 0
    );
  }

  function unlockRegion(regionId) {
    const data = getSave();
    if (data.unlockedRegions.indexOf(regionId) < 0) {
      data.unlockedRegions.push(regionId);
      persist();
    }
  }

  function resetProgress() {
    cache = freshSave();
    persist();
  }

  function getFlag(name) {
    return !!getSave().flags[name];
  }

  function setFlag(name, value) {
    const data = getSave();
    data.flags[name] = !!value;
    persist();
  }

  P2M.state = {
    defaultLook,
    getSave,
    saveProfile,
    isRegionUnlocked,
    unlockRegion,
    resetProgress,
    getFlag,
    setFlag,
  };
})(window);
