import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Alert,
  Animated,
  BackHandler,
  Easing,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { login, resendOtp } from "../api/auth";
import { ApiError } from "../api/client";

import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import SignupForm from "../components/SignupForm";

import { Ionicons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { signInWithGoogle } from "../api/google";

import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";

// Warm Financial Clarity
const C = {
  primary: "#101c2c",
  logoBackground: "#122033",
  accent: "#d96b43",
  secondary: "#a13f1d",
  white: "#ffffff",
  light: "#f8fafc",
  text: "#0f172a",
  secondaryText: "#475569",
  muted: "#94a3b8",
  border: "#e2e8f0",
  input: "#f1f5f9",
  danger: "#b91c1c",
  dangerBorder: "#dc2626",
  dangerSurface: "#fef2f2",
};

const F = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
};

const NO_ERRORS = { username: "", password: "", form: "" };
const SHOW_APPLE_LOGIN = false;

// Animation helper
function range(
  progress: Animated.Value,
  start: number,
  end: number,
  from = 0,
  to = 1,
) {
  return progress.interpolate({
    inputRange: [start, end],
    outputRange: [from, to],
    extrapolate: "clamp",
  });
}

// Animated bars inside the Loanify logo
function LogoBar({
  progress,
  left,
  height,
  start,
  end,
  accent = false,
}: {
  progress: Animated.Value;
  left: number;
  height: number;
  start: number;
  end: number;
  accent?: boolean;
}) {
  const growth = range(progress, start, end);
  const offset = range(progress, start, end, height / 2, 0);

  return (
    <Animated.View
      style={[
        logoStyles.bar,
        {
          left,
          height,
          backgroundColor: accent ? C.accent : C.light,
          opacity: growth,
          transform: [{ translateY: offset }, { scaleY: growth }],
        },
      ]}
    />
  );
}

// Animated splash logo
function AnimatedSplashLogo({ progress }: { progress: Animated.Value }) {
  const boxOpacity = range(progress, 0, 0.1, 0.4, 1);
  const boxScale = range(progress, 0, 0.1, 0.85, 1);

  return (
    <Animated.View
      style={[
        logoStyles.box,
        { opacity: boxOpacity, transform: [{ scale: boxScale }] },
      ]}
    >
      <LogoBar
        progress={progress}
        left={8}
        height={8.64}
        start={0.06}
        end={0.16}
      />
      <LogoBar
        progress={progress}
        left={13.76}
        height={13.44}
        start={0.12}
        end={0.23}
      />
      <LogoBar
        progress={progress}
        left={19.52}
        height={17.6}
        start={0.19}
        end={0.32}
        accent
      />
    </Animated.View>
  );
}

const logoStyles = StyleSheet.create({
  box: {
    width: 32,
    height: 32,
    borderRadius: 7.04,
    backgroundColor: C.logoBackground,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },
  bar: {
    position: "absolute",
    bottom: "23%",
    width: 4.32,
    borderRadius: 4,
  },
});

// Decorative header bars
function HeaderBar({
  progress,
  height,
  start,
  end,
  accent = false,
}: {
  progress: Animated.Value;
  height: number;
  start: number;
  end: number;
  accent?: boolean;
}) {
  const scale = range(progress, start, end);
  const offset = range(progress, start, end, height / 2, 0);

  return (
    <Animated.View
      style={[
        s.decorBar,
        {
          height,
          backgroundColor: accent ? C.accent : C.white,
          opacity: scale,
          transform: [{ translateY: offset }, { scaleY: scale }],
        },
      ]}
    />
  );
}

// Inline validation message
function FieldError({ message }: { message: string }) {
  if (!message) return null;

  return (
    <View style={s.errorRow} accessibilityLiveRegion="polite">
      <Ionicons name="alert-circle" size={14} color={C.danger} />
      <Text style={s.errorText}>{message}</Text>
    </View>
  );
}

