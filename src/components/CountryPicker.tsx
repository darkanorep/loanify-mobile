import { useState } from "react";
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { countries, Country } from "../utils/countries";

type Props = {
  visible: boolean;
  onSelect: (country: Country) => void;
  onClose: () => void;
};

export default function CountryPicker({ visible, onSelect, onClose }: Props) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const results = countries.filter(
    (item) =>
      item.name.toLowerCase().includes(search) || item.code.includes(search),
  );

  const close = () => {
    setQuery("");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={close}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>Select country</Text>

          <TextInput
            style={styles.search}
            value={query}
            onChangeText={setQuery}
            placeholder="Search country or code"
            placeholderTextColor="#94a3b8"
            autoCorrect={false}
            accessibilityLabel="Search country"
          />

          <FlatList
            data={results}
            keyExtractor={(item) => item.iso}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={styles.text}>No match found.</Text>
            }
            renderItem={({ item }) => (
              <Pressable
                style={styles.option}
                onPress={() => {
                  onSelect(item);
                  close();
                }}
              >
                <Text style={[styles.text, styles.name]}>
                  {item.flag} {item.name}
                </Text>
                <Text style={styles.text}>{item.code}</Text>
              </Pressable>
            )}
          />

          <Pressable onPress={close} style={styles.cancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "rgba(16,28,44,0.5)",
  },
  card: {
    height: "80%",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 24,
    gap: 8,
  },
  title: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 20,
    color: "#0f172a",
  },
  search: {
    minHeight: 44,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 16,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "#0f172a",
  },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  name: { flex: 1 },
  text: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 14,
    color: "#0f172a",
  },
  cancel: { alignItems: "center", padding: 8 },
  cancelText: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 12,
    color: "#a13f1d",
  },
});
