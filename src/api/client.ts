const BASE_URL = process.env.EXPO_PUBLIC_API_URL;
const TIMEOUT_MS = 15000;

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public data?: { email?: string } | null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function postJson<T>(path: string, body: unknown): Promise<T> {
  if (!BASE_URL) {
    throw new ApiError("EXPO_PUBLIC_API_URL is not set.");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    // Development only. Never log the body: it can contain passwords and OTPs.
    if (__DEV__) console.log("POST", `${BASE_URL}${path}`);

    const response = await fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    // The body may be empty or not JSON (e.g. a proxy error page).
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      // Development only: shows why the server rejected the request.
      if (__DEV__) {
        console.log("API error", response.status, path, JSON.stringify(data));
      }

      const raw = data?.message ?? data?.error;
      const message = Array.isArray(raw) ? raw.join("\n") : raw;

      throw new ApiError(
        typeof message === "string"
          ? message
          : `Request failed (${response.status}).`,
        response.status,
        data,
      );
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    throw new ApiError(
      controller.signal.aborted
        ? "The server took too long to respond."
        : "Cannot reach the server. Check your connection.",
    );
  } finally {
    clearTimeout(timer);
  }
}
