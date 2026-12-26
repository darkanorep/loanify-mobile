import { useState } from "react";

import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import {
    SafeAreaView,
    useSafeAreaInsets,
} from "react-native-safe-area-context";

import { Ionicons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";

import {
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";

import LoanifyLogo from "../components/LoanifyLogo";

// Warm Financial Clarity
const C = {
  primary: "#101c2c",
  hover: "#122033",
  accent: "#d96b43",
  secondary: "#a13f1d",
  white: "#ffffff",
  text: "#0f172a",
  secondaryText: "#475569",
  muted: "#94a3b8",
  border: "#e2e8f0",
  input: "#f1f5f9",
};

const F = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
};

export default function LoginScreen() {
  const insets = useSafeAreaInsets();

  const [loaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [remember, setRemember] = useState(false);
  const [focused, setFocused] = useState("");

  function preview(message: string) {
    Alert.alert("Loanify", message);
  }

  function handleLogin() {
    if (!username.trim() || !password) {
      preview("Enter your username and password.");
      return;
    }

    preview("Login is not connected yet.");
  }

  if (!loaded && !fontError) {
    return <View style={{ flex: 1, backgroundColor: C.primary }} />;
  }

  return (
    <SafeAreaView style={s.safe} edges={["top", "left", "right"]}>
      <StatusBar style="light" />

      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={s.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Navy header */}
          <View style={s.header}>
            {/* Decorative bars */}
            <View
              style={s.decoration}
              pointerEvents="none"
              importantForAccessibility="no-hide-descendants"
            >
              <View style={[s.decorBar, { height: 40 }]} />
              <View style={[s.decorBar, { height: 64 }]} />

              <View
                style={[
                  s.decorBar,
                  {
                    height: 96,
                    backgroundColor: C.accent,
                  },
                ]}
              />
            </View>

            {/* Brand */}
            <View style={s.brandRow}>
              <LoanifyLogo size={32} />

              <Text style={s.brand}>
                loan<Text style={s.accent}>ify</Text>
              </Text>
            </View>

            {/* Header tagline */}
            <Text style={s.tagline}>
              Smarter loans,{"\n"}
              <Text style={s.accent}>start here.</Text>
            </Text>
          </View>

          {/* White login surface */}
          <View style={[s.surface, { paddingBottom: insets.bottom + 24 }]}>
            <View style={s.form}>
              {/* Welcome */}
              <View style={s.heading}>
                <Text style={s.title}>Welcome Back</Text>

                <Text style={s.description}>
                  Enter your username and password to access your account.
                </Text>
              </View>

              {/* Username */}
              <View style={s.field}>
                <Text style={s.label}>Username</Text>

                <View style={[s.inputBox, focused === "username" && s.focused]}>
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color={C.secondaryText}
                  />

                  <TextInput
                    style={s.input}
                    value={username}
                    onChangeText={setUsername}
                    placeholder="yourusername"
                    placeholderTextColor={C.muted}
                    autoCapitalize="none"
                    autoCorrect={false}
                    onFocus={() => setFocused("username")}
                    onBlur={() => setFocused("")}
                    accessibilityLabel="Username"
                  />
                </View>
              </View>

              {/* Password */}
              <View style={s.field}>
                <Text style={s.label}>Password</Text>

                <View style={[s.inputBox, focused === "password" && s.focused]}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={C.secondaryText}
                  />

                  <TextInput
                    style={s.input}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    placeholderTextColor={C.muted}
                    secureTextEntry={!visible}
                    autoCapitalize="none"
                    autoCorrect={false}
                    onFocus={() => setFocused("password")}
                    onBlur={() => setFocused("")}
                    accessibilityLabel="Password"
                  />

                  <Pressable
                    onPress={() => setVisible(!visible)}
                    accessibilityRole="button"
                    accessibilityLabel={
                      visible ? "Hide password" : "Show password"
                    }
                    hitSlop={8}
                  >
                    <Ionicons
                      name={visible ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color={C.secondaryText}
                    />
                  </Pressable>
                </View>
              </View>

              {/* Remember and forgot */}
              <View style={s.options}>
                <Pressable
                  style={s.row}
                  onPress={() => setRemember(!remember)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: remember }}
                >
                  <View style={[s.checkbox, remember && s.checked]}>
                    {remember && (
                      <Ionicons name="checkmark" size={14} color={C.white} />
                    )}
                  </View>

                  <Text style={s.description}>Remember Me</Text>
                </Pressable>

                <Pressable
                  onPress={() =>
                    preview("Password recovery is not connected yet.")
                  }
                >
                  <Text style={s.link}>Forgot Password?</Text>
                </Pressable>
              </View>

              {/* Login button */}
              <Pressable
                style={({ pressed }) => [s.button, pressed && s.pressed]}
                onPress={handleLogin}
                accessibilityRole="button"
              >
                <Text style={s.buttonText}>LOGIN</Text>
              </Pressable>

              {/* Divider */}
              <View style={s.divider}>
                <View style={s.line} />
                <Text style={s.small}>or continue with</Text>
                <View style={s.line} />
              </View>

              {/* Social buttons */}
              <View style={s.socialRow}>
                <Pressable
                  style={({ pressed }) => [s.social, pressed && s.pressed]}
                  onPress={() => preview("Google login is not connected yet.")}
                >
                  <Ionicons name="logo-google" size={18} color={C.white} />
                  <Text style={s.socialText}>Google</Text>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [s.social, pressed && s.pressed]}
                  onPress={() => preview("Apple login is not connected yet.")}
                >
                  <Ionicons name="logo-apple" size={20} color={C.white} />
                  <Text style={s.socialText}>Apple</Text>
                </Pressable>
              </View>
            </View>

            {/* Signup footer */}
            <View style={s.footer}>
              <Text style={s.description}>Don't have an account?</Text>

              <Pressable
                onPress={() => router.push("/signup")}
                accessibilityRole="link"
              >
                <Text style={s.link}>Signup Now</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: {
    flex: 1,
  },

  safe: {
    flex: 1,
    backgroundColor: C.primary,
  },

  scrollContent: {
    flexGrow: 1,
    backgroundColor: C.primary,
  },

  // Header
  header: {
    backgroundColor: C.primary,
    padding: 24,
    gap: 16,
    overflow: "hidden",
  },

  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  brand: {
    fontFamily: F.bold,
    fontSize: 20,
    lineHeight: 26,
    color: C.white,
  },

  accent: {
    color: C.accent,
  },

  tagline: {
    fontFamily: F.bold,
    fontSize: 28,
    lineHeight: 35,
    color: C.white,
  },

  decoration: {
    position: "absolute",
    bottom: 0,
    right: 24,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
    opacity: 0.15,
  },

  decorBar: {
    width: 16,
    backgroundColor: C.white,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },

  // Form surface
  surface: {
    flex: 1,
    backgroundColor: C.white,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 24,
  },

  form: {
    gap: 24,
  },

  heading: {
    gap: 4,
  },

  title: {
    fontFamily: F.bold,
    fontSize: 24,
    lineHeight: 31,
    color: C.text,
  },

  description: {
    fontFamily: F.regular,
    fontSize: 14,
    lineHeight: 21,
    color: C.secondaryText,
  },

  // Inputs
  field: {
    gap: 4,
  },

  label: {
    fontFamily: F.medium,
    fontSize: 12,
    lineHeight: 18,
    color: C.text,
  },

  inputBox: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    backgroundColor: C.input,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 9999,
  },

  focused: {
    backgroundColor: C.white,
    borderColor: C.primary,
  },

  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: F.regular,
    fontSize: 14,
    color: C.text,
    paddingVertical: 8,
  },

  // Options
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  options: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },

  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },

  checked: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },

  link: {
    fontFamily: F.medium,
    fontSize: 12,
    lineHeight: 18,
    color: C.secondary,
  },

  // Login button
  button: {
    minHeight: 48,
    borderRadius: 9999,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  pressed: {
    backgroundColor: C.hover,
    opacity: 0.9,
  },

  buttonText: {
    fontFamily: F.semibold,
    fontSize: 12,
    letterSpacing: 1.5,
    color: C.white,
  },

  // Divider
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },

  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: C.border,
  },

  small: {
    fontFamily: F.medium,
    fontSize: 12,
    color: C.secondaryText,
  },

  // Social buttons
  socialRow: {
    flexDirection: "row",
    gap: 8,
  },

  social: {
    flex: 1,
    minHeight: 48,
    borderRadius: 9999,
    backgroundColor: C.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  socialText: {
    fontFamily: F.medium,
    fontSize: 12,
    color: C.white,
  },

  // Footer
  footer: {
    marginTop: "auto",
    paddingTop: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 4,
  },
});
