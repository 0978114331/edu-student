import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHOTO_SIZE_PRESETS,
  BACKGROUND_PRESETS,
  computeCoverDrawRect,
  computePrintSheetGrid,
} from './photoStudio';

test('photo size presets cover standard 4x5, 3x4, 2x3, passport, and 1:1 dimensions', () => {
  const ids = PHOTO_SIZE_PRESETS.map((p) => p.id);
  assert.deepEqual(ids, ['4x5', '3x4', '2x3', '3.5x4.5', '1x1']);
  const fourByFive = PHOTO_SIZE_PRESETS.find((p) => p.id === '4x5');
  assert.ok(fourByFive);
  assert.equal(fourByFive.widthPx, 945);
  assert.equal(fourByFive.heightPx, 1181);
  assert.ok(Math.abs(fourByFive.aspectRatio - 0.8) < 1e-6);
});

test('background presets provide crisp standard studio colors', () => {
  assert.ok(BACKGROUND_PRESETS.length >= 6);
  for (const bg of BACKGROUND_PRESETS) {
    assert.match(bg.hex, /^#[0-9a-fA-F]{6}$/);
  }
});

test('computeCoverDrawRect scales to cover and centers by default', () => {
  const rect = computeCoverDrawRect(1000, 1000, 800, 1000, 1, 0, 0);
  // Needs height 1000 => width 1000 => centered horizontally at -100
  assert.equal(rect.dw, 1000);
  assert.equal(rect.dh, 1000);
  assert.equal(rect.dx, -100);
  assert.equal(rect.dy, 0);

  const zoomed = computeCoverDrawRect(1000, 1000, 800, 1000, 1.5, 0.1, -0.05);
  assert.equal(zoomed.dw, 1500);
  assert.equal(zoomed.dh, 1500);
  assert.equal(zoomed.dx, (800 - 1500) / 2 + 80);
  assert.equal(zoomed.dy, (1000 - 1500) / 2 - 50);
});

test('computePrintSheetGrid packs 4x5 photos cleanly on a 4R 1800x1200 print sheet', () => {
  const sheet4x5 = computePrintSheetGrid(945, 1181);
  assert.equal(sheet4x5.sheetW, 1800);
  assert.equal(sheet4x5.sheetH, 1200);
  // Scaled 4x5 cell (~473x591) fits 2 rows x 3 cols = 6 copies upright or rotated
  assert.ok(sheet4x5.positions.length >= 4);
  for (const pos of sheet4x5.positions) {
    assert.ok(pos.x >= 0 && pos.x + pos.w <= sheet4x5.sheetW);
    assert.ok(pos.y >= 0 && pos.y + pos.h <= sheet4x5.sheetH);
  }
});
