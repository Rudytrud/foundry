import { Keypair } from "@solana/web3.js";
import { describe, expect, it } from "vitest";
import { publishCast } from "@/lib/casts/publish";
import type { ChainReader } from "@/lib/chain/reader";
import { MemoryCastStore } from "@/lib/store/memory";
import type { CastInput } from "@/lib/types";

const input: CastInput = {
  name: "Night Shift",
  ticker: "NITE",
  tagline: "Steam on the line.",
  description: "A token for the crew that closes the works.",
  lore: "They kept the furnace fed.",
  website: "",
  twitter: "",
  telegram: "",
  decimals: 6,
  supplyBaseUnits: "1000000",
  cluster: "devnet",
};

function reader(match: boolean): ChainReader {
  return {
    async readSignature() {
      return { confirmationStatus: "confirmed", err: null, feePayer: creator };
    },
    async readMint() {
      return {
        supply: 1000000n,
        decimals: 6,
        mintAuthority: match ? null : "still-there",
        name: "Night Shift",
        symbol: "NITE",
        uri: `http://127.0.0.1:43123/api/meta/${castId}`,
      };
    },
    async readBalance() {
      return 1000000n;
    },
  };
}

const creator = Keypair.generate().publicKey.toBase58();
let castId = "";

describe("publishCast", () => {
  it("does not record a launch when the mint authority is still set", async () => {
    const store = new MemoryCastStore();
    const actor = { kind: "guest" as const, guestKey: "guest" };
    const cast = await store.create(input, actor);
    castId = cast.id;
    await expect(
      publishCast({
        store,
        actor,
        id: cast.id,
        signature: "5".repeat(87),
        mint: Keypair.generate().publicKey.toBase58(),
        creator,
        reader: reader(false),
      }),
    ).rejects.toMatchObject({ code: "conflict", retry: false });
    expect((await store.get(cast.id))?.status).toBe("failed");
  });

  it("records a launch only after the chain snapshot matches", async () => {
    const store = new MemoryCastStore();
    const actor = { kind: "guest" as const, guestKey: "guest" };
    const cast = await store.create(input, actor);
    castId = cast.id;
    const mint = Keypair.generate().publicKey.toBase58();
    const published = await publishCast({
      store,
      actor,
      id: cast.id,
      signature: "5".repeat(87),
      mint,
      creator,
      reader: reader(true),
    });
    expect(published.status).toBe("published");
    expect(published.mint).toBe(mint);
    expect((await store.listPublished()).map((item) => item.id)).toEqual([cast.id]);
  });
});
