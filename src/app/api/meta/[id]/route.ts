import { NextResponse } from "next/server";
import { metadataUri, resolveSiteUrl } from "@/lib/integrations";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const { id } = await context.params;
  try {
    const store = await getStore();
    const cast = await store.get(id);
    if (!cast) {
      return NextResponse.json({ error: "Cast not found." }, { status: 404 });
    }
    const site = resolveSiteUrl();
    const image = site.url ? `${site.url}/api/mark/${cast.id}` : null;
    return NextResponse.json(
      {
        name: cast.name,
        symbol: cast.ticker,
        description: cast.description,
        image,
        external_url: cast.website || site.url,
        attributes: [],
        properties: {
          tagline: cast.tagline,
          lore: cast.lore,
          website: cast.website,
          twitter: cast.twitter,
          telegram: cast.telegram,
          metadataUri: site.url ? metadataUri(site.url, cast.id) : null,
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
