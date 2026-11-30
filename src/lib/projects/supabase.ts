import type { SupabaseClient } from "@supabase/supabase-js";
import { IntegrationError } from "@/lib/errors";
import { supabaseAdminMissing } from "@/lib/integrations";
import {
  ownsProject,
  type ContentOutput,
  type Project,
  type ProjectInput,
  type ScoreEntry,
} from "@/lib/projects/model";
import { MemoryProjectStore } from "@/lib/projects/store";
import type { Actor } from "@/lib/types";

type Row = {
  public_id: string;
  slug: string;
  owner_id: string | null;
  visibility: "draft" | "published";
  payload: Project;
  mint: string | null;
  signature: string | null;
  creator_wallet: string | null;
  published_at: string | null;
};

function fromRow(row: Row): Project {
  const project = row.payload;
  return {
    ...project,
    id: row.public_id,
    slug: row.slug,
    ownerId: row.owner_id,
    guestKey: null,
    visibility: row.visibility,
    publishedAt: row.published_at,
    launch: {
      ...project.launch,
      mint: row.mint,
      signature: row.signature,
      creatorWallet: row.creator_wallet,
    },
  };
}

function raise(error: { message: string } | null, fallback: string): void {
  if (!error) return;
  if (/projects.*does not exist|schema cache/i.test(error.message)) {
    throw new IntegrationError(
      "Supabase is configured, but the projects table is missing. Apply supabase/migrations/20261130150000_projects.sql.",
      "integration_failed",
      { status: 503 },
    );
  }
  throw new IntegrationError(error.message || fallback, "integration_failed", { status: 502 });
}

export class SupabaseProjectStore {
  readonly mode = "supabase" as const;
  private memory = new MemoryProjectStore();

  constructor(
    private readonly user: SupabaseClient,
    private readonly admin: SupabaseClient | null,
  ) {}

  private async rows(): Promise<Project[]> {
    const { data, error } = await this.user.from("projects").select("*");
    raise(error, "Could not read projects.");
    return ((data ?? []) as Row[]).map(fromRow);
  }

  private async persist(project: Project, actor: Actor): Promise<Project> {
    if (!ownsProject(project, actor) || actor.kind !== "user") {
      throw new IntegrationError("Sign in before changing a project.", "forbidden");
    }
    const saved = await this.memory.save(
      { ...project, ownerId: actor.userId, guestKey: null },
      actor,
    );
    const { data, error } = await this.user
      .from("projects")
      .upsert({
        public_id: saved.id,
        slug: saved.slug,
        owner_id: actor.userId,
        visibility: saved.visibility,
        payload: saved,
        published_at: saved.publishedAt,
        updated_at: saved.updatedAt,
      })
      .select("*")
      .single();
    raise(error, "Could not save the project.");
    return fromRow(data as Row);
  }

  async quotaRemaining(actor: Actor): Promise<number> {
    return this.memory.quotaRemaining(actor);
  }

  async consumeQuota(actor: Actor): Promise<void> {
    this.memory.consumeQuota(actor);
  }

  async listPublished(): Promise<Project[]> {
    const { data, error } = await this.user
      .from("projects")
      .select("*")
      .eq("visibility", "published")
      .order("published_at", { ascending: false });
    raise(error, "Could not list projects.");
    return ((data ?? []) as Row[]).map(fromRow);
  }

