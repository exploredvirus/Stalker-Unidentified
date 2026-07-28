import assert from 'node:assert/strict';
import test from 'node:test';
import { GRID, drawFace, faceFrame, mouthOpenAt } from '../src/face.js';

test('faceFrame returns a square grid', () => {
  const frame = faceFrame();
  assert.equal(frame.length, GRID);
  assert.ok(frame.every((row) => row.length === GRID));
});

test('an open mouth covers more rows than a closed one', () => {
  const rows = (mouthOpen) =>
    faceFrame({ mouthOpen }).filter((row, y) => y >= 10 && row[6] === '#0d2b2b').length;
  assert.ok(rows(1) > rows(0));
});

test('mouth openness is clamped to the grid', () => {
  assert.deepEqual(faceFrame({ mouthOpen: 5 }), faceFrame({ mouthOpen: 1 }));
  assert.deepEqual(faceFrame({ mouthOpen: -5 }), faceFrame({ mouthOpen: 0 }));
});

test('blinking swaps the bright eyes for dark pixels', () => {
  assert.equal(faceFrame({ blink: false })[6][5], '#eafff9');
  assert.equal(faceFrame({ blink: true })[6][5], '#4be1c0');
  assert.equal(faceFrame({ blink: true })[7][5], '#0d2b2b');
});

test('drawFace paints one rect per coloured pixel', () => {
  const rects = [];
  const ctx = {
    clearRect: () => {},
    fillRect: (...args) => rects.push(args),
    set fillStyle(value) {
      this._fill = value;
    },
    get fillStyle() {
      return this._fill;
    },
  };
  const frame = faceFrame();
  drawFace(ctx, frame, { pixel: 2 });
  const painted = frame.flat().filter(Boolean).length;
  assert.equal(rects.length, painted);
  assert.deepEqual(rects[0].slice(2), [2, 2]);
});

test('mouthOpenAt stays in range and is silent without text', () => {
  assert.equal(mouthOpenAt('', 100), 0);
  for (let t = 0; t < 500; t += 37) {
    const value = mouthOpenAt('hello!', t);
    assert.ok(value >= 0 && value <= 1, `out of range: ${value}`);
  }
});
