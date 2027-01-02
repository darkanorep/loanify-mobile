import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";

import { saveToken, Session, User } from "../api/session";
import { postJson } from "./client";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;
// Must match the redirect in oauth.controller.js.
const REDIRECT_URL = "loanifymobile://oauth/callback";

/** Resolves null if the user closes the browser. */
export async function signInWithGoogle(): Promise<User | null> {
  const result = await WebBrowser.openAuthSessionAsync(
    `${BASE_URL}/api/auth/google/mobile`,
    REDIRECT_URL,
  );
  if (result.type !== "success") return null;

  const { queryParams } = Linking.parse(result.url);
  const code = queryParams?.code;
  if (typeof code !== "string") {
    throw new Error("Google login failed. Please try again.");
  }

  const { token, user } = await postJson<Session>(
    "/api/auth/google/mobile/exchange",
    { code },
  );
  await saveToken(token);
  return user;
}