  async listForActor(actor: Actor): Promise<Project[]> {
    if (actor.kind !== "user") return [];
    const { data, error } = await this.user.from("projects").select("*").eq("owner_id", actor.userId);
    raise(error, "Could not list your projects.");
    return ((data ?? []) as Row[]).map(fromRow).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async get(id: string): Promise<Project | null> {
    const { data, error } = await this.user.from("projects").select("*").eq("public_id", id).maybeSingle();
    raise(error, "Could not load the project.");
    return data ? fromRow(data as Row) : null;
  }

  async getBySlug(slug: string): Promise<Project | null> {
    const { data, error } = await this.user.from("projects").select("*").eq("slug", slug).maybeSingle();
    raise(error, "Could not load the project.");
    return data ? fromRow(data as Row) : null;
  }

  async getByMint(mint: string): Promise<Project | null> {
    const projects = await this.listPublished();
    return projects.find((project) => project.launch.mint === mint) ?? null;
  }

  async create(input: ProjectInput, actor: Actor): Promise<Project> {
    if (actor.kind !== "user") throw new IntegrationError("Sign in before creating a project.", "forbidden");
    const project = await this.memory.create(input, actor);
    return this.persist(project, actor);
  }

  async update(id: string, input: ProjectInput, actor: Actor, content: ContentOutput | null): Promise<Project> {
    const existing = await this.get(id);
    if (!existing) throw new IntegrationError("Project not found.", "not_found");
    this.memory = new MemoryProjectStore({ projects: [existing], scores: [], usage: {} });
    const updated = await this.memory.update(id, input, actor, content);
    return this.persist(updated, actor);
  }

  async save(project: Project, actor: Actor): Promise<Project> {
    const existing = await this.get(project.id);
    this.memory = new MemoryProjectStore({ projects: existing ? [existing] : [], scores: [], usage: this.memory.snapshot().usage });
    return this.persist(project, actor);
  }

  async setVisibility(id: string, visibility: "draft" | "published", actor: Actor): Promise<Project> {
    const existing = await this.get(id);
    if (!existing) throw new IntegrationError("Project not found.", "not_found");
    this.memory = new MemoryProjectStore({ projects: [existing], scores: [], usage: {} });
    const updated = await this.memory.setVisibility(id, visibility, actor);
    return this.persist(updated, actor);
  }

  async confirmLaunch(
    id: string,
    actor: Actor,
    proof: { mint: string; signature: string; creatorWallet: string; metadataUri: string },
  ): Promise<Project> {
    if (!this.admin) {
      throw new IntegrationError(
        "The mint was confirmed on chain, but recording it requires the Supabase secret key.",
        "integration_unconfigured",
        { missing: supabaseAdminMissing() },
      );
    }
    if (actor.kind !== "user") throw new IntegrationError("Sign in before recording a launch.", "forbidden");
    const existing = await this.get(id);
    if (!existing || existing.ownerId !== actor.userId) throw new IntegrationError("Project not found.", "not_found");
    const launch = {
      ...existing.launch,
      ...proof,
      error: null,
    };
    const payload = { ...existing, launch };
    const { data, error } = await this.admin
      .from("projects")
      .update({
        payload,
        mint: proof.mint,
        signature: proof.signature,
        creator_wallet: proof.creatorWallet,
        updated_at: new Date().toISOString(),
      })
      .eq("public_id", id)
      .eq("owner_id", actor.userId)
      .select("*")
      .single();
    raise(error, "Could not record the mint.");
    return fromRow(data as Row);
  }

  async markLaunchFailed(id: string, actor: Actor, message: string): Promise<Project> {
    const existing = await this.get(id);
    if (!existing) throw new IntegrationError("Project not found.", "not_found");
    this.memory = new MemoryProjectStore({ projects: [existing], scores: [], usage: {} });
    const updated = await this.memory.markLaunchFailed(id, actor, message);
    return this.persist(updated, actor);
  }

  async addScore(entry: ScoreEntry): Promise<void> {
    if (!this.admin) {
      throw new IntegrationError("Saving a score requires the Supabase secret key.", "integration_unconfigured", {
        missing: supabaseAdminMissing(),
      });
    }
    const { error } = await this.admin.from("project_scores").insert({
      project_public_id: entry.projectId,
      nonce: entry.nonce,
      display_name: entry.name,
      score: entry.score,
    });
    raise(error, "Could not save the score.");
  }

  async listScores(projectId: string): Promise<ScoreEntry[]> {
    const { data, error } = await this.user
      .from("project_scores")
      .select("*")
      .eq("project_public_id", projectId)
      .order("score", { ascending: false })
      .limit(10);
    raise(error, "Could not read scores.");
    return ((data ?? []) as { project_public_id: string; nonce: string; display_name: string; score: number; created_at: string }[]).map(
      (row) => ({
        projectId: row.project_public_id,
        nonce: row.nonce,
        name: row.display_name,
        score: row.score,
        createdAt: row.created_at,
      }),
    );
  }
}
