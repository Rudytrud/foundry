import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Actor, Cast, CastInput, Cluster } from "@/lib/types";
import { MemoryCastStore, type CastStore, type PublishProof } from "@/lib/store/memory";

export class FileCastStore implements CastStore {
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

  private async load(): Promise<MemoryCastStore> {
    try {
      const raw = await readFile(this.filePath, "utf8");
      const parsed = JSON.parse(raw) as Cast[];
      return new MemoryCastStore(Array.isArray(parsed) ? parsed : []);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return new MemoryCastStore();
      throw error;
    }
  }

  private async save(store: MemoryCastStore): Promise<void> {
    await mkdir(path.dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(store.snapshot(), null, 2));
  }

  private async mutate<T>(work: (store: MemoryCastStore) => Promise<T>): Promise<T> {
    return this.enqueue(async () => {
      const store = await this.load();
      const result = await work(store);
      await this.save(store);
      return result;
    });
  }

  listPublished(cluster?: Cluster): Promise<Cast[]> {
    return this.enqueue(async () => (await this.load()).listPublished(cluster));
  }

  listForActor(actor: Actor): Promise<Cast[]> {
    return this.enqueue(async () => (await this.load()).listForActor(actor));
  }

  get(id: string): Promise<Cast | null> {
    return this.enqueue(async () => (await this.load()).get(id));
  }

  getByMint(mint: string): Promise<Cast | null> {
    return this.enqueue(async () => (await this.load()).getByMint(mint));
  }

  create(input: CastInput, actor: Actor): Promise<Cast> {
    return this.mutate((store) => store.create(input, actor));
  }

  update(id: string, input: CastInput, actor: Actor): Promise<Cast> {
    return this.mutate((store) => store.update(id, input, actor));
  }

  remove(id: string, actor: Actor): Promise<void> {
    return this.mutate((store) => store.remove(id, actor));
  }

  commitPublished(id: string, actor: Actor, proof: PublishProof): Promise<Cast> {
    return this.mutate((store) => store.commitPublished(id, actor, proof));
  }

  markFailed(id: string, actor: Actor, error: string): Promise<Cast> {
    return this.mutate((store) => store.markFailed(id, actor, error));
  }
}
