import { TOKEN_2022_PROGRAM_ID } from "@solana/spl-token";
import { Keypair, PublicKey, SystemProgram } from "@solana/web3.js";
import { describe, expect, it } from "vitest";
import { buildMintTransaction, MINT_STEPS } from "@/lib/chain/build";

describe("buildMintTransaction", () => {
  it("builds the fixed-supply Token-2022 plan without signing it", () => {
    const payer = Keypair.generate().publicKey;
    const mint = Keypair.generate().publicKey;
    const tx = buildMintTransaction({
      payer,
      mint,
      decimals: 6,
      supplyBaseUnits: 1_000_000n,
      name: "Night Shift",
      symbol: "NITE",
      uri: "https://foundry.example/api/meta/abc",
      recentBlockhash: "11111111111111111111111111111111",
      rentLamports: 2_000_000,
    });
    expect(tx.instructions).toHaveLength(MINT_STEPS.length);
    expect(tx.feePayer?.equals(payer)).toBe(true);
    expect(tx.instructions[0]?.programId.equals(SystemProgram.programId)).toBe(true);
    expect(tx.instructions.at(-1)?.programId.equals(TOKEN_2022_PROGRAM_ID)).toBe(true);
    expect(tx.signatures).toHaveLength(0);
    expect(mint).toBeInstanceOf(PublicKey);
  });
});
