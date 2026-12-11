import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View, } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import api from "@/services/api";

type ApiErrorResponse = {
  message?: string;
  errors?: {
    msg?: string;
  }[];
};

export default function TenantOnboarding() {
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setErrors([]);

    if (!phone.trim()) {
      setErrors(["Please enter your phone number."]);
      return;
    }

    setLoading(true);

    try {
      await api.post("/api/onboarding/tenant", {
        phone: phone.trim(),
      });

      router.replace("/(tenant)/tenant-home");
    } catch (error: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        const data = error.response?.data;

        if (data?.errors && data.errors.length > 0) {
          setErrors(
            data.errors
              .map((item) => item.msg)
              .filter((message): message is string => Boolean(message))
          );
        } else {
          setErrors([
            data?.message ||
              "Unable to complete onboarding. Please try again.",
          ]);
        }
      } else {
        setErrors(["Something went wrong. Please try again."]);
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
              <View style={styles.iconContainer}>
                <Ionicons name="home" size={30} color="#176B3A" />
              </View>

              <Text style={styles.title}>
                Complete your profile
              </Text>

              <Text style={styles.subtitle}>
                Just a few details before you start using GreenSpringHomes.
              </Text>
            </View>

            {/* Main card */}
            <View style={styles.card}>
              {/* Progress */}
              <View style={styles.progressSection}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressLabel}>
                    Profile setup
                  </Text>

                  <Text style={styles.progressCount}>
                    1 of 1
                  </Text>
                </View>

                <View style={styles.progressTrack}>
                  <View style={styles.progressFill} />
                </View>
              </View>

              {/* Errors */}
              {errors.length > 0 && (
                <View style={styles.errorBox}>
                  {errors.map((message, index) => (
                    <Text key={index} style={styles.errorText}>
                      {message}
                    </Text>
                  ))}
                </View>
              )}

              {/* Contact information */}
              <View style={styles.formSection}>
                <Text style={styles.sectionTitle}>
                  Contact information
                </Text>

                <Text style={styles.sectionDescription}>
                  Add your phone number so you can communicate with
                  property owners.
                </Text>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>
                    Phone number
                  </Text>

                  <View style={styles.inputWrapper}>
                    <Ionicons
                      name="call-outline"
                      size={19}
                      color="#8A968E"
                    />

                    <TextInput
                      value={phone}
                      onChangeText={(value) => {
                        setPhone(value);
                        if (errors.length > 0) setErrors([]);
                      }}
                      placeholder="08012345678"
                      placeholderTextColor="#A0AAA3"
                      keyboardType="phone-pad"
                      autoComplete="tel"
                      textContentType="telephoneNumber"
                      maxLength={15}
                      style={styles.input}
                      editable={!loading}
                    />
                  </View>

                  <Text style={styles.inputHint}>
                    Use a phone number you can be reached on.
                  </Text>
                </View>
              </View>

              {/* Submit */}
              <View style={styles.submitSection}>
                <Pressable
                  onPress={handleSubmit}
                  disabled={loading}
                  style={({ pressed }) => [
                    styles.submitButton,
                    pressed && !loading && styles.buttonPressed,
                    loading && styles.buttonDisabled,
                  ]}
                >
                  {loading ? (
                    <View style={styles.loadingContent}>
                      <ActivityIndicator color="#FFFFFF" size="small" />
                      <Text style={styles.submitButtonText}>
                        Completing setup...
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.submitButtonText}>
                      Complete setup
                    </Text>
                  )}
                </Pressable>
              </View>
            </View>

            {/* Footer */}
            <Text style={styles.footerText}>
              You can update your profile information later from settings.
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
    paddingVertical: 35,
  },

  container: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
  },

  header: {
    alignItems: "center",
    marginBottom: 30,
  },

  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  title: {
    fontSize: 27,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
    letterSpacing: -0.7,
  },

  subtitle: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 10,
    maxWidth: 330,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F0F0F0",
    borderRadius: 24,
    padding: 22,
    elevation: 2,
    shadowColor: "#000000",
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },

  progressSection: {
    marginBottom: 28,
  },

  progressHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  progressLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },

  progressCount: {
    fontSize: 12,
    color: "#9CA3AF",
  },

  progressTrack: {
    height: 7,
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
    overflow: "hidden",
  },

  progressFill: {
    width: "100%",
    height: "100%",
    backgroundColor: "#22C55E",
    borderRadius: 10,
  },

  errorBox: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 12,
    padding: 14,
    marginBottom: 22,
    gap: 5,
  },

  errorText: {
    color: "#DC2626",
    fontSize: 13,
    lineHeight: 19,
  },

  formSection: {
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingTop: 25,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },

  sectionDescription: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 20,
    marginTop: 7,
  },

  inputContainer: {
    marginTop: 22,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 9,
  },

  inputWrapper: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
  },

  input: {
    flex: 1,
    height: "100%",
    fontSize: 15,
    color: "#111827",
  },

  inputHint: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 9,
  },

  submitSection: {
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    marginTop: 28,
    paddingTop: 24,
  },

  submitButton: {
    minHeight: 53,
    backgroundColor: "#22C55E",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  loadingContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  buttonPressed: {
    backgroundColor: "#16A34A",
    transform: [{ scale: 0.99 }],
  },

  buttonDisabled: {
    opacity: 0.65,
  },

  footerText: {
    fontSize: 11,
    color: "#9CA3AF",
    textAlign: "center",
    marginTop: 22,
    lineHeight: 18,
  },
});
