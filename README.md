# Foundry

Foundry turns one prompt into a launch project: brand, website, one of three utilities, launch copy, and an optional Token-2022 mint. A mint is recorded only after the cluster confirms the signature, the name, the ticker, the supply, and the metadata URI.

The public site for a published project is `/p/project-name`.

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

## Agents

Run agents from the project workspace. Brand and Content call the configured model. Design, Build, Validation, and Launch are deterministic. If no model key is set, Brand can still assemble a geometric identity from a name and ticker you typed, and it records that the model was not called. Content stops until you write the copy or add a key. Image artwork is requested only when `IMAGE_PROVIDER=openai`. Otherwise the mark is geometric.

## Persistence

Apply both files in `supabase/migrations` to a Supabase project, then set:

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
