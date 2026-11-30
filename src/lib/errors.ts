export class IntegrationError extends Error {
  readonly code:
    | "integration_unconfigured"
    | "integration_failed"
    | "forbidden"
    | "not_found"
    | "invalid"
    | "conflict";
  readonly missing: string[];
  readonly status: number;
  readonly retry: boolean;

  constructor(
    message: string,
    code: IntegrationError["code"],
    options?: { missing?: string[]; status?: number; retry?: boolean },
  ) {
    super(message);
    this.name = "IntegrationError";
    this.code = code;
    this.missing = options?.missing ?? [];
    this.retry = options?.retry ?? false;
    this.status =
      options?.status ??
      (code === "integration_unconfigured"
        ? 503
        : code === "forbidden"
          ? 401
          : code === "not_found"
            ? 404
            : code === "invalid"
              ? 400
              : code === "conflict"
                ? 409
                : 502);
  }
}

export function isIntegrationError(error: unknown): error is IntegrationError {
  return error instanceof IntegrationError;
}
