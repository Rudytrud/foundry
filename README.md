# Foundry

Foundry is a Solana launchpad. You draft a token (by hand, or with a model when a provider key is set), then your wallet signs a Token-2022 mint. The app records the cast as launched only after the cluster confirms the signature, the on-chain name and supply match the draft, and mint authority is revoked.

## Run locally

```bash
npm install
npm run dev
```

The app listens on [http://127.0.0.1:43123](http://127.0.0.1:43123).

```bash
npm test
npm run lint
npm run build
```

Copy `.env.example` to `.env.local` and fill in what you have. Missing keys are reported on the status page and by the API. The app does not substitute a successful model draft, a confirmed mint, or a Supabase write.

Without Supabase, drafts live in `.data/casts.json` on this machine. That file is gitignored. On Vercel, drafts are refused until Supabase is configured, because the serverless disk does not keep them.

## Persistence

Apply `supabase/migrations/20261130120000_foundry.sql` to a Supabase project, then set:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
- `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`) for recording a confirmed launch

Browser roles can insert and edit their own drafts. They cannot set `status` to `published`. The server does that with the secret key after the Solana check.

## Launch path

1. Save a cast in the studio.
2. On the cast page, Phantom or Solflare builds a Token-2022 transaction: mint, metadata, full supply to the signer, then revoke mint authority.
3. The transaction is simulated. A failed simulation is not sent.
4. After the wallet signs and the cluster confirms, `POST /api/casts/[id]/publish` reads the mint back. A mismatch is stored as a failure, not as a launch.

Devnet uses `https://api.devnet.solana.com` when no RPC is set. That endpoint is public and rate limited. Mainnet has no default RPC and requires `NEXT_PUBLIC_SITE_URL` to be a public `https` origin.

Metadata JSON is served by this app at `/api/meta/[id]`. The mark is an SVG drawn from the ticker at `/api/mark/[id]`. That URI is not permanent storage. If this deployment goes away, explorers can lose the JSON. There is no Irys or Arweave upload in this build.

## Environment

See `.env.example` for the full list.
