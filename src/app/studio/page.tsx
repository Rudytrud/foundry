import { redirect } from "next/navigation";

export default async function StudioRedirect({
  searchParams,
}: {
  searchParams: Promise<{ prompt?: string }>;
}) {
  const params = await searchParams;
  redirect(params.prompt ? `/build?prompt=${encodeURIComponent(params.prompt)}` : "/build");
}
