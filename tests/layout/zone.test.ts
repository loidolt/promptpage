import { describe, it, expect } from "vitest";
import { Rect } from "../../src/specs/page-spec.js";
import { resolveZones } from "../../src/layout/zone.js";

const area = new Rect(15, 15, 118, 180);

describe("resolveZones", () => {
  it("resolves a leaf zone", () => {
    const config = {
      primitives: [{ type: "ruled_lines" }],
    };
    const zones = resolveZones(config, area);
    expect(zones).toHaveLength(1);
    expect(zones[0][0]).toBe("root");
    expect(zones[0][1]).toEqual(area);
    expect(zones[0][2]).toHaveLength(1);
  });

  it("applies padding to leaf zone", () => {
    const config = {
      primitives: [{ type: "ruled_lines" }],
      padding_mm: 5,
    };
    const zones = resolveZones(config, area);
    expect(zones[0][1].x).toBe(20);
    expect(zones[0][1].y).toBe(20);
    expect(zones[0][1].width).toBe(108);
    expect(zones[0][1].height).toBe(170);
  });

  it("handles percentage horizontal split", () => {
    const config = {
      split: "horizontal",
      at: "60%",
      children: {
        top: { primitives: [{ type: "label", text: "Top" }] },
        bottom: { primitives: [{ type: "label", text: "Bottom" }] },
      },
    };
    const zones = resolveZones(config, area);
    expect(zones).toHaveLength(2);
    expect(zones[0][0]).toBe("top");
    expect(zones[1][0]).toBe("bottom");
    expect(zones[0][1].height).toBeCloseTo(108, 0);
    expect(zones[1][1].height).toBeCloseTo(72, 0);
  });

  it("handles equal vertical split", () => {
    const config = {
      split: "vertical",
      equal: 3,
      children: {
        left: { primitives: [] },
        middle: { primitives: [] },
        right: { primitives: [] },
      },
    };
    const zones = resolveZones(config, area);
    expect(zones).toHaveLength(3);
    const expectedWidth = area.width / 3;
    for (const [, rect] of zones) {
      expect(rect.width).toBeCloseTo(expectedWidth, 5);
    }
  });

  it("handles ratio split", () => {
    const config = {
      split: "horizontal",
      ratio: [1, 2, 1],
      children: {
        a: { primitives: [] },
        b: { primitives: [] },
        c: { primitives: [] },
      },
    };
    const zones = resolveZones(config, area);
    expect(zones).toHaveLength(3);
    expect(zones[0][1].height).toBeCloseTo(45, 0);
    expect(zones[1][1].height).toBeCloseTo(90, 0);
    expect(zones[2][1].height).toBeCloseTo(45, 0);
  });

  it("handles mm split", () => {
    const config = {
      split: "horizontal",
      at_mm: 20,
      children: {
        header: { primitives: [] },
        body: { primitives: [] },
      },
    };
    const zones = resolveZones(config, area);
    expect(zones[0][1].height).toBe(20);
    expect(zones[1][1].height).toBe(160);
  });

  it("handles conditional zones - odd pages", () => {
    const config = {
      primitives: [{ type: "label", text: "odd only" }],
      only: "odd",
    };
    expect(resolveZones(config, area, 1, 5)).toHaveLength(1);
    expect(resolveZones(config, area, 2, 5)).toHaveLength(0);
    expect(resolveZones(config, area, 3, 5)).toHaveLength(1);
  });

  it("returns empty for equal split with n=0", () => {
    const config = {
      split: "vertical",
      equal: 0,
      children: {},
    };
    const zones = resolveZones(config, area);
    expect(zones).toHaveLength(0);
  });

  it("throws for ratio split with all-zero ratios and children", () => {
    const config = {
      split: "horizontal",
      ratio: [0, 0],
      children: {
        a: { primitives: [] },
        b: { primitives: [] },
      },
    };
    expect(() => resolveZones(config, area)).toThrow("split produced 0 rects but 2 children");
  });

  it("throws on invalid percentage string", () => {
    const config = {
      split: "horizontal",
      at: "abc%",
      children: {
        top: { primitives: [] },
        bottom: { primitives: [] },
      },
    };
    expect(() => resolveZones(config, area)).toThrow("Invalid percentage value");
  });

  it("throws when child count exceeds split rects", () => {
    // percentage split produces exactly 2 rects but 3 children exist
    const config = {
      split: "horizontal",
      at: "50%",
      children: {
        a: { primitives: [] },
        b: { primitives: [] },
        c: { primitives: [] },
      },
    };
    expect(() => resolveZones(config, area)).toThrow("split produced 2 rects but 3 children");
  });

  it("handles conditional zones - even pages", () => {
    const config = {
      primitives: [{ type: "label", text: "even" }],
      only: "even",
    };
    expect(resolveZones(config, area, 1, 5)).toHaveLength(0);
    expect(resolveZones(config, area, 2, 5)).toHaveLength(1);
  });

  it("handles conditional zones - first/last", () => {
    const configFirst = { primitives: [], only: "first" };
    const configLast = { primitives: [], only: "last" };
    const configNotFirst = { primitives: [], only: "not_first" };
    const configNotLast = { primitives: [], only: "not_last" };

    expect(resolveZones(configFirst, area, 1, 5)).toHaveLength(1);
    expect(resolveZones(configFirst, area, 2, 5)).toHaveLength(0);
    expect(resolveZones(configLast, area, 5, 5)).toHaveLength(1);
    expect(resolveZones(configLast, area, 1, 5)).toHaveLength(0);
    expect(resolveZones(configNotFirst, area, 1, 5)).toHaveLength(0);
    expect(resolveZones(configNotFirst, area, 2, 5)).toHaveLength(1);
    expect(resolveZones(configNotLast, area, 5, 5)).toHaveLength(0);
    expect(resolveZones(configNotLast, area, 4, 5)).toHaveLength(1);
  });

  it("handles 2-element padding array", () => {
    const config = {
      primitives: [{ type: "ruled_lines" }],
      padding_mm: [5, 10],
    };
    const zones = resolveZones(config, area);
    // [top, right, bottom, left] = [5, 10, 5, 10]
    expect(zones[0][1].x).toBe(25);  // 15 + 10
    expect(zones[0][1].y).toBe(20);  // 15 + 5
    expect(zones[0][1].width).toBe(98);  // 118 - 10 - 10
    expect(zones[0][1].height).toBe(170);  // 180 - 5 - 5
  });

  it("handles nested splits", () => {
    const config = {
      split: "horizontal",
      at: "50%",
      children: {
        top: {
          split: "vertical",
          equal: 2,
          children: {
            left: { primitives: [{ type: "dot_grid" }] },
            right: { primitives: [{ type: "graph_grid" }] },
          },
        },
        bottom: { primitives: [{ type: "ruled_lines" }] },
      },
    };
    const zones = resolveZones(config, area);
    expect(zones).toHaveLength(3);
    expect(zones[0][0]).toBe("left");
    expect(zones[1][0]).toBe("right");
    expect(zones[2][0]).toBe("bottom");
  });
});
