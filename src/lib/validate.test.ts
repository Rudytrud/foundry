import { describe, expect, it } from "vitest";
import { formIssues, formToInput, humanToBaseUnits, readForm } from "@/lib/validate";

describe("cast validation", () => {
  it("converts a whole-token supply into base units", () => {
    expect(humanToBaseUnits("1000000000", 6).toString()).toBe("1000000000000000");
  });

  it("rejects a supply that does not fit in a u64", () => {
    expect(() => humanToBaseUnits("18446744073709551616", 0)).toThrow(/fit/);
  });

  it("requires a description before launch but not before save", () => {
    const form = readForm({
      name: "Night Shift",
      ticker: "nite",
      supplyHuman: "1000",
      decimals: 6,
      cluster: "devnet",
    });
    expect(form.ticker).toBe("NITE");
    expect(formIssues(form, "save")).toEqual([]);
    expect(formIssues(form, "launch").join(" ")).toMatch(/description/i);
    expect(formToInput(form).supplyBaseUnits).toBe("1000000000");
  });
});
