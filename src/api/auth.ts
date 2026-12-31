import { postJson } from "./client";

export type RegisterPayload = {
  first_name: string;
  middle_name?: string;
  last_name: string;
  email: string;
  phone_number: string;
  username: string;
  password: string;
};

export function register(payload: RegisterPayload) {
  return postJson<unknown>("/api/auth/register", payload);
}

export function login(username: string, password: string) {
  return postJson("/api/auth/login", { username, password });
}

export async function verifyOtp(email: string, otp: string): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(
      `${process.env.EXPO_PUBLIC_API_URL}/api/auth/verify-otp`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
        signal: controller.signal,
      },
    );

    if (response.ok) return true;

    const data = await response.json().catch(() => null);
    if (response.status === 400 && data?.error === "Invalid OTP") return false;

    throw new Error(data?.error ?? `Request failed (${response.status})`);
  } finally {
    clearTimeout(timeout);
  }
}

export async function resendOtp(email: string): Promise<void> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(
      `${process.env.EXPO_PUBLIC_API_URL}/api/auth/resend-otp`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
        signal: controller.signal,
      },
    );

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(data?.error ?? "Couldn't resend the code.");
    }
  } finally {
    clearTimeout(timeout);
  }
}
