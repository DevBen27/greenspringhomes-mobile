import React, { useState } from "react";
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

const Tenant = () => {
  const { register } = useAuth();
  const router = useRouter();

  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function toggleEye() {
    setShowPassword((prev) => !prev);
  }

  async function handleRegister() {
    if (loading) return;

    setErrors([]);

    try {
      setLoading(true);

      const result = await register(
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
        pathname: "/(public)/auth/verify-email",
        params: { email: result.email },
      });
    } catch (error: unknown) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        const data = error.response?.data;

        if (data?.errors?.length) {
          setErrors(data.errors.map((err) => err.msg));
        } else {
          setErrors([
            data?.message ||
              "Unable to create your account. Please try again.",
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
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Tenant</Text>
            </View>

            <Text style={styles.title}>Create your account</Text>

            <Text style={styles.subtitle}>
              Join GreenSpringHomes and start discovering your next home.
            </Text>
          </View>

          {/* Errors */}
          {errors.length > 0 && (
            <View style={styles.errorBox}>
              <View style={styles.errorBadge}>
                <Text style={styles.errorBadgeText}>!</Text>
              </View>

              <View style={styles.errorList}>
                {errors.map((error, index) => (
                  <Text key={index} style={styles.errorText}>
                    {error}
                  </Text>
                ))}
              </View>
            </View>
          )}

          {/* First + Last Name */}
          <View style={styles.nameRow}>
            <View style={[styles.field, styles.flex]}>
              <Text style={styles.label}>First name</Text>

              <TextInput
                value={firstname}
                onChangeText={setFirstname}
                placeholder="Albert"
                placeholderTextColor="#9ca3af"
                autoCapitalize="words"
                autoComplete="given-name"
                textContentType="givenName"
                style={styles.input}
              />
            </View>

            <View style={[styles.field, styles.flex]}>
              <Text style={styles.label}>Last name</Text>

              <TextInput
                value={lastname}
                onChangeText={setLastname}
                placeholder="Einstein"
                placeholderTextColor="#9ca3af"
                autoCapitalize="words"
                autoComplete="family-name"
                textContentType="familyName"
                style={styles.input}
              />
            </View>
          </View>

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
                placeholder="Create a strong password"
                placeholderTextColor="#9ca3af"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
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

            <Text style={styles.hint}>
              Use at least 8 characters for better security.
            </Text>
          </View>

          {/* Submit */}
          <Pressable
            onPress={handleRegister}
            disabled={loading}
            style={({ pressed }) => [
              styles.submitButton,
              pressed && styles.pressed,
              loading && styles.disabled,
            ]}
          >
            {loading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator color="#fff" size="small" />
                <Text style={styles.submitText}>Creating account...</Text>
              </View>
            ) : (
              <Text style={styles.submitText}>Create Tenant Account</Text>
            )}
          </Pressable>

          {/* Login */}
          <View style={styles.loginRow}>
            <Text style={styles.loginText}>
              Already have an account?{" "}
            </Text>

            <Link href="/auth/login" style={styles.loginLink}>
              Log in
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Tenant;

const GREEN = "#22c55e";
const GREEN_DARK = "#16a34a";

const styles = StyleSheet.create({
  flex: { flex: 1 },

  screen: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 32,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    paddingHorizontal: 20,
    paddingVertical: 28,
  },

  header: { marginBottom: 28 },

  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#f0fdf4",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 16,
  },

  badgeText: {
    fontSize: 14,
    fontWeight: "500",
    color: GREEN_DARK,
  },

  title: {
    fontSize: 28,
    fontWeight: "600",
    color: "#111827",
    letterSpacing: -0.5,
  },

  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: "#6b7280",
    lineHeight: 20,
  },

  errorBox: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#fecaca",
    backgroundColor: "#fef2f2",
  },

  errorBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#fee2e2",
    alignItems: "center",
    justifyContent: "center",
  },

  errorBadgeText: {
    color: "#dc2626",
    fontSize: 14,
    fontWeight: "700",
  },

  errorList: {
    flex: 1,
    gap: 4,
  },

  errorText: {
    fontSize: 14,
    color: "#dc2626",
  },

  nameRow: {
    flexDirection: "row",
    gap: 12,
  },

  field: {
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 8,
  },

  input: {
    width: "100%",
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 14 : 11,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    fontSize: 15,
    color: "#111827",
  },

  passwordWrapper: {
    position: "relative",
    justifyContent: "center",
  },

  passwordInput: {
    paddingRight: 48,
  },

  eyeButton: {
    position: "absolute",
    right: 12,
    padding: 6,
  },

  hint: {
    marginTop: 8,
    fontSize: 12,
    color: "#9ca3af",
  },

  submitButton: {
    marginTop: 4,
    paddingVertical: 15,
    borderRadius: 12,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },

  submitText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "500",
  },

  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },

  disabled: {
    opacity: 0.6,
  },

  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 28,
  },

  loginText: {
    fontSize: 14,
    color: "#6b7280",
  },

  loginLink: {
    fontSize: 14,
    fontWeight: "600",
    color: GREEN_DARK,
  },
});
