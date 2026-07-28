export const GRID = 16;

const SKIN = '#4be1c0';
const DARK = '#0d2b2b';
const EYE = '#eafff9';

/**
 * Returns the pixel grid for a face frame. `mouthOpen` is 0..1, `blink` closes the eyes.
 */
export function faceFrame({ mouthOpen = 0, blink = false } = {}) {
  const grid = Array.from({ length: GRID }, () => Array(GRID).fill(null));

  for (let y = 2; y < 15; y += 1) {
    for (let x = 3; x < 13; x += 1) {
      const edge = (y === 2 || y === 14) && (x < 4 || x > 11);
      if (!edge) grid[y][x] = SKIN;
    }
  }

  const eyeRows = blink ? [7] : [6, 7];
  for (const y of eyeRows) {
    for (const x of [5, 6, 9, 10]) grid[y][x] = blink ? DARK : EYE;
  }

  const lipHeight = 1 + Math.round(Math.max(0, Math.min(1, mouthOpen)) * 3);
  for (let y = 10; y < 10 + lipHeight; y += 1) {
    for (let x = 6; x < 10; x += 1) grid[y][x] = DARK;
  }

  return grid;
}

export function drawFace(ctx, frame, { pixel = 16 } = {}) {
  ctx.clearRect(0, 0, GRID * pixel, GRID * pixel);
  for (let y = 0; y < GRID; y += 1) {
    for (let x = 0; x < GRID; x += 1) {
      const color = frame[y][x];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * pixel, y * pixel, pixel, pixel);
    }
  }
}

/**
 * Mouth openness for a spoken phrase at time t (ms), so lips track speech rhythm.
 */
export function mouthOpenAt(text, elapsedMs) {
  if (!text) return 0;
  const wave = Math.sin(elapsedMs / 70) * 0.5 + 0.5;
  const emphasis = /[!?]/.test(text) ? 1 : 0.8;
  return wave * emphasis;
}
