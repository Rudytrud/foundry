import { describe, expect, it } from "vitest";
import { decidePublish } from "@/lib/chain/decide";

const expected = {
  supplyBaseUnits: 1000n,
  decimals: 6,
  name: "Night Shift",
  symbol: "NITE",
  uri: "https://foundry.example/api/meta/abc",
  creator: "creator",
};

const mint = {
  supply: 1000n,
  decimals: 6,
  mintAuthority: null,
  name: "Night Shift",
  symbol: "NITE",
  uri: expected.uri,
};

describe("decidePublish", () => {
  it("waits when the signature is not confirmed", () => {
    const decision = decidePublish({
      expected,
      signature: { confirmationStatus: "processed", err: null, feePayer: "creator" },
      mint,
      recipientBalance: 1000n,
    });
    expect(decision).toMatchObject({ ok: false, retry: true });
  });

  it("rejects a mint that can still be inflated", () => {
    const decision = decidePublish({
      expected,
      signature: { confirmationStatus: "confirmed", err: null, feePayer: "creator" },
      mint: { ...mint, mintAuthority: "creator" },
      recipientBalance: 1000n,
    });
    expect(decision).toMatchObject({ ok: false, retry: false });
  });

  it("accepts a confirmed fixed-supply mint that matches the cast", () => {
    const decision = decidePublish({
      expected,
      signature: { confirmationStatus: "finalized", err: null, feePayer: "creator" },
      mint,
      recipientBalance: 1000n,
    });
    expect(decision).toEqual({ ok: true });
  });
});
