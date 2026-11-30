"use client";

import { useState } from "react";
import { shortAddress } from "@/lib/format";

export function WalletButton() {
  const [address, setAddress] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function connect() {
    const provider = window.phantom?.solana?.isPhantom
      ? window.phantom.solana
      : window.solana?.isPhantom
        ? window.solana
        : window.solflare?.isSolflare
          ? window.solflare
          : null;
    if (!provider) {
      setMessage("No Phantom or Solflare provider was found in this browser.");
      return;
    }
    try {
      const connected = await provider.connect();
      setAddress(connected.publicKey.toString());
      setMessage(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The wallet rejected the connection.");
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => void connect()}
        className="h-10 rounded-md border border-current/35 px-4 text-sm font-semibold transition-colors hover:border-current hover:bg-current/10"
      >
        {address ? shortAddress(address) : "Connect wallet"}
      </button>
      {message ? (
        <p role="status" className="absolute right-0 z-10 mt-2 w-64 rounded-md border border-charcoal/20 bg-ivory p-3 text-xs text-charcoal">
          {message}
        </p>
      ) : null}
    </div>
  );
}
