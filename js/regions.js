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
      map: { x: 262, y: 504, w: 284, h: 53 },
      accent: PALETTE.teal,
      lockedLine: 'Esta é a sua casa. A Cidade Tecnológica está sempre aberta para você.',
    },
    {
      id: 'ponte-agachurical',
      name: 'Ponte Agachurisso',
      short: 'Ponte Agachurisso',
      kind: 'region',
      summary:
        'A grande ligação entre a Cidade Tecnológica e as Casas Antigas, com seis fases principais. Acontecimentos de um lado da ponte podem provocar consequências no outro.',
      map: { x: 737, y: 476, w: 182, h: 84 },
      accent: PALETTE.gold,
      lockedLine: 'A Ponte Agachurisso está logo ali. Termine os preparos na Cidade Tecnológica e ela se abre.',
    },
    {
      id: 'casas-antigas',
      name: 'Casas Antigas',
      short: 'Casas Antigas',
      kind: 'region',
      summary:
        'Do outro lado da ponte. Casas de pedra, escadarias e o caminho que leva ao Templo da Grécia Antiga.',
      map: { x: 1098, y: 581, w: 222, h: 44 },
      accent: PALETTE.sand,
      lockedLine: 'As Casas Antigas ficam do outro lado da ponte. Atravesse a Ponte Agachurisso primeiro.',
    },
    {
      id: 'templo',
      name: 'Templo',
      short: 'Templo',
      kind: 'region',
      summary:
        'O templo antigo no alto das escadarias. Guarda parte da história da Grécia Antiga e será palco de acontecimentos importantes.',
      map: { x: 1400, y: 394, w: 168, h: 43 },
      accent: PALETTE.goldSoft,
      lockedLine: 'O Templo ainda está fechado para visitantes. Continue a jornada e volte quando a poeira baixar.',
    },
    {
      id: 'pantano',
      name: 'Pântano',
      short: 'Pântano',
      kind: 'region',
      summary:
        'Vegetação densa, névoa esverdeada e cogumelos luminosos. No fim do caminho, uma pequena vila escondida guarda uma Lótus que nasce em um altar.',
      map: { x: 1480, y: 636, w: 146, h: 38 },
      accent: PALETTE.moss,
      lockedLine: 'O Pântano está com névoa demais hoje. Siga a estrada principal e ele abre quando você estiver pronto.',
    },
    {
      id: 'terra-dos-sonhos',
      name: 'Terra dos Sonhos',
      short: 'Terra dos Sonhos',
      kind: 'region',
      summary:
        'Uma região suspensa entre nuvens e estrelas, onde os sonhos do reino se misturam com a paisagem.',
      map: { x: 258, y: 732, w: 201, h: 43 },
      accent: PALETTE.orchidSoft,
      lockedLine: 'Terra dos Sonhos? Só entra quem já viveu aventuras suficientes. Continue e o sonho te espera.',
    },
    {
      id: 'lago',
      name: 'Lago Sagrado',
      short: 'Lago Sagrado',
      kind: 'region',
      summary:
        'Águas calmas e profundas, cercadas por pedras e vegetação. A névoa do reino termina aqui.',
      map: { x: 1053, y: 281, w: 160, h: 39 },
      accent: PALETTE.ice,
      lockedLine: 'O Lago ainda está calmo demais para você. Continue a jornada — a água vai ficar mais interessante.',
    },
    {
      id: 'picos-congelados',
      name: 'Picos Congelados',
      short: 'Picos Congelados',
      kind: 'region',
      summary:
        'Montanhas cobertas de neve e gelo. No meio delas acontece o evento especial do Rio de Lótus.',
      map: { x: 826, y: 180, w: 227, h: 37 },
      accent: PALETTE.ice,
      lockedLine: 'Os Picos Congelados estão fechados por causa do gelo. Volte com mais história para contar.',
    },
    {
      id: 'rio-lotus',
      name: 'Rio de Lótus',
      short: 'Rio de Lótus',
      kind: 'event',
      summary:
        'Evento especial localizado no meio dos Picos Congelados. Não é uma região comum da progressão.',
      map: { x: 507, y: 211, w: 187, h: 39 },
      accent: PALETTE.lotus,
      lockedLine: 'O Rio de Lótus é um acontecimento especial. Ele aparece quando a jornada pedir.',
    },
    {
      id: 'vulcao',
      name: 'Vulcão',
      short: 'Vulcão',
      kind: 'region',
      summary:
        'Território ligado aos Carniceiros de Magma, onde acontece o confronto com o chefe gigante e a erupção vulcânica.',
      map: { x: 1299, y: 186, w: 146, h: 39 },
      accent: PALETTE.magma,
      lockedLine: 'O Vulcão está quente demais até para um aventureiro. Continue e a Brasa Oculta vai te levar até lá.',
    },
  ];

  /** Ligações do mapa: cada par desenha um caminho entre duas regiões. */
  const MAP_LINKS = [
    ['cidade-tecnologica', 'ponte-agachurical'],
    ['ponte-agachurical', 'casas-antigas'],
    ['casas-antigas', 'templo'],
    ['casas-antigas', 'pantano'],
    ['pantano', 'terra-dos-sonhos'],
    ['terra-dos-sonhos', 'lago'],
    ['lago', 'picos-congelados'],
    ['picos-congelados', 'rio-lotus'],
    ['picos-congelados', 'vulcao'],
  ];

  function getRegion(id) {
    return REGIONS.find((region) => region.id === id);
  }

  P2M.regions = { REGIONS, MAP_LINKS, getRegion };
})(window);
