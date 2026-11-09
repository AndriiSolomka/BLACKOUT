export class StaminaSystem {
  constructor({ drainTime, recoverTime, minToRun }) {
    this.drainTime = drainTime;
    this.recoverTime = recoverTime;
    this.minToRun = minToRun;
    this.value = 1;
    this.isExhausted = false;
  }

  update({ deltaSeconds, wantsToRun, isMoving }) {
    const isRunning = wantsToRun && isMoving && !this.isExhausted && this.value > 0;
    if (isRunning) {
      this.value = Math.max(0, this.value - deltaSeconds / this.drainTime);
      if (this.value === 0) this.isExhausted = true;
      return true;
    }
    this.value = Math.min(1, this.value + deltaSeconds / this.recoverTime);
    if (this.isExhausted && this.value >= this.minToRun) this.isExhausted = false;
    return false;
  }
}
