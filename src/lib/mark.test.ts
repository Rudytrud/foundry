import { describe, expect, it } from "vitest";
import { markSvg } from "@/lib/mark";

describe("mark svg", () => {
  it("draws a ticker into an svg document", () => {
    const svg = markSvg({ ticker: "bras", name: "Brass <Works>" });
    expect(svg.startsWith("<?xml")).toBe(true);
    expect(svg).toContain(">BRAS<");
    expect(svg).not.toContain("<Works>");
    expect(svg).toContain("&lt;Works&gt;");
  });
});
