import { randomBytes } from "node:crypto";

const ALPHABET = "0123456789abcdefghjkmnpqrstvwxyz";

export function createPublicId(): string {
  const bytes = randomBytes(10);
  let id = "";
  for (const byte of bytes) {
    id += ALPHABET[byte % ALPHABET.length];
  }
  return id;
}

export function createGuestKey(): string {
  return randomBytes(24).toString("hex");
}
