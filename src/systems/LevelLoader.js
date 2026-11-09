const POINT_TYPES = ['player', 'exit', 'panel', 'fuse', 'battery', 'key', 'door', 'puddle'];

const objectType = (object) => object.type || object.class || object.name;

function readProperties(object) {
  return Object.fromEntries((object.properties ?? []).map(({ name, value }) => [name, value]));
}

function findLayer(tiled, name) {
  const layer = tiled.layers.find((candidate) => candidate.name === name);
  if (!layer) throw new Error(`Level is missing layer "${name}"`);
  return layer;
}

export function loadLevel(tiled) {
  const { width, height, tilewidth: tileSize } = tiled;
  const properties = readProperties(tiled);
  const wallsLayer = findLayer(tiled, 'walls');
  const walls = Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => wallsLayer.data[y * width + x] !== 0),
  );

  const grouped = Object.fromEntries(POINT_TYPES.map((type) => [type, []]));
  const rats = [];
  for (const object of findLayer(tiled, 'objects').objects) {
    const type = objectType(object);
    if (type === 'rat') {
      const route = (object.polyline ?? [{ x: 0, y: 0 }]).map((p) => ({ x: object.x + p.x, y: object.y + p.y }));
      rats.push({ id: object.id, x: object.x, y: object.y, route });
      continue;
    }
    if (!grouped[type]) continue;
    grouped[type].push({ id: object.id, x: object.x, y: object.y, ...readProperties(object) });
  }

  const sections = new Map();
  for (const object of findLayer(tiled, 'sections').objects) {
    const rects = sections.get(object.name) ?? [];
    rects.push({ x: object.x, y: object.y, width: object.width, height: object.height });
    sections.set(object.name, rects);
  }

  const [player] = grouped.player;
  const [exit] = grouped.exit;
  if (!player) throw new Error('Level is missing a player start');
  if (!exit) throw new Error('Level is missing an exit');

  const tileAt = (px, py) => ({ tx: Math.floor(px / tileSize), ty: Math.floor(py / tileSize) });
  const isWallTile = (tx, ty) => tx < 0 || ty < 0 || tx >= width || ty >= height || walls[ty][tx];
  const isWallAt = (px, py) => {
    const { tx, ty } = tileAt(px, py);
    return isWallTile(tx, ty);
  };

  return {
    id: properties.id,
    name: properties.name,
    width,
    height,
    tileSize,
    widthInPixels: width * tileSize,
    heightInPixels: height * tileSize,
    walls,
    player,
    exit,
    panels: grouped.panel,
    fuses: grouped.fuse,
    batteries: grouped.battery,
    keys: grouped.key,
    doors: grouped.door,
    puddles: grouped.puddle,
    rats,
    sections,
    tileAt,
    isWallTile,
    isWallAt,
  };
}
