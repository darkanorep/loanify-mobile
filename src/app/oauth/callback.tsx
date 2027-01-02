import { router } from "expo-router";
import { useEffect } from "react";

// Catches the loanifymobile://oauth/callback deep link so Expo Router does not
// show "Unmatched Route". The sign-in itself is handled in src/api/google.ts.
export default function OAuthCallback() {
  useEffect(() => {
    if (router.canGoBack()) router.back();
    else router.replace("/login");
  }, []);

  return null;
}
