import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, } from "react-native";
import { Link, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import axios from "axios";
import { useAuth } from "@/context/use-auth";

type BackendError = {
  msg: string;
};

type ErrorResponse = {
  message?: string;
  errors?: BackendError[];
};

export default function ServiceProvider() {
  const { registerServiceProvider } = useAuth();
  const router = useRouter();
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleRegister() {
    setErrors([]);

    if (!firstname.trim() || !lastname.trim() || !email.trim() || !password) {
      setErrors(["Please fill in all fields."]);
      return;
    }

    try {
      setLoading(true);

      const result = await registerServiceProvider(
        firstname.trim(),
        lastname.trim(),
        email.trim().toLowerCase(),
        password
      );

      setFirstname("");
      setLastname("");
      setEmail("");
      setPassword("");

      router.push({
        pathname: "/auth/verify-email",
        params: {
          email: result.email,
        },
      });
    } catch (error: unknown) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        const backendErrors = error.response?.data?.errors;

        if (backendErrors?.length) {
          setErrors(backendErrors.map((item) => item.msg));
        } else {
          setErrors([
            error.response?.data?.message ??
              "Something went wrong. Please try again.",
          ]);
        }
      } else if (error instanceof Error) {
        setErrors([error.message]);
      } else {
        setErrors(["Something went wrong. Please try again."]);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Service Provider</Text>
            </View>

            <Text style={styles.title}>
              Create your provider account
            </Text>

            <Text style={styles.subtitle}>
              Join GreenSpringHomes and connect with people looking
              for your services.
            </Text>
          </View>

          {/* Error messages */}
          {errors.length > 0 && (
            <View style={styles.errorContainer}>
              <View style={styles.errorIcon}>
                <Text style={styles.errorIconText}>!</Text>
              </View>

              <View style={styles.errorMessages}>
                {errors.map((error, index) => (
                  <Text key={index} style={styles.errorText}>
                    {error}
                  </Text>
                ))}
              </View>
            </View>
          )}

          {/* Email registration */}
          <View style={styles.form}>
            {/* First and last name */}
            <View style={styles.nameRow}>
              <View style={styles.nameField}>
                <Text style={styles.label}>First name</Text>
                <TextInput
                  style={styles.input}
                  value={firstname}
                  onChangeText={setFirstname}
                  placeholder="Albert"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="words"
                  editable={!loading}
                />
              </View>

              <View style={styles.nameField}>
                <Text style={styles.label}>Last name</Text>
                <TextInput
                  style={styles.input}
                  value={lastname}
                  onChangeText={setLastname}
                  placeholder="Einstein"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="words"
                  editable={!loading}
                />
              </View>
            </View>

            {/* Email */}
            <View style={styles.field}>
              <Text style={styles.label}>Email address</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
              />
            </View>

            {/* Password */}
            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>

              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Create a strong password"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  editable={!loading}
                />

                <Pressable
                  onPress={() => setShowPassword((prev) => !prev)}
                  style={styles.eyeButton}
                  accessibilityLabel={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  <Feather
                    name={showPassword ? "eye-off" : "eye"}
                    size={20}
                    color="#9CA3AF"
                  />
                </Pressable>
              </View>

              <Text style={styles.helperText}>
                Use at least 8 characters for better security.
              </Text>
            </View>

            {/* Submit */}
            <Pressable
              style={[
                styles.submitButton,
                loading && styles.disabledButton,
              ]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitButtonText}>
                  Create Provider Account
                </Text>
              )}
            </Pressable>
          </View>

          {/* Login link */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>
              Already have an account?{" "}
            </Text>

            <Link href="/auth/login" style={styles.loginLink}>
              Log in
            </Link>
          </View>
          <Text style={styles.footerText}>
            After creating your account, you'll be guided through
            the next steps to complete your provider profile.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
 keyboardContainer: {
  flex: 1,
  backgroundColor: "#F9FAFB",
},
 scrollContent: {
  flexGrow: 1,
  justifyContent: "center",
  alignItems: "center",
  paddingVertical: 28,
  paddingHorizontal: 18,
},
 container: {
  width: "100%",
  maxWidth: 520,
  alignSelf: "center",
},
  header: {
    marginBottom: 28,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 30,
    marginBottom: 17,
  },
  badgeText: {
    color: "#16A34A",
    fontSize: 13,
    fontWeight: "600",
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    color: "#111827",
    lineHeight: 38,
  },
  subtitle: {
    fontSize: 15,
    color: "#6B7280",
    lineHeight: 23,
    marginTop: 10,
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 12,
    padding: 14,
    marginBottom: 22,
    gap: 10,
  },
  errorIcon: {
    width: 23,
    height: 23,
    borderRadius: 20,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
  },
  errorIconText: {
    color: "#DC2626",
    fontWeight: "700",
  },
  errorMessages: {
    flex: 1,
    gap: 5,
  },
  errorText: {
    color: "#DC2626",
    fontSize: 13,
    lineHeight: 19,
  },
  form: {
    gap: 20,
  },
  nameRow: {
    flexDirection: "row",
    gap: 12,
  },
  nameField: {
    flex: 1,
    gap: 8,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },
  passwordContainer: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  passwordInput: {
    flex: 1,
    height: "100%",
    paddingHorizontal: 14,
    fontSize: 15,
    color: "#111827",
  },
  eyeButton: {
    padding: 13,
  },
  helperText: {
    color: "#9CA3AF",
    fontSize: 12,
  },
  submitButton: {
    height: 54,
    backgroundColor: "#22C55E",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  disabledButton: {
    opacity: 0.65,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
  },
  loginText: {
    color: "#6B7280",
    fontSize: 14,
  },
  loginLink: {
    color: "#16A34A",
    fontSize: 14,
    fontWeight: "700",
  },
  introCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 22,
    marginTop: 32,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  introIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#F0FDF4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  introTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 10,
  },
  introDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: "#6B7280",
    marginBottom: 20,
  },
  benefit: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  benefitText: {
    flex: 1,
    fontSize: 13,
    color: "#374151",
    lineHeight: 19,
  },
  footerText: {
    color: "#9CA3AF",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 20,
    textAlign: "center",
  },
});
