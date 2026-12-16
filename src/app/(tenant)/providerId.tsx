
import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProviderDetails() {
  const { providerId } = useLocalSearchParams<{
    providerId: string;
  }>();

  if (!providerId) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Text style={styles.errorTitle}>
            Provider not found
          </Text>
          <Text style={styles.description}>
            We couldn't identify this service provider.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: "Provider Details",
          headerShown: true,
        }}
      />

      <View style={styles.container}>
        <Text style={styles.title}>Provider Details</Text>

        <Text style={styles.description}>
          Service provider information will appear here.
        </Text>

        <View style={styles.infoCard}>
          <Text style={styles.label}>Provider ID</Text>
          <Text style={styles.providerId}>{providerId}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  container: {
    flex: 1,
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1F2937",
  },
  description: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 8,
    lineHeight: 21,
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 18,
    marginTop: 24,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  label: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 8,
  },
  providerId: {
    fontSize: 15,
    fontWeight: "600",
    color: "#14532D",
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#DC2626",
  },
});
