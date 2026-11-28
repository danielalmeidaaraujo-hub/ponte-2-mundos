import Phaser from 'phaser';
import './styles.css';
import { GAME_HEIGHT, GAME_WIDTH } from './game/theme';
import { BootScene } from './game/scenes/BootScene';
import { MenuScene } from './game/scenes/MenuScene';
import { CharacterScene } from './game/scenes/CharacterScene';
import { MapScene } from './game/scenes/MapScene';
import { RegionScene } from './game/scenes/RegionScene';
import { BridgeScene } from './game/scenes/BridgeScene';

async function start(): Promise<void> {
  // Espera as fontes da interface para o texto do canvas nascer com a métrica certa.
  try {
    await document.fonts.ready;
  } catch {
    /* segue com as fontes de sistema */
  }

  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'app',
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#06101a',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
      antialias: true,
      powerPreference: 'high-performance',
    },
    input: {
      activePointers: 3,
    },
    scene: [BootScene, MenuScene, CharacterScene, MapScene, RegionScene, BridgeScene],
  });
}

void start();
