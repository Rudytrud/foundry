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
        className="h-9 px-3 text-sm text-[#171717] hover:text-[#FF5A1F]"
      >
        {address ? shortAddress(address) : "Connect wallet"}
      </button>
      {message ? (
        <p className="absolute right-0 z-10 mt-1 w-64 border border-[#DCDAD4] bg-[#F5F4F0] p-3 text-xs text-[#73736F]">
          {message}
        </p>
      ) : null}
    </div>
  );
}
