import { NextResponse } from "next/server";
import { isIntegrationError } from "@/lib/errors";

export function jsonError(error: unknown) {
  if (isIntegrationError(error)) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
        missing: error.missing,
        retry: error.retry,
      },
      { status: error.status },
    );
  }
  console.error(error);
  return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
}
