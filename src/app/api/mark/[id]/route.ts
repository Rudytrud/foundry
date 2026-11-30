import { markSvg } from "@/lib/mark";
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
    const svg = cast
      ? markSvg({ ticker: cast.ticker, name: cast.name })
      : project?.brand?.logoSvg;
    if (!svg) return new Response("Not found", { status: 404 });
    return new Response(svg, {
      headers: {
        "content-type": "image/svg+xml; charset=utf-8",
        "cache-control": "public, max-age=300",
        "access-control-allow-origin": "*",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Mark unavailable.";
    return new Response(message, { status: 503 });
  }
}
