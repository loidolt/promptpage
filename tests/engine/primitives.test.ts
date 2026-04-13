import { describe, it, expect, beforeAll } from "vitest";
import { Rect } from "../../src/specs/page-spec.js";
import { getHtmlPrimitive, listHtmlPrimitives } from "../../src/engine/registry.js";

// Register all primitives
import "../../src/engine/primitives/index.js";

const testRect = new Rect(15, 15, 118, 180);

describe("Primitive registry", () => {
  it("has all 25 primitives registered", () => {
    const primitives = listHtmlPrimitives();
    expect(primitives.length).toBe(25);

    // Check key primitives exist
    const expected = [
      "ruled_lines", "dot_grid", "graph_grid", "isometric_grid", "hex_grid",
      "label", "page_number", "date_field", "text_field",
      "checkbox_column", "numbering_column",
      "separator", "border", "accent_stripe", "fill", "columns", "margin_line",
      "music_staff", "calligraphy_lines", "time_slots",
      "day_number_headers", "habit_row", "rating_scale", "progress_bar",
      "watermark_text",
    ];
    for (const name of expected) {
      expect(primitives).toContain(name);
    }
  });
});

describe("Grid primitives", () => {
  it("ruled_lines produces HTML with gradient", () => {
    const fn = getHtmlPrimitive("ruled_lines");
    const html = fn(testRect, { spacing_mm: 7, color: "#CCC", weight: 0.3 });
    expect(html).toContain("repeating-linear-gradient");
  });

  it("ruled_lines dashed uses SVG", () => {
    const fn = getHtmlPrimitive("ruled_lines");
    const html = fn(testRect, { spacing_mm: 7, color: "#CCC", weight: 0.3, style: "dashed" });
    expect(html).toContain("<svg");
    expect(html).toContain("stroke-dasharray");
  });

  it("dot_grid produces SVG with pattern", () => {
    const fn = getHtmlPrimitive("dot_grid");
    const html = fn(testRect, { spacing_mm: 5, dot_radius: 0.3, color: "#BBB" });
    expect(html).toContain("<pattern");
    expect(html).toContain("<circle");
  });

  it("graph_grid produces CSS gradients", () => {
    const fn = getHtmlPrimitive("graph_grid");
    const html = fn(testRect, { spacing_mm: 5, color: "#CCC", weight: 0.2 });
    expect(html).toContain("repeating-linear-gradient");
  });
});

describe("Content primitives", () => {
  it("label renders text", () => {
    const fn = getHtmlPrimitive("label");
    const html = fn(testRect, { text: "Hello World", font_size: 9, color: "#333" });
    expect(html).toContain("Hello World");
  });

  it("label returns empty for no text", () => {
    const fn = getHtmlPrimitive("label");
    const html = fn(testRect, {});
    expect(html).toBe("");
  });

  it("page_number renders page number", () => {
    const fn = getHtmlPrimitive("page_number");
    const html = fn(testRect, { _page_num: 5, _total_pages: 10, format: "{n} of {total}" });
    expect(html).toContain("5 of 10");
  });
});

describe("Structure primitives", () => {
  it("separator renders border", () => {
    const fn = getHtmlPrimitive("separator");
    const html = fn(testRect, { side: "bottom", weight: 0.5, color: "#999" });
    expect(html).toContain("border-bottom");
  });

  it("accent_stripe renders background", () => {
    const fn = getHtmlPrimitive("accent_stripe");
    const html = fn(testRect, { side: "top", width_mm: 2, color: "#3B6B8A" });
    expect(html).toContain("background:#3B6B8A");
  });

  it("fill renders background with opacity", () => {
    const fn = getHtmlPrimitive("fill");
    const html = fn(testRect, { color: "#F5F5F5", opacity: 0.5 });
    expect(html).toContain("opacity:0.5");
  });
});

describe("Interactive primitives", () => {
  it("checkbox_column renders boxes", () => {
    const fn = getHtmlPrimitive("checkbox_column");
    const html = fn(testRect, { spacing_mm: 7, size_mm: 3, color: "#AAA" });
    expect(html).toContain("border:0.5pt solid");
  });

  it("checkbox_column renders circles", () => {
    const fn = getHtmlPrimitive("checkbox_column");
    const html = fn(testRect, { spacing_mm: 7, size_mm: 3, color: "#AAA", shape: "circle" });
    expect(html).toContain("border-radius:50%");
  });
});

