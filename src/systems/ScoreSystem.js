export const MAX_STARS = 3;

export function starsForCharge({ charge, thresholds }) {
  const passed = thresholds.filter((threshold) => charge > threshold).length;
  return Math.min(MAX_STARS, passed);
}

export function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const rest = String(total % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}
