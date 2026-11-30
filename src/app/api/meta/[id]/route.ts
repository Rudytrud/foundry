import { NextResponse } from "next/server";
import { metadataUri, resolveSiteUrl } from "@/lib/integrations";
import { getProjectStore } from "@/lib/projects";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const { id } = await context.params;
  try {
    const store = await getStore();
    const cast = await store.get(id);
    const project = cast ? null : await (await getProjectStore()).get(id);
    const brand = project?.brand;
    if (!cast && !brand) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
    const site = resolveSiteUrl();
    const recordId = cast?.id ?? project!.id;
    const image = site.url ? `${site.url}/api/mark/${recordId}` : null;
    return NextResponse.json(
      {
        name: cast?.name ?? brand!.name,
        symbol: cast?.ticker ?? brand!.ticker,
        description: cast?.description ?? brand!.description,
        image: brand?.imageUrl || image,
        external_url: cast?.website || project?.website || site.url,
        attributes: [],
        properties: {
          tagline: cast?.tagline ?? brand?.tagline ?? "",
          lore: cast?.lore ?? "",
          website: cast?.website ?? project?.website ?? "",
          twitter: cast?.twitter ?? project?.twitter ?? "",
          telegram: cast?.telegram ?? project?.telegram ?? "",
          metadataUri: site.url ? metadataUri(site.url, recordId) : null,
        },
      },
      {
        headers: {
          "cache-control": "no-store",
          "access-control-allow-origin": "*",
        },
      },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Metadata is unavailable.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
