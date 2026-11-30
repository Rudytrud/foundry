import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  MemoryProjectStore,
  type ProjectSnapshot,
} from "@/lib/projects/store";
import type { ContentOutput, Project, ProjectInput, ScoreEntry } from "@/lib/projects/model";
import type { Actor } from "@/lib/types";

export class FileProjectStore {
  readonly mode = "local" as const;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly filePath: string) {}

  private enqueue<T>(work: () => Promise<T>): Promise<T> {
    const run = this.queue.then(work, work);
    this.queue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  private async load(): Promise<MemoryProjectStore> {
    try {
      const raw = await readFile(this.filePath, "utf8");
      const parsed = JSON.parse(raw) as ProjectSnapshot;
      return new MemoryProjectStore(parsed);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return new MemoryProjectStore();
      throw error;
    }
  }

  private async writeSnapshot(store: MemoryProjectStore): Promise<void> {
    await mkdir(path.dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(store.snapshot(), null, 2));
  }

  private mutate<T>(work: (store: MemoryProjectStore) => Promise<T>): Promise<T> {
    return this.enqueue(async () => {
      const store = await this.load();
      const result = await work(store);
      await this.writeSnapshot(store);
      return result;
    });
  }

  quotaRemaining(actor: Actor): Promise<number> {
    return this.enqueue(async () => (await this.load()).quotaRemaining(actor));
  }

  consumeQuota(actor: Actor): Promise<void> {
    return this.mutate(async (store) => store.consumeQuota(actor));
  }

  listPublished(): Promise<Project[]> {
    return this.enqueue(async () => (await this.load()).listPublished());
  }

  listForActor(actor: Actor): Promise<Project[]> {
    return this.enqueue(async () => (await this.load()).listForActor(actor));
  }

  get(id: string): Promise<Project | null> {
    return this.enqueue(async () => (await this.load()).get(id));
  }

  getBySlug(slug: string): Promise<Project | null> {
    return this.enqueue(async () => (await this.load()).getBySlug(slug));
  }

  getByMint(mint: string): Promise<Project | null> {
    return this.enqueue(async () => (await this.load()).getByMint(mint));
  }

  create(input: ProjectInput, actor: Actor): Promise<Project> {
    return this.mutate((store) => store.create(input, actor));
  }

  update(id: string, input: ProjectInput, actor: Actor, content: ContentOutput | null): Promise<Project> {
    return this.mutate((store) => store.update(id, input, actor, content));
  }

  save(project: Project, actor: Actor): Promise<Project> {
    return this.mutate((store) => store.save(project, actor));
  }

  setVisibility(id: string, visibility: "draft" | "published", actor: Actor): Promise<Project> {
    return this.mutate((store) => store.setVisibility(id, visibility, actor));
  }

  confirmLaunch(
    id: string,
    actor: Actor,
    proof: { mint: string; signature: string; creatorWallet: string; metadataUri: string },
  ): Promise<Project> {
    return this.mutate((store) => store.confirmLaunch(id, actor, proof));
  }

  markLaunchFailed(id: string, actor: Actor, error: string): Promise<Project> {
    return this.mutate((store) => store.markLaunchFailed(id, actor, error));
  }

  addScore(entry: ScoreEntry): Promise<void> {
    return this.mutate(async (store) => store.addScore(entry));
  }

  listScores(projectId: string): Promise<ScoreEntry[]> {
    return this.enqueue(async () => (await this.load()).listScores(projectId));
  }
}
