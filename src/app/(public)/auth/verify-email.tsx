import { useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View, } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import { useAuth } from "@/context/use-auth";

const VerifyEmail = () => {
  const { email: emailParam } = useLocalSearchParams<{
    email?: string;
  }>();

  const { verifyEmail, setCurrentUser } = useAuth();

  const email = emailParam || "your email address";

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const maskEmail = (value: string) => {
    if (!value.includes("@")) return value;

    const [name, domain] = value.split("@");

    if (name.length <= 2) {
      return `${name[0]}***@${domain}`;
    }

    return `${name.slice(0, 2)}${"*".repeat(
      Math.max(name.length - 2, 3)
    )}@${domain}`;
  };

  const handleSubmit = async () => {
    if (code.length !== 6 || loading) return;

    setLoading(true);

    try {
      const result = await verifyEmail(email, code);

      await SecureStore.setItemAsync("token", result.token);

      setCurrentUser(result.user);

      
      if (result.user.role === "tenant") {
        router.replace(
          (result.user.onboardingCompleted
            ? "/tenant-home"
            : "/onboarding/tenant") as never
        );
      } else if (result.user.role === "propertyOwner") {
        router.replace(
          (result.user.onboardingCompleted
            ? "/property-owner-home"
            : "/onboarding/property-owner") as never
        );
      } else if (result.user.role === "serviceProvider") {
        router.replace(
          (result.user.onboardingCompleted
            ? "/service-provider/service-provider-home"
            : "/onboarding/service-provider") as never
        );
      } else if (result.user.role === "admin") {
        router.replace("/admin/admin-home" as never);
      }

    } catch (error: unknown) {
      let message = "Verification failed. Please check your code and try again.";

      if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
      ) {
        const response = error.response;

        if (
          typeof response === "object" &&
          response !== null &&
          "data" in response
        ) {
          const data = response.data;

          if (
            typeof data === "object" &&
            data !== null &&
            "message" in data &&
            typeof data.message === "string"
          ) {
            message = data.message;
          }
        }
      }

      Alert.alert("Verification failed", message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resending) return;

    setResending(true);

    try {
      Alert.alert(
        "Coming soon",
        "Resending verification codes is not available yet."
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : "padding"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            {/* Brand */}
            <Pressable
              onPress={() => router.replace("/" as never)}
              style={styles.brandContainer}
            >
              <Text style={styles.brand}>
                GreenSpringHomes
              </Text>
            </Pressable>

            {/* Email icon */}
            <View style={styles.iconContainer}>
              <View style={styles.mailCircle}>
                <Ionicons
                  name="mail-outline"
                  size={38}
                  color="#16a34a"
                />
              </View>

              <View style={styles.checkBadge}>
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color="#ffffff"
                />
              </View>
            </View>

            {/* Heading */}
            <View style={styles.headingContainer}>
              <Text style={styles.title}>
                Verify your email
              </Text>

              <Text style={styles.subtitle}>
                We've sent a 6-digit verification code to
              </Text>

              <Text style={styles.email}>
                {maskEmail(email)}
              </Text>
            </View>

            {/* Code input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>
                Verification code
              </Text>

              <TextInput
                value={code}
                onChangeText={(value) =>
                  setCode(value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="Enter 6-digit code"
                placeholderTextColor="#9ca3af"
                keyboardType="number-pad"
                maxLength={6}
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                style={styles.codeInput}
              />
            </View>

            {/* Instructions */}
            <View style={styles.infoBox}>
              <Ionicons
                name="information-circle-outline"
                size={20}
                color="#6b7280"
              />

              <Text style={styles.infoText}>
                Enter the verification code we sent to your
                email address. The code may expire after a short
                period of time.
              </Text>
            </View>

            {/* Verify button */}
            <Pressable
              onPress={handleSubmit}
              disabled={code.length !== 6 || loading}
              style={[
                styles.verifyButton,
                (code.length !== 6 || loading) &&
                  styles.disabledButton,
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.verifyButtonText}>
                  Verify email
                </Text>
              )}
            </Pressable>

            {/* Resend */}
            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>
                Didn't receive the code?
              </Text>

              <Pressable
                onPress={handleResend}
                disabled={resending}
                style={styles.resendButton}
              >
                <Ionicons
                  name="refresh"
                  size={17}
                  color="#16a34a"
                />

                <Text style={styles.resendButtonText}>
                  {resending
                    ? "Sending code..."
                    : "Resend verification code"}
                </Text>
              </Pressable>
            </View>

            {/* Change email */}
            <View style={styles.footer}>
              <Pressable
                onPress={() => router.replace("/auth/register" as never)}
              >
                <Text style={styles.changeEmail}>
                  Use a different email address
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Security note */}
          <Text style={styles.securityNote}>
            Never share your verification code with anyone.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default VerifyEmail;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 35,
  },
  card: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    backgroundColor: "#ffffff",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    paddingHorizontal: 24,
    paddingVertical: 30,
    elevation: 2,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
  },
  brandContainer: {
    alignItems: "center",
    marginBottom: 32,
  },
  brand: {
    fontSize: 23,
    fontWeight: "800",
    color: "#15803d",
    letterSpacing: -0.5,
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },
  mailCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "#f0fdf4",
    alignItems: "center",
    justifyContent: "center",
  },
  checkBadge: {
    position: "absolute",
    bottom: -3,
    right: "36%",
    width: 29,
    height: 29,
    borderRadius: 15,
    backgroundColor: "#16a34a",
    borderWidth: 3,
    borderColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
  },
  headingContainer: {
    alignItems: "center",
    marginBottom: 28,
  },
  title: {
    fontSize: 27,
    fontWeight: "800",
    color: "#111827",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: "#6b7280",
    textAlign: "center",
    marginTop: 10,
  },
  email: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    marginTop: 5,
    textAlign: "center",
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 9,
  },
  codeInput: {
    height: 54,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    backgroundColor: "#f9fafb",
    paddingHorizontal: 15,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 9,
    color: "#111827",
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: "#f9fafb",
    borderWidth: 1,
    borderColor: "#f3f4f6",
    borderRadius: 12,
    padding: 14,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 21,
    color: "#4b5563",
  },
  verifyButton: {
    height: 52,
    borderRadius: 12,
    backgroundColor: "#16a34a",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
  },
  disabledButton: {
    backgroundColor: "#d1d5db",
  },
  verifyButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  resendContainer: {
    alignItems: "center",
    marginTop: 25,
  },
  resendText: {
    fontSize: 14,
    color: "#6b7280",
  },
  resendButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 10,
  },
  resendButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#16a34a",
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
    marginTop: 25,
    paddingTop: 22,
    alignItems: "center",
  },
  changeEmail: {
    fontSize: 13,
    color: "#6b7280",
  },
  securityNote: {
    textAlign: "center",
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 22,
  },
});
