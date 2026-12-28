import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { verifyOtp } from "../api/auth";

export default function VerifyOtpScreen() {
  const { email } = useLocalSearchParams<{ email?: string }>();

  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(false);
  const [seconds, setSeconds] = useState(45);
  const [verifying, setVerifying] = useState(false);

  const disabled = code.length < 6 || verifying;

  useEffect(() => {
    if (seconds <= 0) return;

    const timer = setTimeout(() => {
      setSeconds((value) => value - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [seconds]);

  async function handleVerify() {
    if (disabled) return;

    if (!email) {
      Alert.alert("Loanify", "Email is missing. Please sign up again.");
      router.replace("/signup");
      return;
    }

    setVerifying(true);

    try {
      await verifyOtp(email, code);
      Alert.alert("Loanify", "Email verified. You can now log in.");
      router.replace("/login");
    } catch (error) {
      Alert.alert(
        "Verification failed",
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setVerifying(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <Ionicons name="mail-outline" size={26} color="#D96B43" />
            </View>

            <Text style={styles.title}>Enter verification code</Text>

            <Text style={styles.subtitle}>
              Enter the 6-digit code sent to {email ?? "your email"}.
            </Text>

            <Pressable onPress={() => router.replace("/signup")}>
              <Text style={styles.accent}>Change email</Text>
            </Pressable>
          </View>

          <Text style={styles.label}>6-Digit Code</Text>

          <View style={styles.codeContainer}>
            {Array.from({ length: 6 }, (_, index) => (
              <View
                key={index}
                style={[
                  styles.box,
                  focused &&
                    index === Math.min(code.length, 5) &&
                    styles.activeBox,
                ]}
              >
                <Text style={styles.digit}>{code[index] ?? ""}</Text>
              </View>
            ))}

            <TextInput
              style={styles.input}
              value={code}
              onChangeText={(value) =>
                setCode(value.replace(/\D/g, "").slice(0, 6))
              }
              keyboardType="number-pad"
              maxLength={6}
              editable={!verifying}
              textContentType="oneTimeCode"
              accessibilityLabel="Six digit code"
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
            />
          </View>

          <Pressable
            style={[styles.verifyButton, disabled && styles.dimmed]}
            disabled={disabled}
            onPress={handleVerify}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>
              {verifying ? "VERIFYING..." : "VERIFY CODE"}
            </Text>
          </Pressable>

          <View style={styles.resendRow}>
            <Text style={styles.subtitle}>Didn't receive the code?</Text>
            <Text style={styles.accent}>
              {seconds > 0
                ? `Resend in 00:${String(seconds).padStart(2, "0")}`
                : "Resend Code"}
            </Text>
          </View>
        </View>

        <Pressable
          style={styles.footer}
          onPress={() => router.replace("/login")}
        >
          <Text style={styles.subtitle}>
            Back to <Text style={styles.accent}>Login</Text>
          </Text>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#101C2C" },
  screen: { flex: 1, paddingHorizontal: 24, paddingBottom: 20 },
  content: {
    flex: 1,
    justifyContent: "center",
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
  },
  header: { alignItems: "center", gap: 10, marginBottom: 32 },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#122033",
    borderWidth: 1,
    borderColor: "#344052",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    color: "#CBD5E1",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },
  accent: { color: "#D96B43", fontSize: 14, fontWeight: "600" },
  label: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "500",
    textAlign: "center",
    marginBottom: 12,
  },
  codeContainer: { flexDirection: "row", gap: 8, marginBottom: 24 },
  box: {
    flex: 1,
    height: 56,
    borderRadius: 12,
    backgroundColor: "#122033",
    borderWidth: 1,
    borderColor: "#465365",
    alignItems: "center",
    justifyContent: "center",
  },
  activeBox: { borderColor: "#D96B43" },
  digit: { color: "#FFFFFF", fontSize: 22, fontWeight: "600" },
  input: { ...StyleSheet.absoluteFillObject, opacity: 0 },
  verifyButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 24,
  },
  dimmed: { opacity: 0.7 },
  buttonText: {
    color: "#101C2C",
    fontWeight: "700",
    letterSpacing: 1,
    fontSize: 14,
  },
  resendRow: { alignItems: "center", gap: 6 },
  footer: { alignItems: "center", paddingVertical: 12 },
});
