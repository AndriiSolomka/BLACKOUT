import { LEVEL_COUNT } from '../config.js';
import { ProgressSystem } from './ProgressSystem.js';

let progress = null;

export function getProgress() {
  progress ??= new ProgressSystem({ levelCount: LEVEL_COUNT });
  return progress;
}
