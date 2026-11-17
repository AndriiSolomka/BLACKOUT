import Phaser from 'phaser';
import { Hud } from '../ui/Hud.js';

export class UIScene extends Phaser.Scene {
  constructor() {
    super('UI');
  }

  create() {
    this.hud = new Hud(this);
    const showHint = (text) => this.hud.showHint(text);
    this.game.events.on('hint', showHint);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off('hint', showHint));
    this.hud.update(this.registry.get('hud'));
  }

  update() {
    this.hud.update(this.registry.get('hud'));
  }
}
