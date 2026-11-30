import { IntegrationError } from "@/lib/errors";

export function scoreFromSession(input: {
  hits: number;
  durationMs: number;
  rounds: number;
}): number {
  if (!Number.isInteger(input.hits) || input.hits < 0 || input.hits > input.rounds) {
    throw new IntegrationError("That score does not match a finished game.", "invalid");
  }
  if (!Number.isFinite(input.durationMs) || input.durationMs < input.hits * 120) {
    throw new IntegrationError("The reported game was faster than the client allows.", "invalid");
  }
  if (input.durationMs > 1000 * 60 * 15) {
    throw new IntegrationError("That game session expired.", "invalid");
  }
  return input.hits * 100;
}
