import Phaser from 'phaser';
import { sfx } from '../audio/Sfx.js';
import { BALANCE, LEVEL_COUNT, levelById } from '../config.js';
import { Battery } from '../entities/Battery.js';
import { Door } from '../entities/Door.js';
import { Exit } from '../entities/Exit.js';
import { DEPTH, TILES } from '../entities/frames.js';
import { Fuse } from '../entities/Fuse.js';
import { Key } from '../entities/Key.js';
import { Panel } from '../entities/Panel.js';
import { Player } from '../entities/Player.js';
import { Puddle } from '../entities/Puddle.js';
import { Rat } from '../entities/Rat.js';
import { RAT_PROWL } from '../entities/RatBrain.js';
import { BatterySystem } from '../systems/BatterySystem.js';
import { FuseSystem, ITEM_FUSE, ITEM_KEY } from '../systems/FuseSystem.js';
import { loadLevel } from '../systems/LevelLoader.js';
import { LightSystem } from '../systems/LightSystem.js';
import { pointInRects } from '../systems/lightGeometry.js';
import { getProgress } from '../systems/progressStore.js';
import { starsForCharge } from '../systems/ScoreSystem.js';
import { StaminaSystem } from '../systems/StaminaSystem.js';
import { COLORS, textStyle } from '../ui/theme.js';

const END_DELAY_MS = 900;
const STEP_INTERVAL_WALK = 0.34;
const STEP_INTERVAL_RUN = 0.22;
const BEEP_INTERVAL_LOW = 1.6;
const BEEP_INTERVAL_CRITICAL = 0.7;
const FLICKER_CHANCE = 0.1;
const MAX_FRAME_DELTA = 0.1;

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function nearest(objects, point, radius) {
  let best = null;
  let bestDistance = radius;
  for (const object of objects) {
    if (!object.active) continue;
    const d = distance(object, point);
    if (d <= bestDistance) {
      best = object;
      bestDistance = d;
    }
  }
  return best;
}

