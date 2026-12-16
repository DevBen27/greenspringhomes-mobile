import React, { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, } from "react-native";
import { Link, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import axios from "axios";
import { useAuth } from "@/context/use-auth";

type BackendError = {
  message?: string;
};

type ErrorResponse = {
  message?: string;
  errors?: BackendError[];
};

const Login = () => {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function toggleEye() {
    setShowPassword((prev) => !prev);
  }

 
    async function handleLogin() {
      if (loading) return;

      setError(null);

      if (!email.trim() || !password) {
        setError("Please enter your email and password.");
        return;
      }

      try {
        setLoading(true);

        const user = await login(email.trim().toLowerCase(), password);

        if (user.role === "tenant") {
          router.replace(
            user.onboardingCompleted
              ? "../../(tenant)/tenant-home"
              : "/(public)/onboarding/tenant"
          );

        } else if (user.role === "propertyOwner") {
          router.replace(
            user.onboardingCompleted
              ? "../(property-owner)/property-owner-home"
              : "/(public)/onboarding/property-owner"
          );

        } else if (user.role === "serviceProvider") {
          router.replace(
            user.onboardingCompleted
              ? "../(service-provider)/service-provider-home"
              : "/(public)/onboarding/service-provider"
          );

        } else if (user.role === "admin") {
          router.replace("./admin/admin-dashboard");

        } else {
          setError("Your account role could not be identified.");
        }

      } catch (error: unknown) {
        if (axios.isAxiosError<ErrorResponse>(error)) {
          setError(
            error.response?.data?.message ||
              "Unable to log in. Please check your credentials."
          );
        } else if (error instanceof Error) {
          setError(error.message);
        } else {
          setError("Something went wrong. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    }


  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "padding"}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.brand}>
              Green<Text style={styles.brandGreen}>Spring</Text>Homes
            </Text>

            <Text style={styles.title}>Welcome Back</Text>

            <Text style={styles.subtitle}>
              Log in to your GreenSpringHomes account.
            </Text>
          </View>

          {/* Error */}
          {error && (
            <View style={styles.errorBox}>
              <Feather
                name="alert-circle"
                size={19}
                color="#dc2626"
              />

              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Email */}
          <View style={styles.field}>
            <Text style={styles.label}>Email address</Text>

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor="#9ca3af"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              style={styles.input}
            />
          </View>

          {/* Password */}
          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>

            <View style={styles.passwordWrapper}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                placeholderTextColor="#9ca3af"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={handleLogin}
                style={[styles.input, styles.passwordInput]}
              />

              <Pressable
                onPress={toggleEye}
                accessibilityLabel={
                  showPassword ? "Hide password" : "Show password"
                }
                hitSlop={8}
                style={styles.eyeButton}
              >
                <Feather
                  name={showPassword ? "eye-off" : "eye"}
                  size={20}
                  color="#9ca3af"
                />
              </Pressable>
            </View>
          </View>

          {/* Login */}
          <Pressable
            onPress={handleLogin}
            disabled={loading}
            style={({ pressed }) => [
              styles.loginButton,
              pressed && styles.pressed,
              loading && styles.disabled,
            ]}
          >
            {loading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator color="#fff" size="small" />
                <Text style={styles.loginButtonText}>Logging in...</Text>
              </View>
            ) : (
              <Text style={styles.loginButtonText}>Log in</Text>
            )}
          </Pressable>

          {/* Register */}
          <View style={styles.registerRow}>
            <Text style={styles.registerText}>
              Don't have an account?{" "}
            </Text>

            <Link href="/auth/register" style={styles.registerLink}>
              Create an account
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Login;

const GREEN = "#16a34a";
const GREEN_DARK = "#15803d";

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  screen: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 36,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    paddingHorizontal: 22,
    paddingVertical: 30,
  },

  header: {
    marginBottom: 30,
  },

  brand: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 28,
  },

  brandGreen: {
    color: GREEN,
  },

  title: {
    fontSize: 30,
    fontWeight: "700",
    color: "#111827",
    letterSpacing: -0.6,
  },

  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: "#6b7280",
    lineHeight: 21,
  },

  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 22,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#fecaca",
    backgroundColor: "#fef2f2",
  },

  errorText: {
    flex: 1,
    fontSize: 13,
    color: "#b91c1c",
    lineHeight: 19,
  },

  field: {
    marginBottom: 22,
  },

  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 9,
  },

  input: {
    width: "100%",
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 15 : 13,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 11,
    fontSize: 15,
    color: "#111827",
  },

  passwordWrapper: {
    position: "relative",
    justifyContent: "center",
  },

  passwordInput: {
    paddingRight: 50,
  },

  eyeButton: {
    position: "absolute",
    right: 13,
    padding: 6,
  },

  loginButton: {
    marginTop: 6,
    paddingVertical: 16,
    borderRadius: 11,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },

  loginButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },

  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },

  disabled: {
    opacity: 0.6,
  },

  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    marginTop: 28,
  },

  registerText: {
    fontSize: 13,
    color: "#6b7280",
  },

  registerLink: {
    fontSize: 13,
    fontWeight: "600",
    color: GREEN_DARK,
  },
});
