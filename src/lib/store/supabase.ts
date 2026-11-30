import type { SupabaseClient } from "@supabase/supabase-js";
import { IntegrationError } from "@/lib/errors";
import { createPublicId } from "@/lib/ids";
import { supabaseAdminMissing } from "@/lib/integrations";
import type { Actor, Cast, CastInput, Cluster } from "@/lib/types";
import type { CastStore, PublishProof } from "@/lib/store/memory";

type Row = {
  public_id: string;
  owner_id: string | null;
  status: Cast["status"];
  name: string;
  ticker: string;
  description: string;
  lore: string;
  tagline: string;
  website: string;
  twitter: string;
  telegram: string;
  decimals: number;
  supply_base_units: string | number;
  cluster: Cluster;
  metadata_uri: string | null;
  mint: string | null;
  signature: string | null;
  creator_wallet: string | null;
  error: string | null;
  ai_used: boolean;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

function toCast(row: Row): Cast {
  return {
    id: row.public_id,
    ownerId: row.owner_id,
    guestKey: null,
    status: row.status,
    name: row.name,
    ticker: row.ticker,
    description: row.description ?? "",
    lore: row.lore ?? "",
    tagline: row.tagline ?? "",
    website: row.website ?? "",
    twitter: row.twitter ?? "",
    telegram: row.telegram ?? "",
    decimals: row.decimals,
    supplyBaseUnits: String(row.supply_base_units),
    cluster: row.cluster,
    metadataUri: row.metadata_uri,
    mint: row.mint,
    signature: row.signature,
    creatorWallet: row.creator_wallet,
    error: row.error,
    aiUsed: row.ai_used,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}

function toRow(input: CastInput, extra: Record<string, unknown> = {}) {
  return {
    name: input.name,
    ticker: input.ticker,
    description: input.description,
    lore: input.lore,
    tagline: input.tagline,
    website: input.website,
    twitter: input.twitter,
    telegram: input.telegram,
    decimals: input.decimals,
    supply_base_units: input.supplyBaseUnits,
    cluster: input.cluster,
    ai_used: Boolean(input.aiUsed),
    ...extra,
  };
}

function raise(error: { message: string; code?: string } | null, fallback: string): void {
  if (!error) return;
  if (error.code === "PGRST116") return;
  const missingTable = /relation .*casts.* does not exist|schema cache/i.test(error.message);
  if (missingTable) {
    throw new IntegrationError(
      "Supabase is configured, but the casts table is missing. Apply supabase/migrations/20261130120000_foundry.sql.",
      "integration_failed",
      { status: 503 },
    );
  }
  throw new IntegrationError(error.message || fallback, "integration_failed", { status: 502 });
}

export class SupabaseCastStore implements CastStore {
  readonly mode = "supabase" as const;

  constructor(
    private readonly user: SupabaseClient,
    private readonly admin: SupabaseClient | null,
  ) {}

  async listPublished(cluster?: Cluster): Promise<Cast[]> {
    let query = this.user
      .from("casts")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (cluster) query = query.eq("cluster", cluster);
    const { data, error } = await query;
    raise(error, "Could not list casts.");
    return ((data ?? []) as Row[]).map(toCast);
  }

  async listForActor(actor: Actor): Promise<Cast[]> {
    if (actor.kind !== "user") return [];
    const { data, error } = await this.user
      .from("casts")
      .select("*")
      .eq("owner_id", actor.userId)
      .order("updated_at", { ascending: false });
    raise(error, "Could not list your casts.");
    return ((data ?? []) as Row[]).map(toCast);
  }

  async get(id: string): Promise<Cast | null> {
    const { data, error } = await this.user
      .from("casts")
      .select("*")
      .eq("public_id", id)
      .maybeSingle();
    raise(error, "Could not load the cast.");
    return data ? toCast(data as Row) : null;
  }

  async getByMint(mint: string): Promise<Cast | null> {
    const { data, error } = await this.user
      .from("casts")
      .select("*")
      .eq("mint", mint)
      .eq("status", "published")
      .maybeSingle();
    raise(error, "Could not load the token.");
    return data ? toCast(data as Row) : null;
  }

  async create(input: CastInput, actor: Actor): Promise<Cast> {
    if (actor.kind !== "user") {
      throw new IntegrationError("Sign in before saving a cast.", "forbidden");
    }
    const { data, error } = await this.user
      .from("casts")
      .insert({
        ...toRow(input),
        public_id: createPublicId(),
        owner_id: actor.userId,
        status: "draft",
      })
      .select("*")
      .single();
    raise(error, "Could not save the cast.");
    return toCast(data as Row);
  }

  async update(id: string, input: CastInput, actor: Actor): Promise<Cast> {
    if (actor.kind !== "user") {
      throw new IntegrationError("Sign in before editing a cast.", "forbidden");
    }
    const existing = await this.get(id);
    if (!existing) throw new IntegrationError("Cast not found.", "not_found");
    if (existing.ownerId !== actor.userId) {
      throw new IntegrationError("That cast belongs to another account.", "forbidden", {
        status: 403,
      });
    }
    if (existing.status === "published") {
      throw new IntegrationError("A published cast cannot be edited.", "conflict");
    }
    const { data, error } = await this.user
      .from("casts")
      .update({
        ...toRow(input, { ai_used: existing.aiUsed || Boolean(input.aiUsed) }),
        status: "draft",
        error: null,
      })
      .eq("public_id", id)
      .eq("owner_id", actor.userId)
      .select("*")
      .single();
    raise(error, "Could not update the cast.");
    return toCast(data as Row);
  }

  async remove(id: string, actor: Actor): Promise<void> {
    if (actor.kind !== "user") {
      throw new IntegrationError("Sign in before deleting a cast.", "forbidden");
    }
    const existing = await this.get(id);
    if (!existing) throw new IntegrationError("Cast not found.", "not_found");
    if (existing.ownerId !== actor.userId) {
      throw new IntegrationError("That cast belongs to another account.", "forbidden", {
        status: 403,
      });
    }
    if (existing.status === "published") {
      throw new IntegrationError("A published cast cannot be deleted.", "conflict");
    }
    const { error } = await this.user
      .from("casts")
      .delete()
      .eq("public_id", id)
      .eq("owner_id", actor.userId);
    raise(error, "Could not delete the cast.");
  }

  async commitPublished(id: string, actor: Actor, proof: PublishProof): Promise<Cast> {
    if (!this.admin) {
      throw new IntegrationError(
        "Chain verification can run, but publishing requires the Supabase secret key.",
        "integration_unconfigured",
        { missing: supabaseAdminMissing() },
      );
    }
    if (actor.kind !== "user") {
      throw new IntegrationError("Sign in before publishing a cast.", "forbidden");
    }
    const existing = await this.get(id);
    if (!existing || existing.ownerId !== actor.userId) {
      throw new IntegrationError("Cast not found.", "not_found");
    }
    if (existing.status === "published") {
      if (existing.signature === proof.signature && existing.mint === proof.mint) return existing;
      throw new IntegrationError("This cast is already published.", "conflict");
    }
    const { data, error } = await this.admin
      .from("casts")
      .update({
        status: "published",
        mint: proof.mint,
        signature: proof.signature,
        creator_wallet: proof.creatorWallet,
        metadata_uri: proof.metadataUri,
        error: null,
        published_at: new Date().toISOString(),
      })
      .eq("public_id", id)
      .eq("owner_id", actor.userId)
      .select("*")
      .single();
    raise(error, "Could not record the published cast.");
    return toCast(data as Row);
  }

  async markFailed(id: string, actor: Actor, message: string): Promise<Cast> {
    if (actor.kind !== "user") {
      throw new IntegrationError("Sign in before updating a cast.", "forbidden");
    }
    const { data, error } = await this.user
      .from("casts")
      .update({ status: "failed", error: message })
      .eq("public_id", id)
      .eq("owner_id", actor.userId)
      .select("*")
      .single();
    raise(error, "Could not record the launch failure.");
    return toCast(data as Row);
  }
}
