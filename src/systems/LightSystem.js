import Phaser from 'phaser';
import { castCone, degToRad, pointInPolygon } from './lightGeometry.js';

const DARKNESS_COLOR = 0x03040a;
const DIM_ALPHA = 0.55;
const WARM_COLOR = 0xffd25a;
const WARM_ALPHA = 0.07;
const SECTION_TINT = 0x4fdc7a;
const SECTION_TINT_ALPHA = 0.035;
const DEPTH_GLOW = 40;
const DEPTH_DARKNESS = 100;
const PENUMBRA_ANGLE = degToRad(4);

export class LightSystem {
  constructor({ scene, level, config }) {
    this.scene = scene;
    this.config = config;
    this.isBlocked = (x, y) => level.isWallAt(x, y);
    this.litRects = [];
    this.cone = [];

    const { widthInPixels: w, heightInPixels: h } = level;
    this.innerShape = scene.make.graphics({}, false);
    this.outerShape = scene.make.graphics({}, false);

    const innerMask = this.innerShape.createGeometryMask();
    innerMask.setInvertAlpha(true);
    const outerMask = this.outerShape.createGeometryMask();
    outerMask.setInvertAlpha(true);

    this.dim = scene.add.rectangle(w / 2, h / 2, w + 400, h + 400, DARKNESS_COLOR, DIM_ALPHA).setDepth(DEPTH_DARKNESS);
    this.dim.setMask(innerMask);
    this.dark = scene.add.rectangle(w / 2, h / 2, w + 400, h + 400, DARKNESS_COLOR, 1).setDepth(DEPTH_DARKNESS + 1);
    this.dark.setMask(outerMask);

    this.glow = scene.add.graphics().setDepth(DEPTH_GLOW).setBlendMode(Phaser.BlendModes.ADD);
    this.sectionTint = scene.add.graphics().setDepth(DEPTH_GLOW - 1).setBlendMode(Phaser.BlendModes.ADD);
  }

  addLitRects(rects) {
    this.litRects.push(...rects);
    this.sectionTint.fillStyle(SECTION_TINT, SECTION_TINT_ALPHA);
    rects.forEach((r) => this.sectionTint.fillRect(r.x, r.y, r.width, r.height));
  }

  isInCone(point) {
    return this.cone.length > 2 && pointInPolygon(point, this.cone);
  }

  update({ origin, angle, isOn, isFlickering }) {
    const { ambientRadius, coneLength, coneAngle, coneRays, penumbra } = this.config;
    const halfAngle = degToRad(coneAngle / 2);

    this.cone = isOn
      ? castCone({ origin, angle, halfAngle, length: coneLength, rays: coneRays, isBlocked: this.isBlocked })
      : [];
    const isConeVisible = isOn && !isFlickering;
    const outerCone = isConeVisible
      ? castCone({
          origin,
          angle,
          halfAngle: halfAngle + PENUMBRA_ANGLE,
          length: coneLength + penumbra,
          rays: coneRays,
          isBlocked: this.isBlocked,
        })
      : [];

    this.drawShape(this.innerShape, { origin, radius: ambientRadius, cone: isConeVisible ? this.cone : [] });
    this.drawShape(this.outerShape, { origin, radius: ambientRadius + penumbra, cone: outerCone });

    this.glow.clear();
    if (isConeVisible) {
      this.glow.fillStyle(WARM_COLOR, WARM_ALPHA);
      this.glow.fillPoints(this.cone, true);
    }
    this.glow.fillStyle(WARM_COLOR, WARM_ALPHA * 0.6);
    this.glow.fillCircle(origin.x, origin.y, ambientRadius);
  }

  drawShape(graphics, { origin, radius, cone }) {
    graphics.clear();
    graphics.fillStyle(0xffffff, 1);
    graphics.fillCircle(origin.x, origin.y, radius);
    if (cone.length > 2) graphics.fillPoints(cone, true);
    this.litRects.forEach((r) => graphics.fillRect(r.x, r.y, r.width, r.height));
  }

  destroy() {
    this.innerShape.destroy();
    this.outerShape.destroy();
  }
}
