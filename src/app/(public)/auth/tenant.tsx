import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View, } from "react-native";
import { Link, router } from "expo-router";
import axios from "axios";
import { useAuth } from "@/context/use-auth";

export default function Tenant() {
  const { register } = useAuth();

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

    if (password.length < 8) {
      setErrors(["Password must contain at least 8 characters."]);
      return;
    }

    setLoading(true);

    try {
      const result = await register(
        firstname.trim(),
        lastname.trim(),
        email.trim(),
        password
      );

      router.push({
        pathname: "/auth/verify-email",
        params: { email: result.email },
      });
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data;

        if (data?.errors?.length) {
          setErrors(
            data.errors.map(
              (item: { msg: string }) => item.msg
            )
          );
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
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>

            {/* Header */}
            <View style={styles.header}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>TENANT</Text>
              </View>

              <Text style={styles.title}>
                Create your account
              </Text>

              <Text style={styles.subtitle}>
                Join GreenSpringHomes and start discovering your next home.
              </Text>
            </View>

            {/* Error Messages */}
            {errors.length > 0 && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorHeading}>
                  Something went wrong
                </Text>

                {errors.map((error, index) => (
                  <Text key={index} style={styles.errorText}>
                    • {error}
                  </Text>
                ))}
              </View>
            )}

            {/* Form */}
            <View style={styles.form}>

              {/* First Name */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>First name</Text>

                <TextInput
                  style={styles.input}
                  placeholder="Enter your first name"
                  placeholderTextColor="#9CA3AF"
                  value={firstname}
                  onChangeText={setFirstname}
                  autoCapitalize="words"
                  editable={!loading}
                />
              </View>

              {/* Last Name */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Last name</Text>

                <TextInput
                  style={styles.input}
                  placeholder="Enter your last name"
                  placeholderTextColor="#9CA3AF"
                  value={lastname}
                  onChangeText={setLastname}
                  autoCapitalize="words"
                  editable={!loading}
                />
              </View>

              {/* Email */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email address</Text>

                <TextInput
                  style={styles.input}
                  placeholder="you@example.com"
                  placeholderTextColor="#9CA3AF"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
              </View>

              {/* Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>

                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Create a strong password"
                    placeholderTextColor="#9CA3AF"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    editable={!loading}
                  />

                  <Pressable
                    onPress={() => setShowPassword((prev) => !prev)}
                    hitSlop={10}
                  >
                    <Text style={styles.showPassword}>
                      {showPassword ? "Hide" : "Show"}
                    </Text>
                  </Pressable>
                </View>

                <Text style={styles.helperText}>
                  Use at least 8 characters for better security.
                </Text>
              </View>

              {/* Submit */}
              <Pressable
                style={({ pressed }) => [
                  styles.submitButton,
                  pressed && !loading && styles.pressed,
                  loading && styles.disabledButton,
                ]}
                onPress={handleRegister}
                disabled={loading}
              >
                {loading ? (
                  <View style={styles.loadingContent}>
                    <ActivityIndicator color="#FFFFFF" />
                    <Text style={styles.submitButtonText}>
                      Creating account...
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.submitButtonText}>
                    Create Tenant Account
                  </Text>
                )}
              </Pressable>

            </View>

            {/* Login */}
            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>
                Already have an account?{" "}
              </Text>

              <Link href="/auth/login">
                <Pressable>
                  <Text style={styles.loginLink}>Log in</Text>
                </Pressable>
              </Link>
            </View>

            {/* Tenant Introduction */}
            <View style={styles.introCard}>
              <View style={styles.introBadge}>
                <Text style={styles.introBadgeText}>
                  🏠 Find your next home
                </Text>
              </View>

              <Text style={styles.introTitle}>
                Your next home could be closer than you think.
              </Text>

              <Text style={styles.introDescription}>
                Create your GreenSpringHomes account and discover properties
                that match what you're looking for. Search, explore, and
                connect with property owners from one place.
              </Text>

              <View style={styles.benefits}>
                {[
                  "Discover properties that fit your needs",
                  "Explore property details before making a decision",
                  "Manage your search from your tenant dashboard",
                ].map((item, index) => (
                  <View key={index} style={styles.benefitRow}>
                    <View style={styles.checkCircle}>
                      <Text style={styles.checkText}>✓</Text>
                    </View>

                    <Text style={styles.benefitText}>{item}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Footer */}
            <Text style={styles.footer}>
              © {new Date().getFullYear()} GreenSpringHomes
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
    backgroundColor: "#F6F8F6",
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 40,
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
    backgroundColor: "#E3F1E8",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    marginBottom: 16,
  },
  badgeText: {
    color: "#176B3A",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  title: {
    color: "#14201A",
    fontSize: 29,
    fontWeight: "800",
    letterSpacing: -0.7,
  },
  subtitle: {
    color: "#6B7A71",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 9,
  },
  errorContainer: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
    borderWidth: 1,
    borderRadius: 14,
    padding: 15,
    marginBottom: 20,
    gap: 6,
  },
  errorHeading: {
    color: "#B42318",
    fontWeight: "800",
    fontSize: 14,
    marginBottom: 3,
  },
  errorText: {
    color: "#B42318",
    fontSize: 13,
    lineHeight: 19,
  },
  form: {
    gap: 19,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    color: "#374151",
    fontSize: 13,
    fontWeight: "700",
  },
  input: {
    height: 54,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingHorizontal: 15,
    backgroundColor: "#FFFFFF",
    color: "#14201A",
    fontSize: 14,
  },
  passwordContainer: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingHorizontal: 15,
    backgroundColor: "#FFFFFF",
  },
  passwordInput: {
    flex: 1,
    height: "100%",
    color: "#14201A",
    fontSize: 14,
  },
  showPassword: {
    color: "#176B3A",
    fontWeight: "700",
    fontSize: 13,
  },
  helperText: {
    color: "#9CA3AF",
    fontSize: 11,
    marginTop: 2,
  },
  submitButton: {
    height: 55,
    backgroundColor: "#176B3A",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  loadingContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  disabledButton: {
    opacity: 0.65,
  },
  pressed: {
    opacity: 0.85,
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
  },
  loginText: {
    color: "#6B7A71",
    fontSize: 13,
  },
  loginLink: {
    color: "#176B3A",
    fontSize: 13,
    fontWeight: "800",
  },
  introCard: {
    backgroundColor: "#0F2A1D",
    borderRadius: 22,
    padding: 22,
    marginTop: 35,
  },
  introBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  introBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  introTitle: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "800",
    lineHeight: 33,
    marginTop: 24,
  },
  introDescription: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    lineHeight: 22,
    marginTop: 13,
  },
  benefits: {
    gap: 17,
    marginTop: 25,
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  checkCircle: {
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: "rgba(74,222,128,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  checkText: {
    color: "#86EFAC",
    fontSize: 15,
    fontWeight: "800",
  },
  benefitText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 12,
    lineHeight: 19,
  },
  footer: {
    color: "#A6B2AB",
    textAlign: "center",
    fontSize: 11,
    marginTop: 30,
  },
});
