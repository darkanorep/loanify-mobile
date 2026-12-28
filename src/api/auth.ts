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

export function verifyOtp(email: string, otp: string) {
  return postJson<unknown>("/api/auth/verify-otp", { email, otp });
}
