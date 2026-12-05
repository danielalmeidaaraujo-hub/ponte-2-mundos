/*
 * Catálogo de personagem.
 *
 * Tudo o que o jogador pode escolher fica reunido aqui. Para adicionar uma
 * nova raça, uma nova cor ou uma nova aparência basta acrescentar um item nas
 * listas abaixo — a tela de criação lê estas listas automaticamente.
 */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const PALETTE = P2M.theme.PALETTE;
  const { FUR_OPTIONS, EARS, ACCESSORIES, ACCESSORY_COLORS } = P2M.art;

  /** Raças: cada uma sugere pelagem e orelhas, mas o jogador pode mudar. */
  const RACES = [
    {
      id: 'do-reino',
      name: 'Cão do Reino',
      blurb: 'Passeia entre os mercados da Cidade Tecnológica.',
      fur: 0,
      ear: 'floppy',
      accent: PALETTE.teal,
    },
    {
      id: 'das-nuvens',
      name: 'Cão das Nuvens',
      blurb: 'Dizem que nasceu nas ilhas flutuantes do norte.',
      fur: 4,
      ear: 'pointy',
      accent: PALETTE.ice,
    },
    {
      id: 'da-brasa',
      name: 'Cão da Brasa',
      blurb: 'Guarda histórias antigas perto do Vulcão.',
      fur: 5,
      ear: 'folded',
      accent: PALETTE.magmaSoft,
    },
  ];

  /** Cores de pelagem disponíveis na etapa "cores". */
  const COLORS = FUR_OPTIONS;

  function getRace(id) {
    return RACES.find((race) => race.id === id) || RACES[0];
  }

  /** Deixa qualquer combinação escolhida dentro das opções válidas. */
  function normalizeLook(look) {
    const source = look || {};
    const fur = Number.isInteger(source.fur) ? source.fur : 0;
    const earId = EARS.some((ear) => ear.id === source.ear) ? source.ear : EARS[0].id;
    const accessoryId = ACCESSORIES.some((item) => item.id === source.accessory)
      ? source.accessory
      : ACCESSORIES[0].id;
    const accessoryColor =
      ACCESSORY_COLORS.indexOf(source.accessoryColor) >= 0
        ? source.accessoryColor
        : ACCESSORY_COLORS[0];

    return {
      fur: Math.max(0, Math.min(FUR_OPTIONS.length - 1, fur)),
      ear: earId,
      accessory: accessoryId,
      accessoryColor,
    };
  }

  /** Monta a aparência final a partir das escolhas separadas da tela. */
  function composeLook(selection) {
    const race = getRace(selection.raceId);
    return normalizeLook({
      fur: selection.fur === undefined ? race.fur : selection.fur,
      ear: selection.ear || race.ear,
      accessory: selection.accessory,
      accessoryColor: selection.accessoryColor,
    });
  }

  P2M.characterData = {
    RACES,
    COLORS,
    EARS,
    ACCESSORIES,
    ACCESSORY_COLORS,
    getRace,
    normalizeLook,
    composeLook,
  };
})(window);
