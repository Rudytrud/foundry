import { IntegrationError } from "@/lib/errors";
import { createPublicId } from "@/lib/ids";
import {
  createProject,
  ownsProject,
  slugify,
  type ContentOutput,
  type Project,
  type ProjectInput,
  type ScoreEntry,
} from "@/lib/projects/model";
import type { Actor as SessionActor } from "@/lib/types";

export type ProjectSnapshot = {
  projects: Project[];
  scores: ScoreEntry[];
  usage: Record<string, { day: string; count: number }>;
};

function actorKey(actor: SessionActor): string {
  return actor.kind === "user" ? `user:${actor.userId}` : `guest:${actor.guestKey}`;
}

export class MemoryProjectStore {
  readonly mode = "local" as const;
  private projects: Project[];
  private scores: ScoreEntry[];
  private usage: Record<string, { day: string; count: number }>;

  constructor(initial?: Partial<ProjectSnapshot>) {
    this.projects = (initial?.projects ?? []).map((project) => structuredClone(project));
    this.scores = (initial?.scores ?? []).map((score) => ({ ...score }));
    this.usage = { ...(initial?.usage ?? {}) };
  }

  snapshot(): ProjectSnapshot {
    return {
      projects: this.projects.map((project) => structuredClone(project)),
      scores: this.scores.map((score) => ({ ...score })),
      usage: { ...this.usage },
    };
  }

  private uniqueSlug(base: string, selfId: string): string {
    let slug = base;
    let n = 2;
    while (this.projects.some((project) => project.slug === slug && project.id !== selfId)) {
      slug = `${base}-${n}`;
      n += 1;
    }
    return slug;
  }

  private require(id: string): Project {
    const project = this.projects.find((item) => item.id === id);
    if (!project) throw new IntegrationError("Project not found.", "not_found");
    return project;
  }

  private requireOwner(id: string, actor: SessionActor): Project {
    const project = this.require(id);
    if (!ownsProject(project, actor)) {
      throw new IntegrationError("That project belongs to another account.", "forbidden", { status: 403 });
    }
    return project;
  }

  quotaRemaining(actor: SessionActor, limit = Number(process.env.FOUNDRY_DAILY_QUOTA || 24)): number {
    const day = new Date().toISOString().slice(0, 10);
    const current = this.usage[actorKey(actor)];
    const count = current?.day === day ? current.count : 0;
    return Math.max(0, limit - count);
  }

  consumeQuota(actor: SessionActor): void {
    const limit = Number(process.env.FOUNDRY_DAILY_QUOTA || 24);
    if (this.quotaRemaining(actor, limit) < 1) {
      throw new IntegrationError("The daily generation quota for this session is used.", "conflict", {
        status: 429,
      });
    }
    const day = new Date().toISOString().slice(0, 10);
    const key = actorKey(actor);
    const current = this.usage[key];
    const count = current?.day === day ? current.count : 0;
    this.usage[key] = { day, count: count + 1 };
  }

  async listPublished(): Promise<Project[]> {
    return this.projects
      .filter((project) => project.visibility === "published")
      .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  }

  async listForActor(actor: SessionActor): Promise<Project[]> {
    return this.projects
      .filter((project) => ownsProject(project, actor))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async get(id: string): Promise<Project | null> {
    return this.projects.find((project) => project.id === id) ?? null;
  }

  async getBySlug(slug: string): Promise<Project | null> {
    return this.projects.find((project) => project.slug === slug) ?? null;
  }

  async getByMint(mint: string): Promise<Project | null> {
    return this.projects.find((project) => project.launch.mint === mint) ?? null;
  }

  async create(input: ProjectInput, actor: SessionActor): Promise<Project> {
    const project = createProject(createPublicId(), input, actor);
    this.projects.push(project);
    return structuredClone(project);
  }

  async update(
    id: string,
    input: ProjectInput,
    actor: SessionActor,
    content: ContentOutput | null,
  ): Promise<Project> {
    const project = this.requireOwner(id, actor);
    const proof = project.launch;
    Object.assign(project, input, {
      prompt: input.prompt,
      launch: {
        ...proof,
        mint: proof.mint,
        signature: proof.signature,
        creatorWallet: proof.creatorWallet,
      },
      updatedAt: new Date().toISOString(),
    });
    if (content) project.content = content;
    return structuredClone(project);
  }

  async save(project: Project, actor: SessionActor): Promise<Project> {
    const current = this.requireOwner(project.id, actor);
    const proof = current.launch;
    const slugBase = project.brand ? slugify(project.brand.name) : project.slug;
    const next: Project = {
      ...project,
      slug: project.visibility === "published" ? current.slug : this.uniqueSlug(slugBase, project.id),
      ownerId: current.ownerId,
      guestKey: current.guestKey,
      launch: {
        ...project.launch,
        mint: proof.mint,
        signature: proof.signature,
        creatorWallet: proof.creatorWallet,
      },
    };
    const index = this.projects.findIndex((item) => item.id === project.id);
    this.projects[index] = next;
    return structuredClone(next);
  }

  async setVisibility(id: string, visibility: "draft" | "published", actor: SessionActor): Promise<Project> {
    const project = this.requireOwner(id, actor);
    if (visibility === "published" && !project.validation?.ok) {
      throw new IntegrationError("Publish is blocked until the Validation Agent passes.", "invalid");
    }
    project.visibility = visibility;
    project.updatedAt = new Date().toISOString();
    if (visibility === "published") {
      if (project.slug.startsWith("draft-") && project.brand) {
        project.slug = this.uniqueSlug(slugify(project.brand.name), project.id);
      }
      project.publishedAt = project.publishedAt ?? new Date().toISOString();
    }
    return structuredClone(project);
  }

  async confirmLaunch(
    id: string,
    actor: SessionActor,
    proof: { mint: string; signature: string; creatorWallet: string; metadataUri: string },
  ): Promise<Project> {
    const project = this.requireOwner(id, actor);
    if (project.launch.mint && project.launch.signature) {
      if (project.launch.signature === proof.signature && project.launch.mint === proof.mint) return structuredClone(project);
      throw new IntegrationError("This project already has a confirmed mint.", "conflict");
    }
    const duplicate = this.projects.find(
      (item) => item.id !== id && (item.launch.mint === proof.mint || item.launch.signature === proof.signature),
    );
    if (duplicate) throw new IntegrationError("That mint or signature is already recorded.", "conflict");
    project.launch = {
      ...project.launch,
      mint: proof.mint,
      signature: proof.signature,
      creatorWallet: proof.creatorWallet,
      metadataUri: proof.metadataUri,
      error: null,
    };
    project.updatedAt = new Date().toISOString();
    return structuredClone(project);
  }

  async markLaunchFailed(id: string, actor: SessionActor, error: string): Promise<Project> {
    const project = this.requireOwner(id, actor);
    if (project.launch.mint) {
      throw new IntegrationError("A confirmed mint cannot be marked failed.", "conflict");
    }
    project.launch = { ...project.launch, error };
    project.updatedAt = new Date().toISOString();
    return structuredClone(project);
  }

  async addScore(entry: ScoreEntry): Promise<void> {
    if (this.scores.some((score) => score.nonce === entry.nonce)) {
      throw new IntegrationError("That game session was already submitted.", "conflict");
    }
    this.scores.push(entry);
  }

  async listScores(projectId: string): Promise<ScoreEntry[]> {
    return this.scores
      .filter((score) => score.projectId === projectId)
      .sort((a, b) => b.score - a.score || a.createdAt.localeCompare(b.createdAt))
      .slice(0, 10);
  }
}
