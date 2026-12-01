/* Ferramentas de desenvolvimento. */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});

  /**
   * Regiões liberadas apenas para desenvolvimento. A progressão normal usa
   * `unlockRegion` (por exemplo, vencer a fase da Cidade abre a Ponte).
   */
  P2M.dev = {
    DEV_UNLOCKED_REGIONS: [],
  };
})(window);
