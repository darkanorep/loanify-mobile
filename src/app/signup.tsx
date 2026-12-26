import React, { useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Modal,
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

// Warm Financial Clarity
const colors = {
  primary: "#101c2c",
  primaryHover: "#122033",
  secondary: "#a13f1d",
  accent: "#d96b43",
  white: "#ffffff",
  neutral: "#f7f9ff",
  surfaceDim: "#f8fafc",
  container: "#f1f5f9",
  text: "#0f172a",
  secondaryText: "#475569",
  muted: "#94a3b8",
  border: "#e2e8f0",
  logoBorder: "rgba(255,255,255,0.14)",
};

const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

const fonts = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
};

const countries = [
  { name: "Philippines", flag: "🇵🇭", code: "+63" },
  { name: "United States", flag: "🇺🇸", code: "+1" },
  { name: "Singapore", flag: "🇸🇬", code: "+65" },
  { name: "United Kingdom", flag: "🇬🇧", code: "+44" },
];

type FieldProps = {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  icon?: React.ComponentProps<typeof Ionicons>["name"];
  password?: boolean;
  keyboardType?: "default" | "email-address";
  capitalize?: "none" | "words";
};

function FormField({
  label,
  placeholder,
  value,
  onChange,
  icon,
  password = false,
  keyboardType = "default",
  capitalize = "none",
}: FieldProps) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <View style={[styles.inputBox, focused && styles.inputFocused]}>
        {icon && (
          <Ionicons name={icon} size={20} color={colors.secondaryText} />
        )}

        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          keyboardType={keyboardType}
          autoCapitalize={capitalize}
          autoCorrect={false}
          secureTextEntry={password && !visible}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={label}
        />

        {password && (
          <Pressable
            onPress={() => setVisible(!visible)}
            accessibilityRole="button"
            accessibilityLabel={visible ? "Hide password" : "Show password"}
            hitSlop={8}
          >
            <Ionicons
              name={visible ? "eye-off-outline" : "eye-outline"}
              size={18}
              color={colors.secondaryText}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

export default function SignupScreen() {
  const insets = useSafeAreaInsets();

  const [loaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [suffix, setSuffix] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);

  const [country, setCountry] = useState(countries[0]);
  const [countryOpen, setCountryOpen] = useState(false);
  const [phoneFocused, setPhoneFocused] = useState(false);

  function preview(message: string) {
    Alert.alert("Loanify", message);
  }

  function handleSignup() {
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !username.trim() ||
      !password
    ) {
      Alert.alert("Missing fields", "Please complete the required fields.");
      return;
    }

    if (!agreed) {
      Alert.alert(
        "Agreement required",
        "Please agree to the Terms of Service and Privacy Policy.",
      );
      return;
    }

    preview("The signup form is ready. API submission is pending.");
  }

  if (!loaded && !fontError) {
    return <View style={styles.loading} />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <StatusBar style="light" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand header */}
          <View style={styles.header}>
            <View
              style={styles.decoration}
              pointerEvents="none"
              importantForAccessibility="no-hide-descendants"
            >
              <View style={[styles.decorBar, { height: 40 }]} />
              <View style={[styles.decorBar, { height: 64 }]} />
              <View
                style={[
                  styles.decorBar,
                  { height: 96, backgroundColor: colors.accent },
                ]}
              />
            </View>

            <View style={styles.brandRow}>
              <View style={styles.logo}>
                <View style={[styles.logoBar, { height: 8 }]} />
                <View style={[styles.logoBar, { height: 12 }]} />
                <View
                  style={[
                    styles.logoBar,
                    { height: 16, backgroundColor: colors.accent },
                  ]}
                />
              </View>

              <Text style={styles.brandText}>
                loan<Text style={styles.accentText}>ify</Text>
              </Text>
            </View>

            <Text style={styles.headerTitle}>
              Join loanify, <Text style={styles.accentText}>start smart.</Text>
            </Text>
          </View>

          {/* White signup surface */}
          <View
            style={[styles.main, { paddingBottom: insets.bottom + spacing.xl }]}
          >
            <View style={styles.formContent}>
              <Text style={styles.title}>Create an account?</Text>

              {/* First and middle name */}
              <View style={styles.row}>
                <View style={styles.flex}>
                  <FormField
                    label="First Name"
                    placeholder="First name"
                    value={firstName}
                    onChange={setFirstName}
                    capitalize="words"
                  />
                </View>

                <View style={styles.flex}>
                  <FormField
                    label="Middle Name"
                    placeholder="Middle name"
                    value={middleName}
                    onChange={setMiddleName}
                    capitalize="words"
                  />
                </View>
              </View>

              {/* Last name and suffix */}
              <View style={styles.row}>
                <View style={styles.flex}>
                  <FormField
                    label="Last Name"
                    placeholder="Last name"
                    value={lastName}
                    onChange={setLastName}
                    capitalize="words"
                  />
                </View>

                <View style={styles.flex}>
                  <FormField
                    label="Suffix"
                    placeholder="Jr., Sr., III"
                    value={suffix}
                    onChange={setSuffix}
                  />
                </View>
              </View>

              {/* Phone number */}
              <View style={styles.field}>
                <Text style={styles.label}>Phone Number</Text>

                <View
                  style={[
                    styles.inputBox,
                    styles.phoneBox,
                    phoneFocused && styles.inputFocused,
                  ]}
                >
                  <Pressable
                    style={styles.countryButton}
                    onPress={() => setCountryOpen(true)}
                    accessibilityRole="button"
                    accessibilityLabel={`Country code ${country.code}`}
                  >
                    <Text style={styles.flag}>{country.flag}</Text>
                    <Text style={styles.countryCode}>{country.code}</Text>

                    <Ionicons
                      name="chevron-down"
                      size={14}
                      color={colors.secondaryText}
                    />
                  </Pressable>

                  <TextInput
                    style={styles.input}
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="9xx xxx xxxx"
                    placeholderTextColor={colors.muted}
                    keyboardType="phone-pad"
                    onFocus={() => setPhoneFocused(true)}
                    onBlur={() => setPhoneFocused(false)}
                    accessibilityLabel="Phone number"
                  />
                </View>
              </View>

              {/* Email */}
              <FormField
                label="Email"
                placeholder="you@domain.com"
                value={email}
                onChange={setEmail}
                icon="mail-outline"
                keyboardType="email-address"
              />

              {/* Username and password */}
              <View style={styles.row}>
                <View style={styles.flex}>
                  <FormField
                    label="Username"
                    placeholder="yourusername"
                    value={username}
                    onChange={setUsername}
                  />
                </View>

                <View style={styles.flex}>
                  <FormField
                    label="Password"
                    placeholder="••••••••"
                    value={password}
                    onChange={setPassword}
                    password
                  />
                </View>
              </View>

              {/* Terms agreement */}
              <View style={styles.agreement}>
                <Pressable
                  style={[styles.checkbox, agreed && styles.checkboxChecked]}
                  onPress={() => setAgreed(!agreed)}
                  accessibilityRole="checkbox"
                  accessibilityLabel="Agree to terms and privacy policy"
                  accessibilityState={{ checked: agreed }}
                  hitSlop={8}
                >
                  {agreed && (
                    <Ionicons name="checkmark" size={14} color={colors.white} />
                  )}
                </Pressable>

                <Text style={styles.agreementText}>
                  I agree to the{" "}
                  <Text
                    style={styles.link}
                    onPress={() => preview("Terms of Service preview")}
                  >
                    Terms of Service
                  </Text>{" "}
                  and{" "}
                  <Text
                    style={styles.link}
                    onPress={() => preview("Privacy Policy preview")}
                  >
                    Privacy Policy
                  </Text>
                  .
                </Text>
              </View>

              {/* Signup button */}
              <Pressable
                onPress={handleSignup}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryText}>SIGNUP</Text>
              </Pressable>

              {/* Divider */}
              <View style={styles.dividerRow}>
                <View style={styles.line} />
                <Text style={styles.dividerText}>or continue with</Text>
                <View style={styles.line} />
              </View>

              {/* Social buttons */}
              <View style={styles.row}>
                <Pressable
                  style={({ pressed }) => [
                    styles.socialButton,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => preview("Google signup is not connected yet.")}
                >
                  <Ionicons name="logo-google" size={18} color={colors.white} />
                  <Text style={styles.socialText}>Google</Text>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [
                    styles.socialButton,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => preview("Apple signup is not connected yet.")}
                >
                  <Ionicons name="logo-apple" size={20} color={colors.white} />
                  <Text style={styles.socialText}>Apple</Text>
                </Pressable>
              </View>
            </View>

            {/* Login footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>

              <Pressable
                onPress={() => router.replace("/login")}
                accessibilityRole="link"
              >
                <Text style={styles.link}>Login</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Country selector */}
      <Modal
        visible={countryOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCountryOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Select country</Text>

            {countries.map((item) => (
              <Pressable
                key={item.name}
                style={styles.countryOption}
                onPress={() => {
                  setCountry(item);
                  setCountryOpen(false);
                }}
              >
                <Text style={styles.optionText}>
                  {item.flag} {item.name}
                </Text>
                <Text style={styles.countryCode}>{item.code}</Text>
              </Pressable>
            ))}

            <Pressable
              onPress={() => setCountryOpen(false)}
              style={styles.cancel}
            >
              <Text style={styles.link}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    minWidth: 0,
  },

  safe: {
    flex: 1,
    backgroundColor: colors.primary,
  },

  loading: {
    flex: 1,
    backgroundColor: colors.primary,
  },

  scrollContent: {
    flexGrow: 1,
    backgroundColor: colors.primary,
  },

  // Header
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: spacing.md,
    overflow: "hidden",
  },

  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },

  logo: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.primaryHover,
    borderWidth: 1,
    borderColor: colors.logoBorder,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 2,
    paddingBottom: 7,
  },

  logoBar: {
    width: 4,
    borderRadius: 2,
    backgroundColor: colors.white,
  },

  brandText: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.white,
    letterSpacing: -0.5,
  },

  accentText: {
    color: colors.accent,
  },

  headerTitle: {
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 35,
    color: colors.white,
  },

  decoration: {
    position: "absolute",
    bottom: 0,
    right: spacing.lg,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.xs,
    opacity: 0.15,
  },

  decorBar: {
    width: 16,
    backgroundColor: colors.white,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },

  // Form surface
  main: {
    flex: 1,
    backgroundColor: colors.white,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    justifyContent: "space-between",
    gap: spacing.lg,
  },

  formContent: {
    gap: spacing.lg,
  },

  title: {
    fontFamily: fonts.bold,
    fontSize: 24,
    lineHeight: 31,
    color: colors.text,
  },

  row: {
    flexDirection: "row",
    gap: spacing.sm,
  },

  // Fields
  field: {
    gap: spacing.xs,
  },

  label: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: colors.text,
  },

  inputBox: {
    minHeight: 48,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.container,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },

  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.white,
  },

  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
    paddingVertical: spacing.sm,
  },

  // Phone
  phoneBox: {
    paddingLeft: spacing.md,
    paddingRight: spacing.md,
  },

  countryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingRight: spacing.sm,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },

  flag: {
    fontSize: 18,
  },

  countryCode: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.text,
  },

  // Agreement
  agreement: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },

  checkbox: {
    width: 18,
    height: 18,
    marginTop: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  agreementText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.secondaryText,
  },

  link: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: colors.secondary,
  },

  // Signup button
  primaryButton: {
    minHeight: 48,
    backgroundColor: colors.primary,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    elevation: 2,
  },

  primaryText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    letterSpacing: 1.5,
    color: colors.white,
  },

  pressed: {
    backgroundColor: colors.primaryHover,
    opacity: 0.9,
  },

  // Divider
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },

  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },

  dividerText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: colors.secondaryText,
  },

  // Social buttons
  socialButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 9999,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },

  socialText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: colors.white,
  },

  // Login footer
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
  },

  footerText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.secondaryText,
  },

  // Country modal
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.lg,
    backgroundColor: "rgba(16,28,44,0.5)",
  },

  modalCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.sm,
  },

  modalTitle: {
    fontFamily: fonts.semibold,
    fontSize: 20,
    color: colors.text,
    marginBottom: spacing.sm,
  },

  countryOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  optionText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
  },

  cancel: {
    alignItems: "center",
    padding: spacing.sm,
  },
});
