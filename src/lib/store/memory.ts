import { IntegrationError } from "@/lib/errors";
import { createPublicId } from "@/lib/ids";
import type { Actor, Cast, CastInput, CastStatus, Cluster } from "@/lib/types";

export type PublishProof = {
  mint: string;
  signature: string;
  creatorWallet: string;
  metadataUri: string;
};

export interface CastStore {
  readonly mode: "local" | "supabase";
  listPublished(cluster?: Cluster): Promise<Cast[]>;
  listForActor(actor: Actor): Promise<Cast[]>;
  get(id: string): Promise<Cast | null>;
  getByMint(mint: string): Promise<Cast | null>;
  create(input: CastInput, actor: Actor): Promise<Cast>;
  update(id: string, input: CastInput, actor: Actor): Promise<Cast>;
  remove(id: string, actor: Actor): Promise<void>;
  commitPublished(id: string, actor: Actor, proof: PublishProof): Promise<Cast>;
  markFailed(id: string, actor: Actor, error: string): Promise<Cast>;
}

function nowIso(): string {
  return new Date().toISOString();
}

function owns(cast: Cast, actor: Actor): boolean {
  if (actor.kind === "user") return cast.ownerId === actor.userId;
  return cast.guestKey === actor.guestKey;
}

function assertOwner(cast: Cast, actor: Actor): void {
  if (!owns(cast, actor)) {
    throw new IntegrationError("That cast belongs to another session.", "forbidden", {
      status: 403,
    });
  }
}

export class MemoryCastStore implements CastStore {
  readonly mode = "local" as const;
  private casts: Cast[];

  constructor(initial: Cast[] = []) {
    this.casts = initial.map((cast) => ({ ...cast }));
  }

  snapshot(): Cast[] {
    return this.casts.map((cast) => ({ ...cast }));
  }

  async listPublished(cluster?: Cluster): Promise<Cast[]> {
    return this.casts
      .filter((cast) => cast.status === "published" && (!cluster || cast.cluster === cluster))
      .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  }

  async listForActor(actor: Actor): Promise<Cast[]> {
    return this.casts
      .filter((cast) => owns(cast, actor))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async get(id: string): Promise<Cast | null> {
    return this.casts.find((cast) => cast.id === id) ?? null;
  }

  async getByMint(mint: string): Promise<Cast | null> {
    return this.casts.find((cast) => cast.mint === mint) ?? null;
  }

  async create(input: CastInput, actor: Actor): Promise<Cast> {
    const stamp = nowIso();
    const cast: Cast = {
      ...input,
      aiUsed: Boolean(input.aiUsed),
      id: createPublicId(),
      ownerId: actor.kind === "user" ? actor.userId : null,
      guestKey: actor.kind === "guest" ? actor.guestKey : null,
      status: "draft",
      metadataUri: null,
      mint: null,
      signature: null,
      creatorWallet: null,
      error: null,
      createdAt: stamp,
      updatedAt: stamp,
      publishedAt: null,
    };
    this.casts.push(cast);
    return { ...cast };
  }

  async update(id: string, input: CastInput, actor: Actor): Promise<Cast> {
    const cast = await this.require(id);
    assertOwner(cast, actor);
    if (cast.status === "published") {
      throw new IntegrationError("A published cast cannot be edited.", "conflict");
    }
    Object.assign(cast, input, {
      aiUsed: cast.aiUsed || Boolean(input.aiUsed),
      status: "draft" as CastStatus,
      error: null,
      updatedAt: nowIso(),
    });
    return { ...cast };
  }

  async remove(id: string, actor: Actor): Promise<void> {
    const cast = await this.require(id);
    assertOwner(cast, actor);
    if (cast.status === "published") {
      throw new IntegrationError("A published cast cannot be deleted.", "conflict");
    }
    this.casts = this.casts.filter((item) => item.id !== id);
  }

  async commitPublished(id: string, actor: Actor, proof: PublishProof): Promise<Cast> {
    const cast = await this.require(id);
    assertOwner(cast, actor);
    if (cast.status === "published") {
      if (cast.signature === proof.signature && cast.mint === proof.mint) return { ...cast };
      throw new IntegrationError("This cast is already published.", "conflict");
    }
    const duplicate = this.casts.find(
      (item) => item.id !== id && (item.mint === proof.mint || item.signature === proof.signature),
    );
    if (duplicate) {
      throw new IntegrationError("That mint or signature is already recorded.", "conflict");
    }
    const stamp = nowIso();
    Object.assign(cast, {
      status: "published" as CastStatus,
      mint: proof.mint,
      signature: proof.signature,
      creatorWallet: proof.creatorWallet,
      metadataUri: proof.metadataUri,
      error: null,
      publishedAt: stamp,
      updatedAt: stamp,
    });
    return { ...cast };
  }

  async markFailed(id: string, actor: Actor, error: string): Promise<Cast> {
    const cast = await this.require(id);
    assertOwner(cast, actor);
    if (cast.status === "published") {
      throw new IntegrationError("A published cast cannot be marked failed.", "conflict");
    }
    cast.status = "failed";
    cast.error = error;
    cast.updatedAt = nowIso();
    return { ...cast };
  }

  private async require(id: string): Promise<Cast> {
    const cast = this.casts.find((item) => item.id === id);
    if (!cast) throw new IntegrationError("Cast not found.", "not_found");
    return cast;
  }
}
