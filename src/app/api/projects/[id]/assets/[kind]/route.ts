import { bannerSvg, ownsProject } from "@/lib/projects/model";
import { getProjectStore } from "@/lib/projects";
import { readActor } from "@/lib/session";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string; kind: string }> };

export async function GET(_request: Request, context: Context) {
  const { id, kind } = await context.params;
  const store = await getProjectStore();
  const project = await store.get(id);
  const { actor } = await readActor();
  if (!project || !project.brand) return new Response("Not found", { status: 404 });
  if (project.visibility !== "published" && (!actor || !ownsProject(project, actor))) {
    return new Response("Not found", { status: 404 });
  }
  if (kind !== "logo" && kind !== "profile" && kind !== "x" && kind !== "dex" && kind !== "metadata") {
    return new Response("Not found", { status: 404 });
  }
  if (kind === "metadata") {
    return Response.json({
      name: project.brand.name,
      symbol: project.brand.ticker,
      description: project.brand.description,
      image: project.brand.imageUrl,
      artwork: project.brand.artwork,
      artworkNote: project.brand.artworkNote,
      external_url: project.website || null,
      properties: {
        bio: project.content?.bio ?? "",
        announcement: project.content?.announcement ?? "",
      },
    });
  }
  const svg =
    kind === "logo" || kind === "profile"
      ? project.brand.logoSvg
      : bannerSvg(kind === "dex" ? "dex" : "x", project.brand);
  return new Response(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "content-disposition": `attachment; filename="${project.slug}-${kind}.svg"`,
    },
  });
}
