export const PALETTE = {
  K: 0x0b0e17,
  N: 0x1b2238,
  n: 0x2a3553,
  G: 0x3d4a6b,
  g: 0x5d6b8c,
  W: 0xc9d3e6,
  Y: 0xffd25a,
  y: 0xc9962e,
  O: 0xe07b2c,
  R: 0xd94848,
  r: 0x8a2a2a,
  L: 0x4fdc7a,
  l: 0x23804a,
  B: 0x3b6fd1,
  b: 0x24427d,
  S: 0xe8b48a,
  s: 0xb07d5a,
  H: 0x6b4a2e,
  C: 0x4ec3e0,
  c: 0x1f6f8f,
  P: 0x9aa0aa,
  p: 0x5e636d,
  k: 0xf2a3b0,
};

const PANEL_EMPTY = [
  '................',
  '..KKKKKKKKKKKK..',
  '..KggggggggggK..',
  '..KgNNNNNNNNgK..',
  '..KgNKKNNKKNgK..',
  '..KgNKKNNKKNgK..',
  '..KgNNNNNNNNgK..',
  '..KgNRRNNNNNgK..',
  '..KgNRRNNNNNgK..',
  '..KgNNNNNNNNgK..',
  '..KgNKKKKKKNgK..',
  '..KgNNNNNNNNgK..',
  '..KggggggggggK..',
  '..KKKKKKKKKKKK..',
  '...KK......KK...',
  '................',
];

const PANEL_FIXED = [
  '................',
  '..KKKKKKKKKKKK..',
  '..KggggggggggK..',
  '..KgNNNNNNNNgK..',
  '..KgNWYNNWYNgK..',
  '..KgNYYNNYYNgK..',
  '..KgNNNNNNNNgK..',
  '..KgNLLNNNNNgK..',
  '..KgNLLNNNNNgK..',
  '..KgNNNNNNNNgK..',
  '..KgNLLLLLLNgK..',
  '..KgNNNNNNNNgK..',
  '..KggggggggggK..',
  '..KKKKKKKKKKKK..',
  '...KK......KK...',
  '................',
];

const FUSE = [
  '................',
  '................',
  '......KKKK......',
  '.....KYYYYK.....',
  '.....KyWWyK.....',
  '.....KGWWGK.....',
  '.....KWWWWK.....',
  '.....KWWWWK.....',
  '.....KWOOWK.....',
  '.....KWWWWK.....',
  '.....KWWWWK.....',
  '.....KGWWGK.....',
  '.....KyWWyK.....',
  '.....KYYYYK.....',
  '......KKKK......',
  '................',
];

const BATTERY = [
  '................',
  '.......KK.......',
  '......KWWK......',
  '.....KKKKKK.....',
  '.....KLLLLK.....',
  '.....KLllLK.....',
  '.....KLLLLK.....',
  '.....KLLLLK.....',
  '.....KNNNNK.....',
  '.....KNYYNK.....',
  '.....KNYNNK.....',
  '.....KNNYNK.....',
  '.....KNYYNK.....',
  '.....KNNNNK.....',
  '.....KKKKKK.....',
  '................',
];

const KEY = [
  '................',
  '................',
  '....KKKK........',
  '...KYYYYK.......',
  '..KYyKKyYK......',
  '..KYK..KYK......',
  '..KYK..KYK......',
  '..KYyKKyYK......',
  '...KYYYYKKKKKK..',
  '....KKKKYYYYYYK.',
  '........KyKyKyK.',
  '........KYKYK.K.',
  '.........K.K....',
  '................',
  '................',
  '................',
];

const DOOR = [
  'KKKKKKKKKKKKKKKK',
  'KHHHHHHHHHHHHHHK',
  'KHyHHHHHHHHHHyHK',
  'KHHHHHHHHHHHHHHK',
  'KHHKKKKKKKKKKHHK',
  'KHHKHHHHHHHHKHHK',
  'KHHKHHHHHHHHKHHK',
  'KHHKHHHHHHYYKHHK',
  'KHHKHHHHHHYKKHHK',
  'KHHKHHHHHHHHKHHK',
  'KHHKHHHHHHHHKHHK',
  'KHHKKKKKKKKKKHHK',
  'KHHHHHHHHHHHHHHK',
  'KHyHHHHHHHHHHyHK',
  'KHHHHHHHHHHHHHHK',
  'KKKKKKKKKKKKKKKK',
];

