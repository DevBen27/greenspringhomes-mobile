import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View, } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import api from "@/services/api";
import { useAuth } from "@/context/use-auth";

type ApiErrorResponse = {
  message?: string;
};

export default function PropertyOwnerOnboarding() {
  const { setCurrentUser } = useAuth();
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const handleSubmit = async () => {
    setError("");

    if (!phone.trim() || !location.trim() || !bio.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/api/onboarding/property-owner", {
        phone: phone.trim(),
        location: location.trim(),
        bio: bio.trim(),
      });

      // Get the updated user
      const response = await api.get("/api/auth/me");

      setCurrentUser(response.data.user);

      router.replace("/(property-owner)/property-owner-home" as never);
    } catch (error: unknown) {
      console.error("Property owner onboarding error:", error);

      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError(
          "Something went wrong while completing onboarding."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "padding"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerIcon}>
                <Ionicons
                  name="key-outline"
                  size={30}
                  color="#176B3A"
                />
              </View>

              <Text style={styles.title}>
                Complete your profile
              </Text>

              <Text style={styles.subtitle}>
                Tell us a little about yourself before you start
                listing your properties.
              </Text>
            </View>

            {/* Form card */}
            <View style={styles.card}>
              {/* Error */}
              {error ? (
                <View style={styles.errorBox}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={19}
                    color="#DC2626"
                  />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              {/* Phone */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>
                  Phone number
                </Text>

                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="call-outline"
                    size={19}
                    color="#9CA3AF"
                  />

                  <TextInput
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="e.g. 08012345678"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="phone-pad"
                    autoComplete="tel"
                    textContentType="telephoneNumber"
                    style={styles.input}
                    editable={!loading}
                  />
                </View>
              </View>

              {/* Location */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>
                  Location
                </Text>

                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="location-outline"
                    size={19}
                    color="#9CA3AF"
                  />

                  <TextInput
                    value={location}
                    onChangeText={setLocation}
                    placeholder="e.g. Ikeja, Lagos"
                    placeholderTextColor="#9CA3AF"
                    style={styles.input}
                    editable={!loading}
                  />
                </View>
              </View>

              {/* Bio */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>
                  About you
                </Text>

                <TextInput
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Tell potential tenants a little about yourself..."
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={5}
                  textAlignVertical="top"
                  style={styles.textArea}
                  editable={!loading}
                />

                <Text style={styles.helperText}>
                  A short introduction helps tenants know who
                  they're dealing with.
                </Text>
              </View>

              {/* Submit */}
              <Pressable
                onPress={handleSubmit}
                disabled={loading}
                style={({ pressed }) => [
                  styles.submitButton,
                  pressed && !loading && styles.submitPressed,
                  loading && styles.submitDisabled,
                ]}
              >
                {loading ? (
                  <View style={styles.loadingContent}>
                    <ActivityIndicator
                      size="small"
                      color="#FFFFFF"
                    />
                    <Text style={styles.submitText}>
                      Completing profile...
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.submitText}>
                    Complete Profile
                  </Text>
                )}
              </Pressable>
            </View>

            {/* Footer */}
            <Text style={styles.footerText}>
              You can update your profile information later from
              your settings.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingVertical: 30,
  },

  container: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
  },

  header: {
    marginBottom: 25,
  },

  headerIcon: {
    width: 58,
    height: 58,
    borderRadius: 17,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#1F2937",
    letterSpacing: -0.6,
  },

  subtitle: {
    marginTop: 9,
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 21,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#F0F0F0",
    padding: 22,
    shadowColor: "#000000",
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },

  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 11,
    padding: 13,
    marginBottom: 22,
  },

  errorText: {
    flex: 1,
    color: "#DC2626",
    fontSize: 13,
    lineHeight: 19,
  },

  formGroup: {
    marginBottom: 23,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 10,
  },

  inputWrapper: {
    minHeight: 53,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },

  input: {
    flex: 1,
    height: 53,
    fontSize: 14,
    color: "#111827",
  },

  textArea: {
    minHeight: 130,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 14,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },

  helperText: {
    color: "#9CA3AF",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 8,
  },

  submitButton: {
    minHeight: 53,
    borderRadius: 12,
    backgroundColor: "#16A34A",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
  },

  submitPressed: {
    backgroundColor: "#15803D",
  },

  submitDisabled: {
    opacity: 0.6,
  },

  submitText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  loadingContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  footerText: {
    color: "#9CA3AF",
    fontSize: 11,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 22,
  },
});
