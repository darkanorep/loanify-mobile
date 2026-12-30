import { useEffect, useRef, useState } from "react";
import {
    Animated,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

export type OtpStatus = "idle" | "verifying" | "success" | "error";

type Props = {
  status?: OtpStatus;
  onSuccessAnimationEnd?: () => void;
  value: string;
  onChange: (code: string) => void;
  onComplete?: (code: string) => void;
  length?: number;
  autoFocus?: boolean;
};

export default function OtpInput({
  value,
  onChange,
  onComplete,
  length = 6,
  autoFocus = true,
  status = "idle",
  onSuccessAnimationEnd,
}: Props) {
  const lifts = useRef(
    Array.from({ length }, () => new Animated.Value(0)),
  ).current;
  const shake = useRef(new Animated.Value(0)).current;
  const [validCount, setValidCount] = useState(0);
  const onDone = useRef(onSuccessAnimationEnd);
  onDone.current = onSuccessAnimationEnd;

  useEffect(() => {
    const move = (target: Animated.Value, toValue: number, duration: number) =>
      Animated.timing(target, { toValue, duration, useNativeDriver: true });
    const hop = (lift: Animated.Value) =>
      Animated.sequence([move(lift, 1, 150), move(lift, 0, 150)]);

    let animation: Animated.CompositeAnimation | undefined;
    const timers: ReturnType<typeof setTimeout>[] = [];

    if (status === "verifying") {
      animation = Animated.loop(Animated.stagger(90, lifts.map(hop)));
    } else if (status === "success") {
      animation = Animated.stagger(120, lifts.map(hop));
      // Turn the boxes green one at a time, in step with the hops.
      lifts.forEach((_, i) => {
        timers.push(setTimeout(() => setValidCount(i + 1), i * 120 + 150));
      });
      timers.push(setTimeout(() => onDone.current?.(), length * 120 + 500));
    } else if (status === "error") {
      animation = Animated.sequence(
        [-10, 10, -8, 8, -4, 0].map((x) => move(shake, x, 50)),
      );
    }
    animation?.start();

    return () => {
      animation?.stop();
      timers.forEach(clearTimeout);
      lifts.forEach((lift) => lift.setValue(0));
      shake.setValue(0);
      setValidCount(0);
    };
  }, [status, length, lifts, shake]);

  const [isFocused, setIsFocused] = useState(false);
  const activeIndex = Math.min(value.length, length - 1);

  const handleChangeText = (text: string) => {
    // Strip first, then cut, so a pasted "123 456" or "123-456" still works.
    const code = text.replace(/\D/g, "").slice(0, length);
    if (code === value) return;

    onChange(code);
    if (code.length === length) onComplete?.(code);
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.row, { transform: [{ translateX: shake }] }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {lifts.map((lift, index) => (
          <Animated.View
            key={index}
            style={[
              styles.box,
              isFocused && index === activeIndex && styles.boxActive,
              index < validCount && styles.boxSuccess,
              status === "error" && styles.boxError,
              {
                transform: [
                  {
                    translateY: lift.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -8],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.digit}>{value[index] ?? ""}</Text>
          </Animated.View>
        ))}
      </Animated.View>

      {/* One invisible input covers all boxes and receives every keystroke. */}
      <TextInput
        style={styles.hiddenInput}
        value={value}
        onChangeText={handleChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete={Platform.OS === "android" ? "sms-otp" : "one-time-code"}
        autoFocus={autoFocus}
        caretHidden
        editable={status === "idle" || status === "error"}
        accessibilityLabel={`${length}-digit verification code`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  box: {
    flex: 1,
    maxWidth: 48,
    height: 52,
    borderRadius: 12,
    backgroundColor: "#122033",
    borderWidth: 1,
    borderColor: "#475569",
    alignItems: "center",
    justifyContent: "center",
  },
  boxActive: {
    borderColor: "#d96b43",
    borderWidth: 2,
  },
  boxSuccess: {
    borderColor: "#22c55e",
    borderWidth: 2,
    backgroundColor: "#14532d",
  },
  boxError: {
    borderColor: "#ef4444",
    borderWidth: 2,
  },
  digit: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 20,
    color: "#ffffff",
  },
  hiddenInput: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    // Not 0: a fully transparent input can stop receiving touches on iOS.
    opacity: 0.02,
  },
});