const EXIT_CLOSED = [
  'KKKKKKKKKKKKKKKK',
  'KGGGGGGGGGGGGGGK',
  'KGNNNNNNNNNNNNGK',
  'KGNKKKKKKKKKKNGK',
  'KGNKRRRRRRRRKNGK',
  'KGNKRWRRRRWRKNGK',
  'KGNKRRWRRWRRKNGK',
  'KGNKRRRWWRRRKNGK',
  'KGNKRRRWWRRRKNGK',
  'KGNKRRWRRWRRKNGK',
  'KGNKRWRRRRWRKNGK',
  'KGNKRRRRRRRRKNGK',
  'KGNKKKKKKKKKKNGK',
  'KGNNNNNNNNNNNNGK',
  'KGGGGGGGGGGGGGGK',
  'KKKKKKKKKKKKKKKK',
];

const EXIT_OPEN = [
  'KKKKKKKKKKKKKKKK',
  'KGGGGGGGGGGGGGGK',
  'KGNNNNNNNNNNNNGK',
  'KGNKKKKKKKKKKNGK',
  'KGNKLLLLLLLLKNGK',
  'KGNKLLLWWLLLKNGK',
  'KGNKLLWWWWLLKNGK',
  'KGNKLWWWWWWLKNGK',
  'KGNKLLLWWLLLKNGK',
  'KGNKLLLWWLLLKNGK',
  'KGNKLLLWWLLLKNGK',
  'KGNKLLLLLLLLKNGK',
  'KGNKKKKKKKKKKNGK',
  'KGNNNNNNNNNNNNGK',
  'KGGGGGGGGGGGGGGK',
  'KKKKKKKKKKKKKKKK',
];

const PUDDLE_A = [
  '................',
  '................',
  '....cccccc......',
  '..ccCCCCCCcc....',
  '.cCCCCCCCCCCcc..',
  '.cCCWCCCCCCCCCc.',
  'cCCCCCCCCCYCCCCc',
  'cCCCCCCCCCCCCCCc',
  'cCCCCCYCCCCCCCc.',
  '.cCCCCCCCCCWCCc.',
  '.ccCCCCCCCCCCc..',
  '...cccCCCCCcc...',
  '......ccccc.....',
  '................',
  '................',
  '................',
];

const PUDDLE_B = [
  '................',
  '................',
  '....cccccc......',
  '..ccCCCCCCcc....',
  '.cCCCCCCYCCCcc..',
  '.cCCCCCCCCCCCCc.',
  'cCCWCCCCCCCCCCCc',
  'cCCCCCCCCCCCYCCc',
  'cCCCCCCCCCCCCCc.',
  '.cCCCYCCCCCCCCc.',
  '.ccCCCCCCCCCCc..',
  '...cccCCCCCcc...',
  '......ccccc.....',
  '................',
  '................',
  '................',
];

const RAT_A = [
  '................',
  '................',
  '................',
  '................',
  '......pppp..kk..',
  '....pPPPPPPpkk..',
  '...pPPPPPPPPPp..',
  'kkpPPPPPPPPPPPK.',
  '..kpPPPPPPPPPPPk',
  '...pPPPPPPPPPp..',
  '....pPPPPPPpkk..',
  '......pppp..kk..',
  '................',
  '................',
  '................',
  '................',
];

const RAT_B = [
  '................',
  '................',
  '................',
  '................',
  '.....pppp...kk..',
  '....pPPPPPPpkk..',
  'k..pPPPPPPPPPp..',
  '.kkpPPPPPPPPPPK.',
  '...pPPPPPPPPPPPk',
  '...pPPPPPPPPPp..',
  '....pPPPPPPpkk..',
  '.......pppp.kk..',
  '................',
  '................',
  '................',
  '................',
];

const LEGS_IDLE = ['....KbbKKbbK....', '....KbbKKbbK....', '....KHHKKHHK....', '....KKK..KKK....'];
const LEGS_LEFT_UP = ['....KbbKKbbK....', '....KHHKKbbK....', '....KKK.KHHK....', '.........KKK....'];
const LEGS_RIGHT_UP = ['....KbbKKbbK....', '....KbbKKHHK....', '....KHHK.KKK....', '....KKK.........'];

const PLAYER_DOWN_TOP = [
  '................',
  '.....KKKKKK.....',
  '....KHHHHHHK....',
  '....KHHHHHHK....',
  '....KSSSSSSK....',
  '....KSKSSKSK....',
  '....KSSSSSSK....',
  '...KKBBBBBBKK...',
  '..KBBBBYYBBBBK..',
  '..KSBBBBBBBBSK..',
  '..KSBYYYYYYBSK..',
  '...KbBBBBBBbK...',
];

const PLAYER_UP_TOP = [
  '................',
  '.....KKKKKK.....',
  '....KHHHHHHK....',
  '....KHHHHHHK....',
  '....KHHHHHHK....',
  '....KHHHHHHK....',
  '....KsHHHHsK....',
  '...KKBBBBBBKK...',
  '..KBBBBBBBBBBK..',
  '..KSBYYYYYYBSK..',
  '..KSBBBBBBBBSK..',
  '...KbBBBBBBbK...',
];

