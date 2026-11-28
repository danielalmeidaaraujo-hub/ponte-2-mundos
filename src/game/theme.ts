/**
 * Identidade visual central do protótipo.
 * Cores, fontes e o título provisório ficam aqui para facilitar ajustes futuros.
 */

export const GAME_WIDTH = 1600;
export const GAME_HEIGHT = 900;

/** TÍTULO PROVISÓRIO: aguardando a definição do nome oficial do jogo. */
export const GAME_TITLE = 'FLORAUNA';
export const GAME_TAGLINE = 'Protótipo jogável · Etapa 1';

export const FONT_TITLE = '"Baloo 2", "Trebuchet MS", system-ui, sans-serif';
export const FONT_BODY = '"Nunito", "Segoe UI", system-ui, sans-serif';

export const PALETTE = {
  ink: 0x06101a,
  night: 0x081a28,
  deep: 0x0b2233,
  slate: 0x123243,
  slateLight: 0x1c4a5e,
  line: 0x2c5a70,
  mist: 0xa7c4d0,
  ivory: 0xf2f8f6,
  teal: 0x35e0c4,
  tealDeep: 0x1b9e93,
  tealSoft: 0x8df6e2,
  gold: 0xffc857,
  goldSoft: 0xffe6a6,
  orchid: 0xb96bff,
  orchidSoft: 0xe0b3ff,
  magma: 0xff5a3c,
  magmaSoft: 0xffa15c,
  moss: 0x3f8f6b,
  ice: 0x9fe8ff,
  lotus: 0xff8fd1,
  sand: 0xd9b98a,
} as const;

export function toHex(color: number): string {
  return '#' + color.toString(16).padStart(6, '0');
}

export function mixColor(a: number, b: number, t: number): number {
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

export function lighten(color: number, t: number): number {
  return mixColor(color, 0xffffff, t);
}

export function darken(color: number, t: number): number {
  return mixColor(color, 0x000000, t);
}

type TextStyle = Phaser.Types.GameObjects.Text.TextStyle;

export function textStyle(size: number, color: number = PALETTE.ivory, extra: Partial<TextStyle> = {}): TextStyle {
  return {
    fontFamily: FONT_BODY,
    fontSize: `${size}px`,
    color: toHex(color),
    ...extra,
  };
}

export function titleStyle(size: number, color: number = PALETTE.ivory, extra: Partial<TextStyle> = {}): TextStyle {
  return {
    fontFamily: FONT_TITLE,
    fontStyle: 'bold',
    fontSize: `${size}px`,
    color: toHex(color),
    ...extra,
  };
}

export const SCENES = {
  boot: 'Boot',
  menu: 'Menu',
  character: 'Character',
  map: 'Map',
  region: 'Region',
  bridge: 'Bridge',
} as const;
