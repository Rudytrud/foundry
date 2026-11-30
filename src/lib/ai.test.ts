import { describe, expect, it } from "vitest";
import { draftWithModel, parseModelDraft, selectAiProvider } from "@/lib/ai";

describe("ai provider selection", () => {
  it("stays unconfigured when no key is present", async () => {
    expect(selectAiProvider({}).missing.length).toBeGreaterThan(0);
    await expect(draftWithModel("a night shift token", {})).rejects.toMatchObject({
      code: "integration_unconfigured",
    });
  });

  it("uses the provider named by AI_PROVIDER and reports its missing key", () => {
    const selected = selectAiProvider({ AI_PROVIDER: "groq" });
    expect(selected.provider).toBeNull();
    expect(selected.missing).toEqual(["GROQ_API_KEY"]);
  });

  it("parses a fenced model payload and normalizes the ticker", () => {
    const draft = parseModelDraft(
      '```json\n{"name":"Night Shift","ticker":"$nite","tagline":"Steam on the line.","description":"A token for the crew that closes the brass works after midnight.","lore":"They kept the furnace fed."}\n```',
    );
    expect(draft.ticker).toBe("NITE");
    expect(draft.name).toBe("Night Shift");
  });
});
