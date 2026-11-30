export type Cluster = "devnet" | "mainnet-beta";

export type CastStatus = "draft" | "published" | "failed";

export type Actor =
  | { kind: "user"; userId: string }
  | { kind: "guest"; guestKey: string };

export type CastInput = {
  name: string;
  ticker: string;
  tagline: string;
  description: string;
  lore: string;
  website: string;
  twitter: string;
  telegram: string;
  decimals: number;
  supplyBaseUnits: string;
  cluster: Cluster;
  aiUsed?: boolean;
};

export type Cast = CastInput & {
  id: string;
  ownerId: string | null;
  guestKey: string | null;
  status: CastStatus;
  metadataUri: string | null;
  mint: string | null;
  signature: string | null;
  creatorWallet: string | null;
  error: string | null;
  aiUsed: boolean;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

export type CastForm = {
  name: string;
  ticker: string;
  tagline: string;
  description: string;
  lore: string;
  website: string;
  twitter: string;
  telegram: string;
  decimals: number;
  supplyHuman: string;
  cluster: Cluster;
};

export const EMPTY_FORM: CastForm = {
  name: "",
  ticker: "",
  tagline: "",
  description: "",
  lore: "",
  website: "",
  twitter: "",
  telegram: "",
  decimals: 6,
  supplyHuman: "1000000000",
  cluster: "devnet",
};