export class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  init({ levelId = 1 } = {}) {
    this.levelId = levelId;
    this.levelConfig = levelById(levelId);
    this.isOver = false;
    this.elapsed = 0;
    this.timeLeft = this.levelConfig.timer;
    this.stepTimer = 0;
    this.beepTimer = 0;
    this.wasRightDown = false;
  }

  create() {
    this.level = loadLevel(this.levelConfig.tiled);
    this.createMap();
    this.createSystems();
    this.createEntities();
    this.createColliders();
    this.createInput();
    this.createPrompt();

    const camera = this.cameras.main;
    camera.setBounds(0, 0, this.level.widthInPixels, this.level.heightInPixels);
    camera.startFollow(this.player, true, 0.12, 0.12);
    camera.fadeIn(450, 0, 0, 0);

    this.scene.launch('UI');
    this.scene.bringToTop('UI');
    sfx.startAmbience();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      sfx.stopAmbience();
      this.light.destroy();
    });
    this.publishHud();
  }

  createMap() {
    const map = this.make.tilemap({ key: this.levelConfig.mapKey });
    const tileset = map.addTilesetImage('tiles', TILES);
    map.createLayer('floor', tileset).setDepth(DEPTH.floor);
    this.wallLayer = map.createLayer('walls', tileset).setDepth(DEPTH.walls);
    this.wallLayer.setCollisionByExclusion([-1, 0]);
    this.physics.world.setBounds(0, 0, this.level.widthInPixels, this.level.heightInPixels);
  }

  createSystems() {
    const { battery, stamina, light } = BALANCE;
    this.battery = new BatterySystem({
      charge: this.levelConfig.startCharge,
      max: battery.max,
      drainPerSecond: battery.drainPerSecond,
    });
    this.stamina = new StaminaSystem(stamina);
    this.fuses = new FuseSystem({ panelIds: this.level.panels.map((panel) => panel.id) });
    this.light = new LightSystem({ scene: this, level: this.level, config: light });
  }

  createEntities() {
    const { level } = this;
    this.player = new Player({ scene: this, ...level.player, bodySize: BALANCE.player.bodySize });
    this.exit = new Exit({ scene: this, ...level.exit });
    this.panels = level.panels.map((panel) => new Panel({ scene: this, ...panel }));
    this.items = [
      ...level.fuses.map((fuse) => new Fuse({ scene: this, ...fuse })),
      ...level.keys.map((key) => new Key({ scene: this, ...key })),
    ];
    this.batteries = level.batteries.map((battery) => new Battery({ scene: this, ...battery }));
    this.doors = level.doors.map((door) => new Door({ scene: this, ...door }));
    this.puddles = level.puddles.map((puddle) => new Puddle({ scene: this, ...puddle }));
    this.rats = level.rats.map((rat) => new Rat({ scene: this, ...rat, config: BALANCE.rat }));
    this.fuseSpawns = new Map(level.fuses.map((fuse) => [fuse.id, { x: fuse.x, y: fuse.y }]));
  }

  createColliders() {
    this.physics.add.collider(this.player, this.wallLayer);
    this.physics.add.collider(this.player, this.panels);
    this.physics.add.collider(this.player, this.doors);
    this.physics.add.collider(this.rats, this.wallLayer);
    this.physics.add.collider(this.rats, this.doors);
    this.physics.add.collider(this.rats, this.panels);
    this.physics.add.overlap(this.player, this.batteries, (_, battery) => this.collectBattery(battery));
    this.physics.add.overlap(this.player, this.puddles, (_, puddle) => this.touchPuddle(puddle));
    this.physics.add.overlap(this.player, this.rats, (_, rat) => this.touchRat(rat));
    this.physics.add.overlap(this.player, this.exit, () => this.reachExit());
  }

  createInput() {
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SHIFT,E,F,R,ESC');
    this.input.mouse?.disableContextMenu();
  }

  createPrompt() {
    this.prompt = this.add
      .text(0, 0, 'E', textStyle({ fontSize: '14px', color: '#0b0e17', backgroundColor: COLORS.warm, padding: { x: 5, y: 1 } }))
      .setOrigin(0.5)
      .setDepth(DEPTH.markers)
      .setVisible(false);
  }

  update(_, deltaMs) {
    if (this.isOver) return;
    const deltaSeconds = Math.min(deltaMs / 1000, MAX_FRAME_DELTA);
    this.elapsed += deltaSeconds;

    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) return this.openPause();
    if (Phaser.Input.Keyboard.JustDown(this.keys.R)) return this.restartLevel();
    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) this.interact();
    this.handleFlashlightToggle();

    this.updatePlayer(deltaSeconds);
    this.battery.update(deltaSeconds);
    this.updateLight();
    this.updateRats(deltaSeconds);
    this.updatePuddles();
    this.updatePrompt();
    this.updateAlarms(deltaSeconds);
    this.updateTimer(deltaSeconds);
    this.publishHud();

    if (this.battery.isDepleted) this.lose('battery');
  }

  handleFlashlightToggle() {
    const pointer = this.input.activePointer;
    const isRightDown = pointer.rightButtonDown();
    const isRightClick = isRightDown && !this.wasRightDown;
    this.wasRightDown = isRightDown;
    if (!Phaser.Input.Keyboard.JustDown(this.keys.F) && !isRightClick) return;
    this.battery.toggle();
    sfx.click();
  }

  updatePlayer(deltaSeconds) {
    const { keys } = this;
    const dx = (keys.D.isDown || keys.RIGHT.isDown ? 1 : 0) - (keys.A.isDown || keys.LEFT.isDown ? 1 : 0);
    const dy = (keys.S.isDown || keys.DOWN.isDown ? 1 : 0) - (keys.W.isDown || keys.UP.isDown ? 1 : 0);
    const isMoving = dx !== 0 || dy !== 0;
    const isRunning = this.stamina.update({ deltaSeconds, wantsToRun: keys.SHIFT.isDown, isMoving });
    const speed = isRunning ? BALANCE.player.runSpeed : BALANCE.player.walkSpeed;

    const pointer = this.input.activePointer;
    pointer.updateWorldPoint(this.cameras.main);
    this.player.aimAt({ x: pointer.worldX, y: pointer.worldY });
    this.player.move({ dx, dy, speed, deltaSeconds });

    if (!isMoving) return;
    this.stepTimer -= deltaSeconds;
    if (this.stepTimer <= 0) {
      sfx.step();
      this.stepTimer = isRunning ? STEP_INTERVAL_RUN : STEP_INTERVAL_WALK;
    }
  }

  updateLight() {
    const isFlickering = this.battery.charge <= BALANCE.battery.criticalThreshold && Math.random() < FLICKER_CHANCE;
    this.light.update({
      origin: this.player.center,
      angle: this.player.aimAngle,
      isOn: this.battery.isOn,
      isFlickering,
    });
  }

  updateRats(deltaSeconds) {
    const playerPosition = this.player.center;
    const isPlayerSafe = pointInRects(playerPosition, this.light.litRects);
    for (const rat of this.rats) {
      rat.think({
        deltaSeconds,
        playerPosition,
        isLit: this.light.isInCone(rat),
        canChase: !isPlayerSafe,
      });
    }
  }

  updatePuddles() {
    for (const puddle of this.puddles) {
      puddle.setVisible(this.battery.isOn || pointInRects(puddle, this.light.litRects));
    }
  }

  updatePrompt() {
    const target = this.findInteractionTarget();
    this.prompt.setVisible(Boolean(target));
    if (target) this.prompt.setPosition(target.x, target.y - 26);
  }

  nearbyInteractables() {
    const point = this.player.center;
    const radius = BALANCE.player.interactRadius;
    const brokenPanels = this.panels.filter((candidate) => !candidate.isFixed);
    return {
      panel: nearest(brokenPanels, point, radius),
      door: nearest(this.doors, point, radius),
      item: nearest(this.items, point, radius),
    };
  }

  findInteractionTarget() {
    const { panel, door, item } = this.nearbyInteractables();
    if (panel && this.fuses.isCarrying(ITEM_FUSE)) return panel;
    if (door && this.fuses.isCarrying(ITEM_KEY)) return door;
    return item ?? panel ?? door ?? null;
  }

  updateAlarms(deltaSeconds) {
    const { lowThreshold, criticalThreshold } = BALANCE.battery;
    if (this.battery.charge > lowThreshold) return;
    this.beepTimer -= deltaSeconds;
    if (this.beepTimer > 0) return;
    sfx.lowBattery();
    this.beepTimer = this.battery.charge <= criticalThreshold ? BEEP_INTERVAL_CRITICAL : BEEP_INTERVAL_LOW;
  }

  updateTimer(deltaSeconds) {
    if (!this.levelConfig.timer) return;
    this.timeLeft = Math.max(0, this.timeLeft - deltaSeconds);
    if (this.timeLeft === 0) this.lose('timer');
  }

  interact() {
    const { panel, door, item } = this.nearbyInteractables();
    if (panel && this.fuses.isCarrying(ITEM_FUSE)) return this.repairPanel(panel);
    if (door && this.fuses.isCarrying(ITEM_KEY)) return this.openDoor(door);
    if (item && !this.fuses.isHandsFull) return this.pickUp(item);
    if (item) return this.denied('Руки зайняті — нести можна лише один предмет');
    if (panel) return this.denied('Щиток порожній — потрібен запобіжник');
    if (door) return this.denied('Зачинено. Потрібен ключ');
    if (this.fuses.isHandsFull) return this.dropCarried();
    return null;
  }

  pickUp(item) {
    this.fuses.pickUp({ type: item.itemType, id: item.itemId });
    this.items = this.items.filter((candidate) => candidate !== item);
    item.destroy();
    sfx.pickup();
    const label = item.itemType === ITEM_FUSE ? 'Запобіжник у руках' : 'Ключ у руках';
    this.hint(label);
  }

  dropCarried() {
    const carried = this.fuses.drop();
    const { x, y } = this.player.center;
    this.spawnItem({ ...carried, x, y });
    this.hint(carried.type === ITEM_FUSE ? 'Запобіжник покладено' : 'Ключ покладено');
  }

  spawnItem({ type, id, x, y }) {
    const item =
      type === ITEM_FUSE
        ? new Fuse({ scene: this, x, y, id })
        : new Key({ scene: this, x, y, id });
    this.items.push(item);
    return item;
  }

  repairPanel(panel) {
    this.fuses.insertFuse(panel.panelId);
    panel.markFixed();
    const rects = this.level.sections.get(panel.section) ?? [];
    this.light.addLitRects(rects);
    sfx.panelFixed();
    this.cameras.main.flash(260, 79, 220, 122, false);
    this.floatText({ x: panel.x, y: panel.y - 20, text: 'Світло!', color: COLORS.green });

    if (this.fuses.allFixed) {
      this.exit.open();
      this.time.delayedCall(450, () => sfx.exitOpen());
      this.hint('Усі щитки працюють — вихід відкрито!');
      return;
    }
    this.hint(`Щитків полагоджено: ${this.fuses.fixedCount} з ${this.fuses.total}`);
  }

  openDoor(door) {
    this.fuses.useKey();
    this.doors = this.doors.filter((candidate) => candidate !== door);
    door.open();
    sfx.door();
    this.hint('Двері відчинено');
  }

  collectBattery(battery) {
    if (!battery.active) return;
    this.batteries = this.batteries.filter((candidate) => candidate !== battery);
    battery.destroy();
    this.battery.add(BALANCE.battery.pickupBonus);
    sfx.battery();
    this.floatText({ x: battery.x, y: battery.y - 16, text: `+${BALANCE.battery.pickupBonus}`, color: COLORS.green });
  }

  touchPuddle(puddle) {
    if (this.player.isInvulnerable || this.isOver) return;
    const { penalty, knockback, cooldown } = BALANCE.puddle;
    this.battery.damage(penalty);
    this.player.knockBack({ from: puddle, force: knockback, invulnerability: cooldown });
    sfx.zap();
    this.cameras.main.shake(180, 0.006);
    this.floatText({ x: this.player.x, y: this.player.y - 20, text: `−${penalty}`, color: COLORS.red });
  }

  touchRat(rat) {
    if (this.player.isInvulnerable || this.isOver || rat.behavior !== RAT_PROWL) return;
    const { penalty, knockback } = BALANCE.rat;
    this.battery.damage(penalty);
    this.player.knockBack({ from: rat, force: knockback, invulnerability: BALANCE.player.hitInvulnerability });
    rat.scare();
    sfx.squeak();
    this.cameras.main.shake(140, 0.005);
    this.floatText({ x: this.player.x, y: this.player.y - 20, text: `−${penalty}`, color: COLORS.red });

    if (!this.fuses.isCarrying(ITEM_FUSE)) return;
    const lost = this.fuses.drop();
    const spawn = this.fuseSpawns.get(lost.id);
    this.spawnItem({ ...lost, ...spawn });
    this.hint('Щур вибив запобіжник — він укотився туди, де лежав');
  }

  reachExit() {
    if (!this.exit.isOpen || this.isOver) return;
    this.win();
  }

  denied(text) {
    sfx.denied();
    this.hint(text);
  }

  hint(text) {
    this.game.events.emit('hint', text);
  }

  floatText({ x, y, text, color }) {
    const label = this.add
      .text(x, y, text, textStyle({ fontSize: '16px', color, stroke: '#000000', strokeThickness: 3 }))
      .setOrigin(0.5)
      .setDepth(DEPTH.effects);
    this.tweens.add({ targets: label, y: y - 28, alpha: 0, duration: 900, onComplete: () => label.destroy() });
  }

  publishHud() {
    this.registry.set('hud', {
      levelId: this.levelId,
      levelName: this.levelConfig.name,
      charge: this.battery.charge,
      maxCharge: this.battery.max,
      lowThreshold: BALANCE.battery.lowThreshold,
      isOn: this.battery.isOn,
      stamina: this.stamina.value,
      isExhausted: this.stamina.isExhausted,
      fixed: this.fuses.fixedCount,
      total: this.fuses.total,
      carried: this.fuses.carried?.type ?? null,
      timeLeft: this.levelConfig.timer ? this.timeLeft : null,
      elapsed: this.elapsed,
    });
  }

  openPause() {
    this.scene.pause();
    this.scene.launch('Pause', { levelId: this.levelId });
  }

  restartLevel() {
    this.scene.restart({ levelId: this.levelId });
  }

  finish(data) {
    this.isOver = true;
    this.physics.pause();
    this.player.anims.stop();
    this.time.delayedCall(END_DELAY_MS, () => {
      this.scene.stop('UI');
      this.scene.start('GameOver', data);
    });
  }

  win() {
    const stars = starsForCharge({ charge: this.battery.charge, thresholds: BALANCE.stars });
    const { isNewBestStars } = getProgress().completeLevel({ levelId: this.levelId, stars, time: this.elapsed });
    sfx.win();
    this.cameras.main.flash(400, 255, 210, 90);
    this.finish({
      isVictory: true,
      levelId: this.levelId,
      stars,
      charge: this.battery.charge,
      time: this.elapsed,
      isNewBestStars,
      isLastLevel: this.levelId >= LEVEL_COUNT,
    });
  }

  lose(reason) {
    if (this.isOver) return;
    sfx.lose();
    this.cameras.main.fadeOut(END_DELAY_MS, 0, 0, 0);
    this.finish({ isVictory: false, levelId: this.levelId, reason, time: this.elapsed });
  }
}
