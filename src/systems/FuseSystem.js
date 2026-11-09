export const ITEM_FUSE = 'fuse';
export const ITEM_KEY = 'key';

export class FuseSystem {
  constructor({ panelIds }) {
    this.panels = new Map(panelIds.map((id) => [id, false]));
    this.carried = null;
  }

  get total() {
    return this.panels.size;
  }

  get fixedCount() {
    return [...this.panels.values()].filter(Boolean).length;
  }

  get allFixed() {
    return this.total > 0 && this.fixedCount === this.total;
  }

  get isHandsFull() {
    return this.carried !== null;
  }

  isCarrying(type) {
    return this.carried?.type === type;
  }

  isFixed(panelId) {
    return this.panels.get(panelId) === true;
  }

  pickUp(item) {
    if (this.isHandsFull) return false;
    this.carried = item;
    return true;
  }

  drop() {
    const item = this.carried;
    this.carried = null;
    return item;
  }

  insertFuse(panelId) {
    if (!this.panels.has(panelId) || this.isFixed(panelId) || !this.isCarrying(ITEM_FUSE)) return false;
    this.panels.set(panelId, true);
    this.carried = null;
    return true;
  }

  useKey() {
    if (!this.isCarrying(ITEM_KEY)) return false;
    this.carried = null;
    return true;
  }
}
