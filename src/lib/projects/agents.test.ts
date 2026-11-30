import { describe, expect, it } from "vitest";
import { parseDexScreener } from "@/lib/market";
import { runBrand } from "@/lib/projects/agents";
import { advanceAndKeepFailure } from "@/lib/projects/orchestrate";
import { createProject, validateProject } from "@/lib/projects/model";
import { createPublicId } from "@/lib/ids";
import { scoreFromSession } from "@/lib/projects/scores";
import { MemoryProjectStore } from "@/lib/projects/store";

const actor = { kind: "guest" as const, guestKey: "guest" };

describe("project agents", () => {
  it("does not invent a brand when the model and the name are both missing", async () => {
    const project = createProject(createPublicId(), 
      {
        prompt: "A wallet tracker for night-shift cooks",
        preferredName: "",
        preferredTicker: "",
        utility: "analytics",
        visualNotes: "",
        website: "",
        twitter: "",
        telegram: "",
        decimals: 6,
        supplyBaseUnits: "1000000",
        cluster: "devnet",
      },
      actor,
    );
    await expect(runBrand(project, {})).rejects.toMatchObject({ code: "integration_unconfigured" });
  });

  it("assembles a geometric identity from fields you entered", async () => {
    const project = createProject(createPublicId(), 
      {
        prompt: "A wallet tracker for night-shift cooks",
        preferredName: "Night Ledger",
        preferredTicker: "NITE",
        utility: "analytics",
        visualNotes: "",
        website: "",
        twitter: "",
        telegram: "",
        decimals: 6,
        supplyBaseUnits: "1000000",
        cluster: "devnet",
      },
      actor,
    );
    const result = await runBrand(project, {});
    expect(result.usedModel).toBe(false);
    expect(result.brand.source).toBe("user");
    expect(result.brand.artwork).toBe("geometric");
    expect(result.brand.logoSvg).toContain("<svg");
    expect(result.brand.imageUrl).toBeNull();
  });

  it("stops the pipeline on the content agent when no model is configured", async () => {
    const store = new MemoryProjectStore();
    let project = await store.create(
      {
        prompt: "A wallet tracker for night-shift cooks",
        preferredName: "Night Ledger",
        preferredTicker: "NITE",
        utility: "analytics",
        visualNotes: "",
        website: "",
        twitter: "",
        telegram: "",
        decimals: 6,
        supplyBaseUnits: "1000000",
        cluster: "devnet",
      },
      actor,
    );
    for (let index = 0; index < 4; index += 1) {
      const step = await advanceAndKeepFailure(project, {});
      project = step.project;
      if (step.error) break;
    }
    expect(project.brand?.name).toBe("Night Ledger");
    expect(project.site?.utility).toBe("analytics");
    expect(project.steps.find((step) => step.agent === "content")?.status).toBe("blocked");
    expect(project.content).toBeNull();
  });

  it("fails validation when launch copy is missing", () => {
    const project = createProject(createPublicId(), 
      {
        prompt: "A wallet tracker for night-shift cooks",
        preferredName: "Night Ledger",
        preferredTicker: "NITE",
        utility: "analytics",
        visualNotes: "",
        website: "",
        twitter: "",
        telegram: "",
        decimals: 6,
        supplyBaseUnits: "1000000",
        cluster: "devnet",
      },
      actor,
    );
    const report = validateProject(project);
    expect(report.ok).toBe(false);
  });
});

describe("market and scores", () => {
  it("does not turn an empty market response into zeros", () => {
    expect(parseDexScreener({ pairs: null })).toBeNull();
    expect(parseDexScreener({ pairs: [] })).toBeNull();
  });

  it("rejects a score that could not have been played", () => {
    expect(() => scoreFromSession({ hits: 8, durationMs: 50, rounds: 8 })).toThrow(/faster/);
    expect(scoreFromSession({ hits: 3, durationMs: 4000, rounds: 8 })).toBe(300);
  });
});
