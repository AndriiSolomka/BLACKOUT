export class BatterySystem {
  constructor({ charge, max, drainPerSecond }) {
    this.max = max;
    this.drainPerSecond = drainPerSecond;
    this.charge = Math.min(Math.max(charge, 0), max);
    this.isOn = false;
  }

  get isDepleted() {
    return this.charge <= 0;
  }

  get ratio() {
    return this.charge / this.max;
  }

  setOn(isOn) {
    this.isOn = isOn && !this.isDepleted;
  }

  toggle() {
    this.setOn(!this.isOn);
    return this.isOn;
  }

  update(deltaSeconds) {
    if (!this.isOn || deltaSeconds <= 0) return this.charge;
    this.charge = Math.max(0, this.charge - this.drainPerSecond * deltaSeconds);
    if (this.isDepleted) this.isOn = false;
    return this.charge;
  }

  add(amount) {
    this.charge = Math.min(this.max, this.charge + amount);
    return this.charge;
  }

  damage(amount) {
    this.charge = Math.max(0, this.charge - amount);
    if (this.isDepleted) this.isOn = false;
    return this.charge;
  }
}
