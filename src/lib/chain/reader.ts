import { getMint, getTokenMetadata, TOKEN_2022_PROGRAM_ID, getAssociatedTokenAddressSync } from "@solana/spl-token";
import { Connection, PublicKey } from "@solana/web3.js";
import type { MintSnapshot, SignatureSnapshot } from "@/lib/chain/decide";

export type ChainReader = {
  readSignature(signature: string): Promise<SignatureSnapshot>;
  readMint(mint: string): Promise<MintSnapshot>;
  readBalance(mint: string, owner: string): Promise<bigint | null>;
};

export function solanaReader(connection: Connection): ChainReader {
  return {
    async readSignature(signature) {
      const tx = await connection.getTransaction(signature, {
        commitment: "confirmed",
        maxSupportedTransactionVersion: 0,
      });
      if (!tx) return null;
      const feePayer = tx.transaction.message.staticAccountKeys[0]?.toBase58() ?? null;
      const status = await connection.getSignatureStatus(signature, {
        searchTransactionHistory: true,
      });
      return {
        confirmationStatus: status.value?.confirmationStatus ?? (tx.meta ? "confirmed" : null),
        err: tx.meta?.err ?? status.value?.err ?? null,
        feePayer,
      };
    },
    async readMint(mint) {
      const address = new PublicKey(mint);
      try {
        const account = await getMint(connection, address, "confirmed", TOKEN_2022_PROGRAM_ID);
        const metadata = await getTokenMetadata(
          connection,
          address,
          "confirmed",
          TOKEN_2022_PROGRAM_ID,
        );
        return {
          supply: account.supply,
          decimals: account.decimals,
          mintAuthority: account.mintAuthority?.toBase58() ?? null,
          name: metadata?.name ?? null,
          symbol: metadata?.symbol ?? null,
          uri: metadata?.uri ?? null,
        };
      } catch {
        return null;
      }
    },
    async readBalance(mint, owner) {
      try {
        const ata = getAssociatedTokenAddressSync(
          new PublicKey(mint),
          new PublicKey(owner),
          false,
          TOKEN_2022_PROGRAM_ID,
        );
        const balance = await connection.getTokenAccountBalance(ata, "confirmed");
        return BigInt(balance.value.amount);
      } catch {
        return null;
      }
    },
  };
}
