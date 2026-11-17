export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 640;

export const FONT = '"PT Mono", "Menlo", "Consolas", "DejaVu Sans Mono", monospace';

export const COLORS = {
  background: 0x05070d,
  panel: 0x0f1424,
  panelBorder: 0x2a3553,
  text: '#c9d3e6',
  muted: '#6f7c99',
  warm: '#ffd25a',
  warmHex: 0xffd25a,
  green: '#4fdc7a',
  greenHex: 0x4fdc7a,
  red: '#ff5a5a',
  redHex: 0xff5a5a,
  cyan: '#4ec3e0',
};

export const textStyle = (overrides = {}) => ({
  fontFamily: FONT,
  fontSize: '18px',
  color: COLORS.text,
  ...overrides,
});
