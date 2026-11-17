import { FRAME, SPRITES } from '../entities/frames.js';
import { formatTime } from '../systems/ScoreSystem.js';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, textStyle } from './theme.js';

const MARGIN = 16;
const BAR_WIDTH = 200;
const BAR_HEIGHT = 14;
const HINT_DURATION_MS = 2600;
const CARRIED_FRAMES = { fuse: FRAME.fuse, key: FRAME.key };

export class Hud {
  constructor(scene) {
    this.scene = scene;
    this.frame = scene.add.rectangle(MARGIN - 6, MARGIN - 6, 330, 92, 0x05070d, 0.72).setOrigin(0).setStrokeStyle(1, 0x2a3553);

    scene.add.image(MARGIN + 14, MARGIN + 16, SPRITES, FRAME.battery).setScale(0.9);
    this.chargeBack = scene.add.rectangle(MARGIN + 36, MARGIN + 9, BAR_WIDTH, BAR_HEIGHT, 0x1b2238).setOrigin(0);
    this.chargeBar = scene.add.rectangle(MARGIN + 36, MARGIN + 9, BAR_WIDTH, BAR_HEIGHT, COLORS.warmHex).setOrigin(0);
    this.chargeText = scene.add.text(MARGIN + 244, MARGIN + 6, '', textStyle({ fontSize: '16px' }));
    this.lampText = scene.add.text(MARGIN + 36, MARGIN + 26, '', textStyle({ fontSize: '13px', color: COLORS.muted }));

    this.staminaBack = scene.add.rectangle(MARGIN + 150, MARGIN + 31, 86, 6, 0x1b2238).setOrigin(0);
    this.staminaBar = scene.add.rectangle(MARGIN + 150, MARGIN + 31, 86, 6, 0x4ec3e0).setOrigin(0);

    scene.add.image(MARGIN + 14, MARGIN + 60, SPRITES, FRAME.panelFixed).setScale(0.9);
    this.panelText = scene.add.text(MARGIN + 36, MARGIN + 50, '', textStyle({ fontSize: '18px' }));

    this.slot = scene.add.rectangle(MARGIN + 190, MARGIN + 60, 36, 36, 0x0f1424).setStrokeStyle(1, 0x2a3553);
    this.slotLabel = scene.add.text(MARGIN + 214, MARGIN + 50, 'у руках', textStyle({ fontSize: '13px', color: COLORS.muted }));
    this.carriedIcon = scene.add.image(MARGIN + 190, MARGIN + 60, SPRITES, FRAME.fuse).setVisible(false);

    this.timerText = scene.add.text(GAME_WIDTH / 2, MARGIN + 4, '', textStyle({ fontSize: '26px', color: COLORS.warm })).setOrigin(0.5, 0);
    this.levelText = scene.add.text(GAME_WIDTH - MARGIN, MARGIN, '', textStyle({ fontSize: '15px', color: COLORS.muted })).setOrigin(1, 0);
    this.hintText = scene.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 48, '', textStyle({ fontSize: '18px', backgroundColor: '#05070dcc', padding: { x: 12, y: 6 } }))
      .setOrigin(0.5)
      .setAlpha(0);
  }

  update(state) {
    if (!state) return;
    const ratio = Math.max(0, state.charge / state.maxCharge);
    const isLow = state.charge <= state.lowThreshold;
    this.chargeBar.width = BAR_WIDTH * ratio;
    this.chargeBar.setFillStyle(isLow ? COLORS.redHex : COLORS.warmHex);
    if (isLow) this.chargeBar.setAlpha(0.55 + 0.45 * Math.abs(Math.sin(this.scene.time.now / 160)));
    else this.chargeBar.setAlpha(1);
    this.chargeText.setText(String(Math.ceil(state.charge))).setColor(isLow ? COLORS.red : COLORS.text);
    this.lampText.setText(state.isOn ? 'ліхтар: увімк.' : 'ліхтар: вимк.').setColor(state.isOn ? COLORS.warm : COLORS.muted);

    this.staminaBar.width = 86 * state.stamina;
    this.staminaBar.setFillStyle(state.isExhausted ? 0x5e636d : 0x4ec3e0);

    this.panelText.setText(`щитки ${state.fixed}/${state.total}`).setColor(state.fixed === state.total ? COLORS.green : COLORS.text);

    const frame = CARRIED_FRAMES[state.carried];
    this.carriedIcon.setVisible(frame !== undefined);
    if (frame !== undefined) this.carriedIcon.setFrame(frame);

    const hasTimer = state.timeLeft !== null;
    this.timerText.setVisible(hasTimer);
    if (hasTimer) {
      this.timerText.setText(formatTime(Math.ceil(state.timeLeft)));
      this.timerText.setColor(state.timeLeft <= 30 ? COLORS.red : COLORS.warm);
    }
    this.levelText.setText(`${state.levelId}. ${state.levelName}   ${formatTime(state.elapsed)}`);
  }

  showHint(text) {
    this.scene.tweens.killTweensOf(this.hintText);
    this.hintText.setText(text).setAlpha(1);
    this.scene.tweens.add({ targets: this.hintText, alpha: 0, delay: HINT_DURATION_MS, duration: 400 });
  }
}
