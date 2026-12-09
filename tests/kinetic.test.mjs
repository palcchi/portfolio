import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { motionPolicy, dragBounds, boundPosition, keyboardMove, scrollRotation } = require("../kinetic.js");

test("optional pointer effects require capability and all motion stops for reduced motion", () => {
  assert.deepEqual(motionPolicy(), { reveal: false, pointer: false, drag: false });
  assert.deepEqual(motionPolicy({ reduced: false }), { reveal: true, pointer: false, drag: false });
  assert.deepEqual(motionPolicy({ reduced: false, fine: true, wide: false }), { reveal: true, pointer: true, drag: false });
  assert.deepEqual(motionPolicy({ reduced: true, fine: true, wide: true }), { reveal: false, pointer: false, drag: false });
  assert.deepEqual(motionPolicy({ reduced: false, fine: true, wide: true }), { reveal: true, pointer: true, drag: true });
});

test("drag constraints keep the complete rotated visual box within the stage", () => {
  const stage = { left: 20, right: 820, top: 100, bottom: 600 };
  const item = { left: 85, right: 315, top: 180, bottom: 340 };
  const bounds = dragBounds(stage, item);
  const leftTop = boundPosition({ x: -1000, y: -1000 }, bounds);
  const rightBottom = boundPosition({ x: 1000, y: 1000 }, bounds);
  assert.equal(item.left + leftTop.x, stage.left + 6);
  assert.equal(item.top + leftTop.y, stage.top + 6);
  assert.equal(item.right + rightBottom.x, stage.right - 6);
  assert.equal(item.bottom + rightBottom.y, stage.bottom - 6);
});

test("recalculating bounds after movement does not progressively shrink the allowed range", () => {
  const stage = { left: 0, right: 500, top: 0, bottom: 400 };
  const initial = { left: 80, right: 180, top: 90, bottom: 170 };
  const position = { x: 120, y: -30 };
  const moved = { left: 200, right: 300, top: 60, bottom: 140 };
  assert.deepEqual(dragBounds(stage, moved, position), dragBounds(stage, initial));
});

test("an oversized object is centered, with stable finite constraints on resize", () => {
  const bounds = dragBounds({ left: 0, right: 100, top: 0, bottom: 80 }, { left: -60, right: 180, top: -20, bottom: 120 });
  const result = boundPosition({ x: 900, y: -900 }, bounds);
  assert.deepEqual(result, { x: -10, y: -10 });
  assert.equal(bounds.minX, bounds.maxX);
  assert.equal(bounds.minY, bounds.maxY);
});

test("keyboard movement has a precise step, a larger Shift step, and no unrelated-key interception", () => {
  assert.deepEqual(keyboardMove("ArrowLeft"), [-10, 0]);
  assert.deepEqual(keyboardMove("ArrowDown", true), [0, 30]);
  assert.deepEqual(keyboardMove("ArrowUp"), [0, -10]);
  assert.equal(keyboardMove("Tab"), null);
  assert.equal(keyboardMove("PageDown"), null);
});

test("scroll-linked rotation handles short pages and elastic overscroll", () => {
  assert.equal(scrollRotation(10, 500, 800), 0);
  assert.equal(scrollRotation(-60, 1800, 800), 0);
  assert.equal(scrollRotation(500, 1800, 800), 360);
  assert.equal(scrollRotation(1300, 1800, 800), 720);
});
