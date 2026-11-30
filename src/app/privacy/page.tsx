import { SiteFrame } from "@/components/site-frame";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <SiteFrame>
      <article className="mx-auto max-w-3xl px-5 py-14">
        <h1 className="font-display text-5xl">Privacy</h1>
        <p className="mt-6 text-[#73736F]">
          Account email is stored by Supabase when that integration is configured. Without it, a local guest key in an httpOnly cookie identifies drafts on this machine. Wallet public keys are stored only after you sign a confirmed deployment. Prompts are sent to the configured model provider when you run Brand or Content. Provider keys stay on the server.
        </p>
      </article>
    </SiteFrame>
  );
}