describe("Additional content primitives", () => {
  it("date_field renders format string", () => {
    const fn = getHtmlPrimitive("date_field");
    const html = fn(testRect, { format: "Date: ____", font_size: 8, color: "#666" });
    expect(html).toContain("Date: ____");
  });

  it("text_field renders label with underline", () => {
    const fn = getHtmlPrimitive("text_field");
    const html = fn(testRect, { label: "Name", width_mm: 50, underline_color: "#CCC" });
    expect(html).toContain("Name");
    expect(html).toContain("border-bottom");
  });
});

describe("Additional grid primitives", () => {
  it("isometric_grid produces SVG lines", () => {
    const fn = getHtmlPrimitive("isometric_grid");
    const html = fn(testRect, { spacing_mm: 5, color: "#CCC", weight: 0.2 });
    expect(html).toContain("<svg");
    expect(html).toContain("<line");
  });

  it("hex_grid produces SVG pattern", () => {
    const fn = getHtmlPrimitive("hex_grid");
    const html = fn(testRect, { spacing_mm: 8, color: "#CCC", weight: 0.2 });
    expect(html).toContain("<svg");
    expect(html).toContain("<polygon");
  });
});

describe("Additional structure primitives", () => {
  it("columns renders column dividers", () => {
    const fn = getHtmlPrimitive("columns");
    const html = fn(testRect, { count: 3, gutter_mm: 5, separator_color: "#CCC" });
    expect(html).toContain("border-left");
  });

  it("margin_line renders a vertical line", () => {
    const fn = getHtmlPrimitive("margin_line");
    const html = fn(testRect, { offset_mm: 20, axis: "x", color: "#FCC", weight: 0.4 });
    expect(html).toContain("border-left");
  });

  it("margin_line renders a horizontal line", () => {
    const fn = getHtmlPrimitive("margin_line");
    const html = fn(testRect, { offset_mm: 20, axis: "y", color: "#FCC", weight: 0.4 });
    expect(html).toContain("border-top");
  });
});

describe("Additional specialty primitives", () => {
  it("calligraphy_lines renders baseline guides", () => {
    const fn = getHtmlPrimitive("calligraphy_lines");
    const html = fn(testRect, { x_height_mm: 5, ascender_mm: 3, descender_mm: 3, color: "#CCC" });
    expect(html).toContain("<svg");
    expect(html).toContain("<line");
  });

  it("watermark_text renders text with opacity", () => {
    const fn = getHtmlPrimitive("watermark_text");
    const html = fn(testRect, { text: "DRAFT", font_size: 72, color: "#F0F0F0", opacity: 0.3 });
    expect(html).toContain("DRAFT");
    expect(html).toContain("opacity:0.3");
  });

  it("watermark_text returns empty for no text", () => {
    const fn = getHtmlPrimitive("watermark_text");
    const html = fn(testRect, {});
    expect(html).toBe("");
  });

  it("habit_row renders cells", () => {
    const fn = getHtmlPrimitive("habit_row");
    const html = fn(testRect, { label: "Exercise", cells: 7, cell_size_mm: 5, color: "#CCC" });
    expect(html).toContain("Exercise");
  });

  it("rating_scale renders shapes", () => {
    const fn = getHtmlPrimitive("rating_scale");
    const html = fn(testRect, { min_val: 1, max_val: 5, shape: "circle", size_mm: 5 });
    expect(html).toContain("border-radius");
  });

  it("progress_bar renders segments", () => {
    const fn = getHtmlPrimitive("progress_bar");
    const html = fn(testRect, { segments: 10, color: "#CCC", height_mm: 5 });
    expect(html).toContain("background:");
  });

  it("day_number_headers renders numbered headers", () => {
    const fn = getHtmlPrimitive("day_number_headers");
    const html = fn(testRect, { days: 31, cell_size_mm: 4 });
    expect(html).toContain("1");
    expect(html).toContain("31");
  });
});

describe("Specialty primitives", () => {
  it("music_staff renders 5-line staves", () => {
    const fn = getHtmlPrimitive("music_staff");
    const html = fn(testRect, { staff_spacing_mm: 2, color: "#CCC", weight: 0.3 });
    expect(html).toContain("<line");
    expect(html).toContain("<svg");
  });

  it("time_slots renders labeled blocks", () => {
    const fn = getHtmlPrimitive("time_slots");
    const html = fn(testRect, { start_hour: 9, end_hour: 12 });
    expect(html).toContain("9");
    expect(html).toContain("10");
    expect(html).toContain("11");
  });
});
