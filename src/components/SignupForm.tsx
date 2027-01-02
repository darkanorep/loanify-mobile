import React, { useRef, useState } from "react";
import {
  AccessibilityInfo,
  Alert,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { register } from "../api/auth";
import { Country, defaultCountry } from "../utils/countries";
import { getPhoneError, sanitizePhone, toNationalNumber } from "../utils/phone";
import CountryPicker from "./CountryPicker";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

const SHOW_APPLE_LOGIN = false;

// Warm Financial Clarity
const colors = {
  primary: "#101c2c",
  primaryHover: "#122033",
  secondary: "#a13f1d",
  white: "#ffffff",
  container: "#f1f5f9",
  text: "#0f172a",
  secondaryText: "#475569",
  muted: "#94a3b8",
  border: "#e2e8f0",
};

const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

const fonts = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
};

type Errors = Partial<
  Record<
    | "firstName"
    | "lastName"
    | "phone"
    | "email"
    | "username"
    | "password"
    | "agreed",
    string
  >
>;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <View style={styles.errorRow} accessibilityLiveRegion="polite">
      <Ionicons name="alert-circle" size={14} color="#b91c1c" />
      <Text style={styles.fieldErrorText}>{message}</Text>
    </View>
  );
}

type FieldProps = {
  error?: string;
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
  error,
  password = false,
  keyboardType = "default",
  capitalize = "none",
}: FieldProps) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.inputBox,
          focused && styles.inputFocused,
          !!error && styles.inputInvalid,
        ]}
      >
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

      <FieldError message={error} />
    </View>
  );
}

