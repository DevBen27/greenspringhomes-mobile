import { useMemo, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View, } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Link, router } from "expo-router";
import axios from "axios";
import { useAuth } from "@/context/use-auth";

type FieldName = "firstname" | "lastname" | "email" | "password";

const STRENGTH_LABELS = ["Too short", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLORS = ["#E5E7EB", "#EF4444", "#F59E0B", "#84CC16", "#16A34A"];

function getStrength(password: string) {
  if (password.length < 8) return password.length ? 0 : -1;
  let score = 1;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(score, 4);
}

export default function Tenant() {
  const { register } = useAuth();
  const insets = useSafeAreaInsets();

  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<FieldName | null>(null);

  const strength = useMemo(() => getStrength(password), [password]);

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
          setErrors(data.errors.map((item: { msg: string }) => item.msg));
        } else {
          setErrors([
            data?.message || "Unable to create your account. Please try again.",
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

  const fieldStyle = (name: FieldName) => [
    styles.field,
    focused === name && styles.fieldFocused,
  ];

  const iconColor = (name: FieldName) =>
    focused === name ? "#176B3A" : "#9AA89F";

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
        bounces={false}
      >
        {/* Hero */}
        <View style={[styles.hero, { paddingTop: insets.top + 12 }]}>
          <View style={styles.glowLarge} />
          <View style={styles.glowSmall} />

          <Pressable
            onPress={() => router.back()}
            hitSlop={12}
            style={styles.backButton}
            accessibilityLabel="Go back"
          >
            <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
          </Pressable>

          <View style={styles.heroIcon}>
            <Ionicons name="home" size={26} color="#FFFFFF" />
          </View>

          <Text style={styles.title}>Find your next home</Text>
          <Text style={styles.subtitle}>
            Create a tenant account to browse verified rentals and book
            trusted artisans.
          </Text>
        </View>

        {/* Sheet */}
        <View style={styles.sheet}>
          {errors.length > 0 && (
            <View style={styles.errorContainer}>
              <Ionicons
                name="alert-circle"
                size={20}
                color="#B42318"
                style={styles.errorIcon}
              />
              <View style={styles.errorBody}>
                {errors.map((error, index) => (
                  <Text key={index} style={styles.errorText}>
                    {error}
                  </Text>
                ))}
              </View>
            </View>
          )}

          <View style={styles.form}>
            {/* Names */}
            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.flex]}>
                <Text style={styles.label}>First name</Text>
                <View style={fieldStyle("firstname")}>
                  <TextInput
                    style={styles.input}
                    placeholder="Ada"
                    placeholderTextColor="#B5BFB9"
                    value={firstname}
                    onChangeText={setFirstname}
                    onFocus={() => setFocused("firstname")}
                    onBlur={() => setFocused(null)}
                    autoCapitalize="words"
                    textContentType="givenName"
                    editable={!loading}
                  />
                </View>
              </View>

              <View style={[styles.inputGroup, styles.flex]}>
                <Text style={styles.label}>Last name</Text>
                <View style={fieldStyle("lastname")}>
                  <TextInput
                    style={styles.input}
                    placeholder="Okafor"
                    placeholderTextColor="#B5BFB9"
                    value={lastname}
                    onChangeText={setLastname}
                    onFocus={() => setFocused("lastname")}
                    onBlur={() => setFocused(null)}
                    autoCapitalize="words"
                    textContentType="familyName"
                    editable={!loading}
                  />
                </View>
              </View>
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email address</Text>
              <View style={fieldStyle("email")}>
                <Ionicons
                  name="mail-outline"
                  size={19}
                  color={iconColor("email")}
                />
                <TextInput
                  style={styles.input}
                  placeholder="you@example.com"
                  placeholderTextColor="#B5BFB9"
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setFocused("email")}
                  onBlur={() => setFocused(null)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="emailAddress"
                  editable={!loading}
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={fieldStyle("password")}>
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color={iconColor("password")}
                />
                <TextInput
                  style={styles.input}
                  placeholder="At least 8 characters"
                  placeholderTextColor="#B5BFB9"
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused(null)}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  textContentType="newPassword"
                  editable={!loading}
                />
                <Pressable
                  onPress={() => setShowPassword((prev) => !prev)}
                  hitSlop={10}
                  accessibilityLabel={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color="#6B7A71"
                  />
                </Pressable>
              </View>

              {strength >= 0 && (
                <View style={styles.strengthWrap}>
                  <View style={styles.strengthBars}>
                    {[1, 2, 3, 4].map((level) => (
                      <View
                        key={level}
                        style={[
                          styles.strengthBar,
                          {
                            backgroundColor:
                              strength >= level
                                ? STRENGTH_COLORS[strength]
                                : "#E5E7EB",
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <Text style={styles.strengthLabel}>
                    {STRENGTH_LABELS[strength]}
                  </Text>
                </View>
              )}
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
                  <Text style={styles.submitButtonText}>Creating account…</Text>
                </View>
              ) : (
                <View style={styles.loadingContent}>
                  <Text style={styles.submitButtonText}>Create account</Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                </View>
              )}
            </Pressable>
          </View>

          {/* Login */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <Link href="/auth/login" asChild>
              <Pressable hitSlop={8}>
                <Text style={styles.loginLink}>Log in</Text>
              </Pressable>
            </Link>
          </View>

          <Text style={styles.footer}>
            © {new Date().getFullYear()} GreenSpringHomes
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    flexGrow: 1,
  },
  flex: {
    flex: 1,
  },

  /* Hero */
  hero: {
    backgroundColor: "#0F2A1D",
    paddingHorizontal: 24,
    paddingBottom: 64,
    overflow: "hidden",
  },
  glowLarge: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "#176B3A",
    opacity: 0.55,
    top: -90,
    right: -80,
  },
  glowSmall: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#4ADE80",
    opacity: 0.12,
    bottom: -30,
    left: -40,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#176B3A",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 28,
    marginBottom: 20,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  subtitle: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 14.5,
    lineHeight: 22,
    marginTop: 10,
    maxWidth: 340,
  },

  /* Sheet */
  sheet: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -32,
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 40,
  },

  /* Errors */
  errorContainer: {
    flexDirection: "row",
    backgroundColor: "#FEF3F2",
    borderRadius: 14,
    padding: 14,
    marginBottom: 22,
    gap: 10,
  },
  errorIcon: {
    marginTop: 1,
  },
  errorBody: {
    flex: 1,
    gap: 4,
  },
  errorText: {
    color: "#B42318",
    fontSize: 13.5,
    lineHeight: 19,
  },

  /* Form */
  form: {
    gap: 20,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    color: "#27352D",
    fontSize: 13,
    fontWeight: "600",
  },
  field: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "transparent",
    backgroundColor: "#F3F6F4",
  },
  fieldFocused: {
    borderColor: "#176B3A",
    backgroundColor: "#FFFFFF",
  },
  input: {
    flex: 1,
    height: "100%",
    color: "#14201A",
    fontSize: 15,
  },

  /* Password strength */
  strengthWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 2,
  },
  strengthBars: {
    flex: 1,
    flexDirection: "row",
    gap: 5,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  strengthLabel: {
    color: "#6B7A71",
    fontSize: 12,
    fontWeight: "600",
    minWidth: 56,
    textAlign: "right",
  },

  /* Submit */
  submitButton: {
    height: 58,
    backgroundColor: "#176B3A",
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
    shadowColor: "#176B3A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 6,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 15.5,
    fontWeight: "700",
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
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },

  /* Footer */
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 28,
  },
  loginText: {
    color: "#6B7A71",
    fontSize: 14,
  },
  loginLink: {
    color: "#176B3A",
    fontSize: 14,
    fontWeight: "700",
  },
  footer: {
    color: "#A6B2AB",
    textAlign: "center",
    fontSize: 11.5,
    marginTop: 28,
  },
});