import { describe, it, expect } from "vitest";
import { Rect, safeArea, withBinding } from "../../src/specs/page-spec.js";

describe("Rect", () => {
  it("computes right and bottom", () => {
    const r = new Rect(10, 20, 100, 50);
    expect(r.right).toBe(110);
    expect(r.bottom).toBe(70);
  });

  it("splits horizontally", () => {
    const r = new Rect(0, 0, 100, 200);
    const [top, bottom] = r.splitHorizontal(80);
    expect(top.height).toBe(80);
    expect(bottom.y).toBe(80);
    expect(bottom.height).toBe(120);
  });

  it("splits vertically", () => {
    const r = new Rect(0, 0, 100, 200);
    const [left, right] = r.splitVertical(40);
    expect(left.width).toBe(40);
    expect(right.x).toBe(40);
    expect(right.width).toBe(60);
  });

  it("clamps split at boundaries", () => {
    const r = new Rect(0, 0, 100, 100);
    const [top, bottom] = r.splitHorizontal(200);
    expect(top.height).toBe(100);
    expect(bottom.height).toBe(0);
  });

  it("insets correctly", () => {
    const r = new Rect(10, 10, 100, 80);
    const inset = r.inset(5, 5, 5, 5);
    expect(inset.x).toBe(15);
    expect(inset.y).toBe(15);
    expect(inset.width).toBe(90);
    expect(inset.height).toBe(70);
  });

  it("clamps inset to zero dimensions when oversized", () => {
    const r = new Rect(10, 10, 50, 40);
    const inset = r.inset(0, 30, 0, 30);
    expect(inset.width).toBe(0);
    expect(inset.height).toBe(40);

    const inset2 = r.inset(25, 0, 25, 0);
    expect(inset2.width).toBe(50);
    expect(inset2.height).toBe(0);
  });
});

describe("safeArea", () => {
  it("computes safe area from margins", () => {
    const spec = {
      name: "Test", width: 148, height: 210,
      margin_top: 15, margin_bottom: 15, margin_left: 15, margin_right: 15,
    };
    const sa = safeArea(spec);
    expect(sa.x).toBe(15);
    expect(sa.y).toBe(15);
    expect(sa.width).toBe(118);
    expect(sa.height).toBe(180);
  });
});

describe("withBinding", () => {
  it("adds left gutter", () => {
    const spec = {
      name: "Test", width: 148, height: 210,
      margin_top: 15, margin_bottom: 15, margin_left: 15, margin_right: 15,
    };
    const bound = withBinding(spec, "left", 5);
    expect(bound.margin_left).toBe(20);
  });

  it("returns same spec for zero gutter", () => {
    const spec = {
      name: "Test", width: 148, height: 210,
      margin_top: 15, margin_bottom: 15, margin_left: 15, margin_right: 15,
    };
    expect(withBinding(spec, "left", 0)).toBe(spec);
  });
});
