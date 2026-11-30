import { PageHeader } from "@/components/page-header";
import { SiteFrame } from "@/components/site-frame";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <SiteFrame>
      <PageHeader eyebrow="[Legal] 01" title="Privacy" tone="charcoal" />
      <article className="page-grid py-12 pb-24 lg:py-16">
        <p className="max-w-2xl border-l-2 border-orange pl-6 text-lg leading-relaxed">
          {"Account email is stored by Supabase when that integration is configured. Without it, a local guest key in an httpOnly cookie identifies drafts on this machine. Wallet public keys are stored only after you sign a confirmed deployment. Prompts are sent to the configured model provider when you run Brand or Content. Provider keys stay on the server."}
        </p>
      </article>
    </SiteFrame>
  );
}
