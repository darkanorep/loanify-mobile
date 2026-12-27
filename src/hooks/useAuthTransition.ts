import { useRef } from "react";
import { Animated } from "react-native";

export function useAuthTransition(_skipFirst = false) {
  const progress = useRef(new Animated.Value(1)).current;

  return progress;
}