export default function LoginExperience({
  intro = false,
}: {
  intro?: boolean;
}) {
  const insets = useSafeAreaInsets();

  const [loaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const signup = mode === "signup";
  const taglineProgress = useRef(new Animated.Value(1)).current;
  const firstMode = useRef(true);

  function switchMode(next: "login" | "signup") {
    Keyboard.dismiss();
    router.setParams({ mode: next });
  }

  useEffect(() => {
    if (!signup) return;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        Keyboard.dismiss();
        router.setParams({ mode: "login" });
        return true;
      },
    );
    return () => subscription.remove();
  }, [signup]);

  useEffect(() => {
    if (firstMode.current) {
      firstMode.current = false;
      return;
    }
    let active = true;
    let animation: Animated.CompositeAnimation | undefined;
    taglineProgress.setValue(0);
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        if (!active) return;
        if (reduced) {
          taglineProgress.setValue(1);
          return;
        }
        animation = Animated.timing(taglineProgress, {
          toValue: 1,
          duration: 280,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        });
        animation.start();
      })
      .catch(() => {
        if (active) taglineProgress.setValue(1);
      });
    return () => {
      active = false;
      animation?.stop();
    };
  }, [signup, taglineProgress]);

  const modeOpacity = taglineProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.65, 1],
    extrapolate: "clamp",
  });
  const modeY = taglineProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 0],
    extrapolate: "clamp",
  });

  const [size, setSize] = useState({ width: 0, height: 0 });

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [remember, setRemember] = useState(false);
  const [focused, setFocused] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState(NO_ERRORS);
  const submitting = useRef(false);
  const shake = useRef(new Animated.Value(0)).current;

  // Show messages and shake the fields to draw attention to them.
  function showErrors(next: Partial<typeof NO_ERRORS>) {
    setErrors({ ...NO_ERRORS, ...next });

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

  function clearError(field: "username" | "password") {
    setErrors((current) => ({ ...current, [field]: "", form: "" }));
  }

  // Reset the login form on every switch, including the Android back button.
  useEffect(() => {
    setUsername("");
    setPassword("");
    setVisible(false);
    setFocused("");
    setErrors(NO_ERRORS);
  }, [signup]);

  // One timeline controls the entire transition.
  const progress = useRef(new Animated.Value(intro ? 0 : 1)).current;

  const measured = size.width > 0 && size.height > 0;

  useEffect(() => {
    if (!intro || !measured || (!loaded && !fontError)) return;

    let active = true;
    let animation: Animated.CompositeAnimation | undefined;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        if (!active) return;

        if (reduced) {
          progress.setValue(1);
          return;
        }

        animation = Animated.timing(progress, {
          toValue: 1,
          delay: 100,
          duration: 1800,
          easing: Easing.linear,
          useNativeDriver: true,
        });

        animation.start();
      })
      .catch(() => {
        if (active) progress.setValue(1);
      });

    return () => {
      active = false;
      animation?.stop();
    };
  }, [intro, measured, loaded, fontError, progress]);

  // Stage 1 — Logo appears and bars grow.
  // Stage 2 — Logo moves into the header.
  const logoMotion = progress.interpolate({
    inputRange: [0, 0.27, 0.33, 0.45, 0.57, 0.63, 1],
    outputRange: [0, 0, 0.1, 0.5, 0.9, 1, 1],
    extrapolate: "clamp",
  });

  // Stage 3 — Header wordmark
  const brandOpacity = range(progress, 0.63, 0.76);
  const taglineOpacity = range(progress, 0.68, 0.85);
  const taglineY = range(progress, 0.68, 0.85, 8, 0);

  const formOpacity = range(progress, 0.76, 1);
  const formY = range(progress, 0.76, 1, 24, 0);

  // Centered splash logo to header position
  const startX = size.width / 2 - 40;
  const startY = size.height / 2 - 40;

  function preview(message: string) {
    Alert.alert("Loanify", message);
  }

  const handleLogin = async () => {
    if (submitting.current) return;

    const name = username.trim();
    if (!name || !password) {
      showErrors({
        username: name ? "" : "Please enter your username.",
        password: password ? "" : "Please enter your password.",
      });
      return;
    }

    submitting.current = true;
    setLoading(true);
    setErrors(NO_ERRORS);
    Keyboard.dismiss();

    try {
      await login(name, password);
      // TODO: save the token, then open your home screen.
      Alert.alert("Loanify", "Login successful.");
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 403 &&
        error.data?.email
      ) {
        const { email } = error.data;
        await resendOtp(email).catch(() => {});
        router.push({ pathname: "/verify-otp", params: { email } });
        return;
      }
      showErrors({
        form: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    setErrors(NO_ERRORS);

    try {
      const user = await signInWithGoogle();
      if (user) Alert.alert("Loanify", `Signed in as ${user.email}`);
    } catch (error) {
      showErrors({
        form: error instanceof Error ? error.message : "Google login failed.",
      });
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  if (!loaded && !fontError) {
    return <View style={s.screen} />;
  }

  return (
    <SafeAreaView style={s.safe} edges={["top", "left", "right"]}>
      <StatusBar style="light" />

      <View
        style={s.screen}
        onLayout={({ nativeEvent: { layout } }) => {
          const { width, height } = layout;

          setSize((previous) =>
            previous.width === width && previous.height === height
              ? previous
              : { width, height },
          );
        }}
      >
        <KeyboardAvoidingView
          style={s.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {/* Navy header */}
          <View style={s.header}>
            {/* Animated decorative bars */}
            <View
              style={s.decoration}
              pointerEvents="none"
              importantForAccessibility="no-hide-descendants"
            >
              <HeaderBar
                progress={progress}
                height={40}
                start={0.63}
                end={0.76}
              />
              <HeaderBar
                progress={progress}
                height={64}
                start={0.69}
                end={0.84}
              />
              <HeaderBar
                progress={progress}
                height={96}
                start={0.75}
                end={0.92}
                accent
              />
            </View>

            {/* Header brand */}
            <View style={s.brandRow}>
              <View style={s.logoSlot} />

              <Animated.Text style={[s.brand, { opacity: brandOpacity }]}>
                loan
                <Text style={s.accent}>ify</Text>
              </Animated.Text>
            </View>

            {/* Header tagline */}
            <Animated.Text
              style={[
                s.tagline,
                {
                  opacity: Animated.multiply(taglineOpacity, modeOpacity),
                  transform: [{ translateY: Animated.add(taglineY, modeY) }],
                },
              ]}
            >
              {signup ? "Join loanify," : "Smarter loans,"}
              {"\n"}
              <Text style={s.accent}>
                {signup ? "start smart." : "start here."}
              </Text>
            </Animated.Text>
          </View>

          {signup ? (
            <SignupForm onLogin={() => switchMode("login")} />
          ) : (
            <Animated.View
              style={[
                s.surface,
                { opacity: formOpacity, transform: [{ translateY: formY }] },
              ]}
            >
              <ScrollView
                contentContainerStyle={[
                  s.content,
                  { paddingBottom: insets.bottom + 24 },
                ]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <View style={s.form}>
                  {/* Welcome */}
                  <View style={s.heading}>
                    <Text style={s.title}>Welcome Back</Text>

                    <Text style={s.description}>
                      Enter your username and password to access your account.
                    </Text>
                  </View>

                  <Animated.View
                    style={[s.form, { transform: [{ translateX: shake }] }]}
                  >
                    {/* Username */}
                    <View style={s.field}>
                      <Text style={s.label}>Username</Text>

                      <View
                        style={[
                          s.inputBox,
                          focused === "username" && s.focused,
                          !!errors.username && s.invalid,
                        ]}
                      >
                        <Ionicons
                          name="person-outline"
                          size={20}
                          color={errors.username ? C.danger : C.secondaryText}
                        />

                        <TextInput
                          style={s.input}
                          value={username}
                          onChangeText={(text) => {
                            setUsername(text);
                            clearError("username");
                          }}
                          placeholder="yourusername"
                          placeholderTextColor={C.muted}
                          autoCapitalize="none"
                          autoCorrect={false}
                          onFocus={() => setFocused("username")}
                          onBlur={() => setFocused("")}
                          accessibilityLabel="Username"
                        />
                      </View>

                      <FieldError message={errors.username} />
                    </View>

                    {/* Password */}
                    <View style={s.field}>
                      <Text style={s.label}>Password</Text>

                      <View
                        style={[
                          s.inputBox,
                          focused === "password" && s.focused,
                          !!errors.password && s.invalid,
                        ]}
                      >
                        <Ionicons
                          name="lock-closed-outline"
                          size={20}
                          color={errors.password ? C.danger : C.secondaryText}
                        />

                        <TextInput
                          style={s.input}
                          value={password}
                          onChangeText={(text) => {
                            setPassword(text);
                            clearError("password");
                          }}
                          placeholder="••••••••"
                          placeholderTextColor={C.muted}
                          secureTextEntry={!visible}
                          autoCapitalize="none"
                          autoCorrect={false}
                          onFocus={() => setFocused("password")}
                          onBlur={() => setFocused("")}
                          onSubmitEditing={handleLogin}
                          returnKeyType="go"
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

                      <FieldError message={errors.password} />
                    </View>
                  </Animated.View>

                  {/* Remember me */}
                  <View style={s.options}>
                    <Pressable
                      style={s.row}
                      onPress={() => setRemember(!remember)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: remember }}
                    >
                      <View style={[s.checkbox, remember && s.checked]}>
                        {remember && (
                          <Ionicons
                            name="checkmark"
                            size={14}
                            color={C.white}
                          />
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

                  {/* Server error, e.g. wrong password */}
                  <FieldError message={errors.form} />

                  {/* Login */}
                  <Pressable
                    style={({ pressed }) => [
                      s.button,
                      (pressed || loading) && s.pressed,
                    ]}
                    onPress={handleLogin}
                    disabled={loading}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: loading, busy: loading }}
                  >
                    <Text style={s.buttonText}>
                      {loading ? "LOGGING IN..." : "LOGIN"}
                    </Text>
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
                      style={s.social}
                      onPress={handleGoogle}
                      disabled={loading}
                    >
                      <Ionicons name="logo-google" size={18} color={C.white} />
                      <Text style={s.socialText}>Google</Text>
                    </Pressable>

                    {SHOW_APPLE_LOGIN && (
                      <Pressable
                        style={s.social}
                        onPress={() =>
                          preview("Apple login is not connected yet.")
                        }
                      >
                        <Ionicons name="logo-apple" size={20} color={C.white} />
                        <Text style={s.socialText}>Apple</Text>
                      </Pressable>
                    )}
                  </View>
                </View>

                {/* Signup footer */}
                <View style={s.footer}>
                  <Text style={s.description}>Don&apos;t have an account?</Text>

                  <Pressable
                    onPress={() => switchMode("signup")}
                    accessibilityRole="link"
                  >
                    <Text style={s.link}>Signup Now</Text>
                  </Pressable>
                </View>
              </ScrollView>
            </Animated.View>
          )}
        </KeyboardAvoidingView>

        {/* Continuous animated logo */}
        {measured && (
          <Animated.View
            pointerEvents="none"
            importantForAccessibility="no-hide-descendants"
            style={[
              s.movingLogo,
              {
                transform: [
                  {
                    translateX: logoMotion.interpolate({
                      inputRange: [0, 1],
                      outputRange: [startX, 0],
                    }),
                  },
                  {
                    translateY: logoMotion.interpolate({
                      inputRange: [0, 1],
                      outputRange: [startY, 0],
                    }),
                  },
                  {
                    scale: logoMotion.interpolate({
                      inputRange: [0, 1],
                      outputRange: [3, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <AnimatedSplashLogo progress={progress} />
          </Animated.View>
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: C.primary },
  screen: { flex: 1, backgroundColor: C.primary },

  // Continuous navy header
  header: {
    backgroundColor: C.primary,
    padding: 24,
    gap: 16,
    overflow: "hidden",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoSlot: { width: 32, height: 32 },
  movingLogo: { position: "absolute", top: 24, left: 24, zIndex: 10 },
  brand: { fontFamily: F.bold, fontSize: 20, lineHeight: 26, color: C.white },
  accent: { color: C.accent },
  tagline: { fontFamily: F.bold, fontSize: 28, lineHeight: 35, color: C.white },
  decoration: {
    position: "absolute",
    bottom: 0,
    right: 24,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
    opacity: 0.15,
  },
  decorBar: { width: 16, borderTopLeftRadius: 4, borderTopRightRadius: 4 },

  // Login surface
  surface: {
    flex: 1,
    backgroundColor: C.white,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    overflow: "hidden",
  },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 24 },
  form: { gap: 24 },
  heading: { gap: 4 },
  title: { fontFamily: F.bold, fontSize: 24, lineHeight: 31, color: C.text },
  description: {
    fontFamily: F.regular,
    fontSize: 14,
    lineHeight: 21,
    color: C.secondaryText,
  },
  field: { gap: 4 },
  label: { fontFamily: F.medium, fontSize: 12, color: C.text },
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
  focused: { backgroundColor: C.white, borderColor: C.primary },
  invalid: {
    backgroundColor: C.dangerSurface,
    borderColor: C.dangerBorder,
  },
  errorRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  errorText: {
    flex: 1,
    fontFamily: F.regular,
    fontSize: 12,
    lineHeight: 18,
    color: C.danger,
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: F.regular,
    fontSize: 14,
    color: C.text,
    paddingVertical: 8,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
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
  checked: { backgroundColor: C.primary, borderColor: C.primary },
  button: {
    minHeight: 48,
    borderRadius: 9999,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.8 },
  buttonText: {
    fontFamily: F.semibold,
    fontSize: 12,
    letterSpacing: 1.5,
    color: C.white,
  },
  divider: { flexDirection: "row", alignItems: "center", gap: 16 },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: C.border,
  },
  small: { fontFamily: F.medium, fontSize: 12, color: C.secondaryText },
  socialRow: { flexDirection: "row", gap: 8 },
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
  socialText: { fontFamily: F.medium, fontSize: 12, color: C.white },
  link: { fontFamily: F.medium, fontSize: 12, color: C.secondary },
  footer: {
    marginTop: "auto",
    paddingTop: 24,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 4,
  },
});