const PLAYER_SIDE_TOP = [
  '................',
  '.....KKKKK......',
  '....KHHHHHK.....',
  '....KHHHHSSK....',
  '....KHHSSSSK....',
  '....KHSSSKSK....',
  '.....KSSSSK.....',
  '....KBBBBBK.....',
  '...KBBBBYBBK....',
  '...KBBBBBSSYK...',
  '...KBYYYYBKK....',
  '....KbBBBbK.....',
];

const SIDE_LEGS_IDLE = ['.....KbbbK......', '.....KbbbK......', '.....KHHHK......', '.....KKKK.......'];
const SIDE_LEGS_A = ['....KbbKbbK.....', '...KbbK.KbbK....', '...KHHK.KHHK....', '...KKK...KKK....'];
const SIDE_LEGS_B = ['.....KbbbK......', '....KbbKbK......', '....KHHKHHK.....', '....KKK.KKK.....'];

const mirror = (grid) => grid.map((row) => [...row].reverse().join(''));

const downFrames = [LEGS_IDLE, LEGS_LEFT_UP, LEGS_RIGHT_UP].map((legs) => [...PLAYER_DOWN_TOP, ...legs]);
const upFrames = [LEGS_IDLE, LEGS_RIGHT_UP, LEGS_LEFT_UP].map((legs) => [...PLAYER_UP_TOP, ...legs]);
const rightFrames = [SIDE_LEGS_IDLE, SIDE_LEGS_A, SIDE_LEGS_B].map((legs) => [...PLAYER_SIDE_TOP, ...legs]);
const leftFrames = rightFrames.map(mirror);

export const SPRITE_FRAMES = [
  PANEL_EMPTY,
  PANEL_FIXED,
  FUSE,
  BATTERY,
  KEY,
  DOOR,
  EXIT_CLOSED,
  EXIT_OPEN,
  PUDDLE_A,
  PUDDLE_B,
  RAT_A,
  RAT_B,
  ...downFrames,
  ...leftFrames,
  ...rightFrames,
  ...upFrames,
];

const hash = (x, y, seed) => {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

const concrete = (x, y) => {
  const v = hash(x, y, 1);
  if (v < 0.12) return 0x242a3a;
  if (v > 0.9) return 0x363e56;
  if ((x + y * 3) % 23 === 0 && hash(x, y, 7) > 0.5) return 0x1f2433;
  return 0x2c3347;
};

const linoleum = (x, y) => {
  const checker = (Math.floor(x / 8) + Math.floor(y / 8)) % 2 === 0;
  const v = hash(x, y, 2);
  if (v > 0.93) return checker ? 0x4a4258 : 0x3d364a;
  return checker ? 0x433b51 : 0x383145;
};

const parquet = (x, y) => {
  const row = Math.floor(y / 4);
  const offset = row % 2 === 0 ? 0 : 6;
  if (y % 4 === 3) return 0x2f241c;
  if ((x + offset) % 12 === 0) return 0x2f241c;
  const v = hash(x, row, 3);
  return v > 0.5 ? 0x4c3a2b : 0x553f2e;
};

const wetTiles = (x, y) => {
  if (x % 8 === 0 || y % 8 === 0) return 0x1a2a37;
  const v = hash(x, y, 4);
  if (v > 0.92) return 0x3a6078;
  return 0x24394b;
};

const roof = (x, y) => {
  const v = hash(x, y, 5);
  if (v < 0.15) return 0x2b2b33;
  if (v > 0.88) return 0x4a4a55;
  return 0x3a3a44;
};

const wallFace = (x, y) => {
  if (y < 3) return 0x6a5a70;
  if (y === 3) return 0x2e2633;
  const brickRow = Math.floor((y - 4) / 4);
  const offset = brickRow % 2 === 0 ? 0 : 4;
  if ((y - 4) % 4 === 3) return 0x2e2633;
  if ((x + offset) % 8 === 7) return 0x2e2633;
  return hash(x, brickRow, 6) > 0.5 ? 0x4b3f4f : 0x524455;
};

const wallTop = (x, y) => {
  if (x === 0 || y === 0 || x === 15 || y === 15) return 0x1d2130;
  return hash(x, y, 8) > 0.94 ? 0x1d2130 : 0x151925;
};

export const TILE_NAMES = ['concrete', 'linoleum', 'parquet', 'wet', 'roof', 'wallFace', 'wallTop'];

export const TILE_PAINTERS = [concrete, linoleum, parquet, wetTiles, roof, wallFace, wallTop];
