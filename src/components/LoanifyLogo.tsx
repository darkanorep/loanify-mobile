import { StyleSheet, View } from "react-native";

export default function LoanifyLogo({ size = 32 }: { size?: number }) {
  return (
    <View
      accessibilityLabel="Loanify logo"
      style={[
        styles.box,
        {
          width: size,
          height: size,
          borderRadius: size * 0.22,
        },
      ]}
    >
      <View
        style={[
          styles.bar,
          {
            left: size * 0.25,
            height: size * 0.27,
            width: size * 0.135,
          },
        ]}
      />

      <View
        style={[
          styles.bar,
          {
            left: size * 0.43,
            height: size * 0.42,
            width: size * 0.135,
          },
        ]}
      />

      <View
        style={[
          styles.bar,
          {
            left: size * 0.61,
            height: size * 0.55,
            width: size * 0.135,
            backgroundColor: "#d96b43",
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: "#122033",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },
  bar: {
    position: "absolute",
    bottom: "23%",
    borderRadius: 4,
    backgroundColor: "#f8fafc",
  },
});
