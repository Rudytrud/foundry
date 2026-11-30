import { PageHeader } from "@/components/page-header";
import { SiteFrame } from "@/components/site-frame";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <SiteFrame>
      <PageHeader eyebrow="[Legal] 02" title="Terms" />
      <article className="page-grid py-12 lg:py-16">
        <p className="max-w-2xl leading-relaxed text-muted-foreground">
          {"Foundry prepares transactions for you to sign in your own wallet. It does not custody assets, request seed phrases, or sign for you. Devnet tokens have no market value. Mainnet transactions spend real SOL. Published sites are your content. You are responsible for the names, copy, and images you launch."}
        </p>
      </article>
    </SiteFrame>
  );
}
