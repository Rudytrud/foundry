import { markSvg } from "@/lib/mark";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const { id } = await context.params;
  try {
    const store = await getStore();
    const cast = await store.get(id);
    if (!cast) return new Response("Not found", { status: 404 });
    return new Response(markSvg({ ticker: cast.ticker, name: cast.name }), {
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