export default function SignupForm({ onLogin }: { onLogin: () => void }) {
  const insets = useSafeAreaInsets();

  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [suffix, setSuffix] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);

  const [country, setCountry] = useState<Country>(defaultCountry);
  const [countryOpen, setCountryOpen] = useState(false);
  const [phoneFocused, setPhoneFocused] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const shake = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  // Vertical position of each row, used to scroll to the first error.
  const rowY = useRef<Record<string, number>>({});

  function setError(field: keyof Errors, message?: string) {
    setErrors((current) => ({ ...current, [field]: message }));
  }

  function showErrors(next: Errors) {
    setErrors(next);

    const row = next.firstName
      ? "name"
      : next.lastName
        ? "lastName"
        : next.phone
          ? "phone"
          : next.email
            ? "email"
            : next.username || next.password
              ? "account"
              : "agreed";
    scrollRef.current?.scrollTo({
      y: Math.max(0, (rowY.current[row] ?? 0) - spacing.md),
      animated: true,
    });

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        if (reduced) return;
        Animated.sequence(
          [-10, 10, -8, 8, -4, 0].map((toValue) =>
            Animated.timing(shake, {
              toValue,
              duration: 50,
              useNativeDriver: true,
            }),
          ),
        ).start();
      })
      .catch(() => {});
  }

  const trackRow =
    (name: string) => (event: { nativeEvent: { layout: { y: number } } }) => {
      rowY.current[name] = event.nativeEvent.layout.y;
    };
  const [submitting, setSubmitting] = useState(false);
  const [signupError, setSignupError] = useState("");

  function preview(message: string) {
    Alert.alert("Loanify", message);
  }

  async function handleSignup() {
    if (submitting) return;
    setSignupError("");

    const next: Errors = {};
    if (!firstName.trim()) next.firstName = "First name is required.";
    if (!lastName.trim()) next.lastName = "Last name is required.";

    const invalidPhone = getPhoneError(phone, country.iso);
    if (invalidPhone) next.phone = invalidPhone;

    if (!email.trim()) next.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      next.email = "Enter a valid email address.";
    }

    if (!username.trim()) next.username = "Username is required.";
    if (!password) next.password = "Password is required.";
    if (!agreed) next.agreed = "Please accept the terms to continue.";

    if (Object.keys(next).length > 0) {
      showErrors(next);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const signupEmail = email.trim();

      await register({
        first_name: firstName.trim(),
        middle_name: middleName.trim() || undefined,
        last_name: lastName.trim(),
        email: signupEmail,
        phone_country_code: country.code,
        phone_number: toNationalNumber(phone, country.iso),
        username: username.trim(),
        password,
      });

      router.replace({
        pathname: "/verify-otp",
        params: { email: signupEmail },
      });
    } catch (error) {
      setSignupError(
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <View style={styles.scrollFrame}>
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Signup form surface */}
          <View
            style={[styles.main, { paddingBottom: insets.bottom + spacing.xl }]}
          >
            <Animated.View
              style={[
                styles.formContent,
                { transform: [{ translateX: shake }] },
              ]}
            >
              <Text style={styles.title}>Create an account?</Text>

              {/* First and middle name */}
              <View style={styles.row} onLayout={trackRow("name")}>
                <View style={styles.flex}>
                  <FormField
                    label="First Name"
                    placeholder="First name"
                    value={firstName}
                    onChange={(text) => {
                      setFirstName(text);
                      setError("firstName");
                    }}
                    error={errors.firstName}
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
              <View style={styles.row} onLayout={trackRow("lastName")}>
                <View style={styles.flex}>
                  <FormField
                    label="Last Name"
                    placeholder="Last name"
                    value={lastName}
                    onChange={(text) => {
                      setLastName(text);
                      setError("lastName");
                    }}
                    error={errors.lastName}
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
              <View style={styles.field} onLayout={trackRow("phone")}>
                <Text style={styles.label}>Phone Number</Text>

                <View
                  style={[
                    styles.inputBox,
                    phoneFocused && styles.inputFocused,
                    !!errors.phone && styles.inputInvalid,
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
                    onChangeText={(text) => {
                      setPhone(sanitizePhone(text, phone, country.iso));
                      setError("phone");
                    }}
                    placeholder={country.placeholder}
                    placeholderTextColor={colors.muted}
                    keyboardType="number-pad"
                    onFocus={() => setPhoneFocused(true)}
                    onBlur={() => {
                      setPhoneFocused(false);
                      if (phone) {
                        setError(
                          "phone",
                          getPhoneError(phone, country.iso) ?? undefined,
                        );
                      }
                    }}
                    accessibilityLabel="Phone number"
                  />
                </View>

                <FieldError message={errors.phone} />
              </View>

              {/* Email */}
              <FormField
                label="Email"
                placeholder="you@domain.com"
                value={email}
                onChange={(text) => {
                  setEmail(text);
                  setError("email");
                }}
                error={errors.email}
                icon="mail-outline"
                keyboardType="email-address"
              />

              {/* Username and password */}
              <View style={styles.row} onLayout={trackRow("account")}>
                <View style={styles.flex}>
                  <FormField
                    label="Username"
                    placeholder="yourusername"
                    value={username}
                    onChange={(text) => {
                      setUsername(text);
                      setError("username");
                    }}
                    error={errors.username}
                  />
                </View>
                <View style={styles.flex}>
                  <FormField
                    label="Password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(text) => {
                      setPassword(text);
                      setError("password");
                    }}
                    error={errors.password}
                    password
                  />
                </View>
              </View>

              {/* Terms agreement */}
              <View onLayout={trackRow("agreed")} style={styles.field}>
                <View style={styles.agreement}>
                  <Pressable
                    style={[styles.checkbox, agreed && styles.checkboxChecked]}
                    onPress={() => {
                      setAgreed(!agreed);
                      setError("agreed");
                    }}
                    accessibilityRole="checkbox"
                    accessibilityLabel="Agree to terms and privacy policy"
                    accessibilityState={{ checked: agreed }}
                    hitSlop={8}
                  >
                    {agreed && (
                      <Ionicons
                        name="checkmark"
                        size={14}
                        color={colors.white}
                      />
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
                <FieldError message={errors.agreed} />
              </View>

              {signupError !== "" && (
                <View
                  style={styles.errorBanner}
                  accessibilityRole="alert"
                  accessibilityLiveRegion="polite"
                >
                  <Ionicons
                    name="alert-circle-outline"
                    size={22}
                    color="#991b1b"
                  />
                  <View style={styles.errorContent}>
                    <Text style={styles.errorTitle}>Signup failed</Text>
                    <Text style={styles.errorText}>{signupError}</Text>
                  </View>
                </View>
              )}

              {/* Signup button */}
              <Pressable
                onPress={handleSignup}
                disabled={submitting}
                accessibilityRole="button"
                accessibilityState={{ disabled: submitting, busy: submitting }}
                style={({ pressed }) => [
                  styles.primaryButton,
                  (pressed || submitting) && styles.pressed,
                ]}
              >
                <Text style={styles.primaryText}>
                  {submitting ? "SIGNING UP..." : "SIGNUP"}
                </Text>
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

                {SHOW_APPLE_LOGIN && (
                  <Pressable
                    style={({ pressed }) => [
                      styles.socialButton,
                      pressed && styles.pressed,
                    ]}
                    onPress={() =>
                      preview("Apple signup is not connected yet.")
                    }
                  >
                    <Ionicons
                      name="logo-apple"
                      size={20}
                      color={colors.white}
                    />
                    <Text style={styles.socialText}>Apple</Text>
                  </Pressable>
                )}
              </View>
            </Animated.View>

            {/* Login footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Pressable onPress={onLogin} accessibilityRole="link">
                <Text style={styles.link}>Login</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </View>

      <CountryPicker
        visible={countryOpen}
        onClose={() => setCountryOpen(false)}
        onSelect={(item) => {
          setCountry(item);
          // A number typed for another country may not fit the new one.
          setPhone("");
          setError("phone");
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  row: { flexDirection: "row", gap: spacing.sm },

  errorBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
  },
  errorContent: { flex: 1, gap: 4 },
  errorTitle: { fontFamily: fonts.semibold, fontSize: 14, color: "#991b1b" },
  errorText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: "#991b1b",
  },

  // Form surface
  scrollFrame: {
    flex: 1,
    backgroundColor: colors.white,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingTop: 24,
    overflow: "hidden",
  },
  scrollContent: { flexGrow: 1, backgroundColor: colors.white },
  main: {
    flex: 1,
    backgroundColor: colors.white,
    paddingHorizontal: 24,
    justifyContent: "space-between",
    gap: 24,
  },
  formContent: { gap: spacing.lg },
  title: {
    fontFamily: fonts.bold,
    fontSize: 24,
    lineHeight: 31,
    color: colors.text,
  },

  // Fields
  field: { gap: spacing.xs },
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
  inputInvalid: { borderColor: "#dc2626", backgroundColor: "#fef2f2" },
  errorRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  fieldErrorText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: "#b91c1c",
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
  countryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingRight: spacing.sm,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  flag: { fontSize: 18 },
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

  // Buttons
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
  pressed: { backgroundColor: colors.primaryHover, opacity: 0.9 },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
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
});
