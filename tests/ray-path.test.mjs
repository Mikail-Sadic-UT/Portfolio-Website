import assert from "node:assert/strict";
import test from "node:test";
import { defaultAngle, search, trace } from "../src/app/projects/ray-path.ts";

test("the default path passes through glass, reflects, then checks the light", () => {
  const path = trace(defaultAngle);
  assert.deepEqual(path.map(s => s.label), ["Enter glass", "Exit glass", "Mirror", "Matte", "Light"]);
  assert.ok(path[0].to.y > path[0].from.y && path[2].to.y < path[2].from.y);
  assert.equal(path.at(-1).shadow, true);
});

test("BVH and brute force agree at every selectable angle", () => {
  for (let angle = -45; angle <= 45; angle += .5) {
    const tree = search(angle, true);
    const brute = search(angle, false);
    assert.equal(tree.hit, brute.hit);
    assert.deepEqual(tree.end, brute.end);
    assert.ok(tree.tested.size < brute.tested.size);
    for (const { to } of trace(angle)) {
      assert.ok(Number.isFinite(to.x) && Number.isFinite(to.y));
    }
  }
});
