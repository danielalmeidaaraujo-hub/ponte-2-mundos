/* Regiões do reino, caminho do mapa e textos do documento de design. */
(function (global) {
  'use strict';

  const P2M = (global.P2M = global.P2M || {});
  const PALETTE = P2M.theme.PALETTE;

  const REGIONS = [
    {
      id: 'cidade-tecnologica',
      name: 'Cidade Tecnológica',
      short: 'Cidade Tecnológica',
      kind: 'region',
      summary:
        'Onde a jornada começa. É aqui que o jogador aprende as mecânicas e desenvolve suas primeiras Floraunas.',
      map: { x: 300, y: 700 },
      accent: PALETTE.teal,
    },
    {
      id: 'ponte-agachurisso',
      name: 'Ponte Agaxurisal',
      short: 'Ponte Agaxurisal',
      kind: 'region',
      summary:
        'Região importante da progressão, com seis fases principais. Acontecimentos de um lado da ponte podem provocar consequências no outro.',
      map: { x: 520, y: 610 },
      accent: PALETTE.gold,
    },
    {
      id: 'construcoes-antigas',
      name: 'Construções Antigas',
      short: 'Construções Antigas',
      kind: 'region',
      summary:
        'Região inspirada na Grécia Antiga, com as casas antigas, as escadarias e o templo.',
      map: { x: 720, y: 520 },
      accent: PALETTE.sand,
    },
    {
      id: 'pantano',
      name: 'Pântano',
      short: 'Pântano',
      kind: 'region',
      summary:
        'Vegetação densa, névoa esverdeada e cogumelos luminosos. No fim do caminho, uma pequena vila escondida guarda uma Lótus que nasce em um altar.',
      map: { x: 540, y: 380 },
      accent: PALETTE.moss,
    },
    {
      id: 'lago-sagrado',
      name: 'Lago Sagrado',
      short: 'Lago Sagrado',
      kind: 'region',
      summary:
        'Uma das regiões planejadas do reino. Os detalhes serão revelados conforme a história avançar.',
      map: { x: 800, y: 300 },
      accent: PALETTE.ice,
    },
    {
      id: 'montanhas-congeladas',
      name: 'Montanhas Congeladas',
      short: 'Montanhas Congeladas',
      kind: 'region',
      summary:
        'Montanhas e picos congelados. No meio delas acontece o evento especial do Rio de Lótus.',
      map: { x: 1030, y: 360 },
      accent: PALETTE.ice,
    },
    {
      id: 'rio-lotus',
      name: 'Rio de Lótus',
      short: 'Rio de Lótus',
      kind: 'event',
      summary:
        'Evento especial localizado no meio das montanhas. Não é uma região comum da progressão.',
      map: { x: 1180, y: 250 },
      accent: PALETTE.lotus,
    },
    {
      id: 'regiao-vulcanica',
      name: 'Região Vulcânica',
      short: 'Região Vulcânica',
      kind: 'region',
      summary:
        'Território ligado aos Carniceiros de Magma, onde acontece o confronto com o chefe gigante e a erupção vulcânica.',
      map: { x: 1300, y: 560 },
      accent: PALETTE.magma,
    },
  ];

  const MAP_ROUTE = [
    'cidade-tecnologica',
    'ponte-agachurisso',
    'construcoes-antigas',
    'pantano',
    'lago-sagrado',
    'montanhas-congeladas',
    'regiao-vulcanica',
  ];

  const MAP_BRANCH = ['montanhas-congeladas', 'rio-lotus'];

  function getRegion(id) {
    return REGIONS.find((region) => region.id === id);
  }

  P2M.regions = { REGIONS, MAP_ROUTE, MAP_BRANCH, getRegion };
})(window);
