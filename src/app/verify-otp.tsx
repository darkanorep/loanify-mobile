import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { resendOtp, verifyOtp } from "../api/auth";
import OtpInput, { OtpStatus } from "../components/OtpInput";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

export default function VerifyOtpScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email?: string }>();
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<OtpStatus>("idle");
  const [message, setMessage] = useState("");
  const [isResending, setIsResending] = useState(false);
  const canVerify =
    code.length === CODE_LENGTH && status === "idle" && !isResending;
  // A code was just sent when this screen opens, so start counting down.
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const canResend =
    !isResending &&
    cooldown === 0 &&
    status !== "verifying" &&
    status !== "success";

  useEffect(() => {
    if (cooldown === 0) return;
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (!email) {
      setMessage("Email is missing. Go back and sign up again.");
      return;
    }
    setIsResending(true);
    setMessage("");
    try {
      await resendOtp(email);
      setCode("");
      setStatus("idle");
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setMessage("A new code was sent. Check your email.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Couldn't resend the code.",
      );
    } finally {
      setIsResending(false);
    }
  };

  const handleChange = (next: string) => {
    setCode(next);
    setStatus("idle");
    setMessage("");
  };

  const handleVerify = async () => {
    if (!email) {
      setMessage("Email is missing. Go back and sign up again.");
      return;
    }
    setStatus("verifying");
    setMessage("");
    try {
      const isValid = await verifyOtp(email, code);
      setStatus(isValid ? "success" : "error");
      if (!isValid) setMessage("Wrong code. Check it and try again.");
    } catch {
      setStatus("idle");
      setMessage("Couldn't verify the code. Please try again.");
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.page}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <View style={styles.iconCircle}>
              <Ionicons name="mail-outline" size={24} color="#d96b43" />
            </View>

            <Text style={styles.title}>Enter verification code</Text>

            <Text style={styles.description}>
              Enter the {CODE_LENGTH}-digit code sent to {email ?? "your email"}
              .
            </Text>

            <Pressable
              onPress={() =>
                router.replace({
                  pathname: "/login",
                  params: { mode: "signup" },
                })
              }
              hitSlop={8}
            >
              <Text style={styles.link}>Change email</Text>
            </Pressable>

            <View style={styles.fields}>
              <Text style={styles.label}>{CODE_LENGTH}-Digit Code</Text>
              <OtpInput
                value={code}
                onChange={handleChange}
                length={CODE_LENGTH}
                status={status}
                onSuccessAnimationEnd={() => router.replace("/login")}
              />
              {message ? (
                <Text
                  style={styles.description}
                  accessibilityLiveRegion="polite"
                >
                  {message}
                </Text>
              ) : null}
            </View>

            <Pressable
              onPress={handleVerify}
              disabled={!canVerify}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canVerify }}
              style={[
                styles.verifyButton,
                canVerify && styles.verifyButtonReady,
              ]}
            >
              <Text
                style={[styles.buttonText, canVerify && styles.buttonTextReady]}
              >
                {status === "verifying" ? "VERIFYING..." : "VERIFY CODE"}
              </Text>
            </Pressable>

            <View style={styles.resend}>
              <Text style={styles.description}>
                Didn&apos;t receive the code?
              </Text>
              <Pressable
                onPress={handleResend}
                disabled={!canResend}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityState={{ disabled: !canResend }}
              >
                <Text style={[styles.link, !canResend && styles.linkDisabled]}>
                  {isResending
                    ? "Sending..."
                    : cooldown > 0
                      ? `Resend Code in ${cooldown}s`
                      : "Resend Code"}
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.description}>Back to </Text>
            <Pressable onPress={() => router.replace("/login")} hitSlop={8}>
              <Text style={styles.link}>Login</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#101c2c",
  },

  flex: {
    flex: 1,
  },

  page: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 24,
    justifyContent: "space-between",
    gap: 32,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },

  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#122033",
    borderWidth: 1,
    borderColor: "#334155",
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 24,
    lineHeight: 31,
    color: "#ffffff",
    textAlign: "center",
  },

  description: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 14,
    lineHeight: 21,
    color: "#cbd5e1",
    textAlign: "center",
  },

  link: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 14,
    color: "#d96b43",
  },

  linkDisabled: {
    opacity: 0.5,
  },

  fields: {
    width: "100%",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
  },

  label: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 12,
    color: "#ffffff",
  },

  verifyButton: {
    width: "100%",
    minHeight: 48,
    borderRadius: 9999,
    backgroundColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },

  verifyButtonReady: {
    backgroundColor: "#d96b43",
  },

  buttonText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 12,
    letterSpacing: 1,
    color: "#475569",
  },

  buttonTextReady: {
    color: "#101c2c",
  },

  resend: {
    alignItems: "center",
    gap: 4,
    marginTop: 8,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
});
