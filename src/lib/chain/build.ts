import {
  AuthorityType,
  ExtensionType,
  LENGTH_SIZE,
  TOKEN_2022_PROGRAM_ID,
  TYPE_SIZE,
  createAssociatedTokenAccountInstruction,
  createInitializeMetadataPointerInstruction,
  createInitializeMint2Instruction,
  createMintToInstruction,
  createSetAuthorityInstruction,
  getAssociatedTokenAddressSync,
  getMintLen,
} from "@solana/spl-token";
import {
  createInitializeInstruction,
  pack,
  type TokenMetadata,
} from "@solana/spl-token-metadata";
import {
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";

export const MINT_STEPS = [
  "Create the Token-2022 mint account",
  "Point the mint at its own metadata",
  "Initialize the mint with your wallet as the only mint authority",
  "Write the name, ticker, and metadata URI",
  "Create your associated token account",
  "Mint the full supply to your wallet",
  "Revoke mint authority so the supply stays fixed",
] as const;

export function metadataByteLength(input: {
  mint: PublicKey;
  name: string;
  symbol: string;
  uri: string;
}): number {
  const metadata: TokenMetadata = {
    mint: input.mint,
    name: input.name,
    symbol: input.symbol,
    uri: input.uri,
    additionalMetadata: [],
  };
  return TYPE_SIZE + LENGTH_SIZE + pack(metadata).length;
}

export function rentExemptSpace(input: {
  mint: PublicKey;
  name: string;
  symbol: string;
  uri: string;
}): { accountSpace: number; rentSpace: number } {
  const accountSpace = getMintLen([ExtensionType.MetadataPointer]);
  return {
    accountSpace,
    rentSpace: accountSpace + metadataByteLength(input),
  };
}

export function buildMintTransaction(input: {
  payer: PublicKey;
  mint: PublicKey;
  decimals: number;
  supplyBaseUnits: bigint;
  name: string;
  symbol: string;
  uri: string;
  recentBlockhash: string;
  rentLamports: number;
}): Transaction {
  const { accountSpace } = rentExemptSpace(input);
  const ata = getAssociatedTokenAddressSync(
    input.mint,
    input.payer,
    false,
    TOKEN_2022_PROGRAM_ID,
  );
  const transaction = new Transaction();
  transaction.feePayer = input.payer;
  transaction.recentBlockhash = input.recentBlockhash;
  transaction.add(
    SystemProgram.createAccount({
      fromPubkey: input.payer,
      newAccountPubkey: input.mint,
      space: accountSpace,
      lamports: input.rentLamports,
      programId: TOKEN_2022_PROGRAM_ID,
    }),
    createInitializeMetadataPointerInstruction(
      input.mint,
      input.payer,
      input.mint,
      TOKEN_2022_PROGRAM_ID,
    ),
    createInitializeMint2Instruction(
      input.mint,
      input.decimals,
      input.payer,
      null,
      TOKEN_2022_PROGRAM_ID,
    ),
    createInitializeInstruction({
      programId: TOKEN_2022_PROGRAM_ID,
      metadata: input.mint,
      updateAuthority: input.payer,
      mint: input.mint,
      mintAuthority: input.payer,
      name: input.name,
      symbol: input.symbol,
      uri: input.uri,
    }),
    createAssociatedTokenAccountInstruction(
      input.payer,
      ata,
      input.payer,
      input.mint,
      TOKEN_2022_PROGRAM_ID,
    ),
    createMintToInstruction(
      input.mint,
      ata,
      input.payer,
      input.supplyBaseUnits,
      [],
      TOKEN_2022_PROGRAM_ID,
    ),
    createSetAuthorityInstruction(
      input.mint,
      input.payer,
      AuthorityType.MintTokens,
      null,
      [],
      TOKEN_2022_PROGRAM_ID,
    ),
  );
  return transaction;
}
