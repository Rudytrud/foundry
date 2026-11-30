import { SiteFrame } from "@/components/site-frame";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <SiteFrame>
      <article className="mx-auto max-w-3xl px-5 py-14">
        <h1 className="font-display text-5xl">Terms</h1>
        <p className="mt-6 text-[#73736F]">
          Foundry prepares transactions for you to sign in your own wallet. It does not custody assets, request seed phrases, or sign for you. Devnet tokens have no market value. Mainnet transactions spend real SOL. Published sites are your content. You are responsible for the names, copy, and images you launch.
        </p>
      </article>
    </SiteFrame>
  );
}
