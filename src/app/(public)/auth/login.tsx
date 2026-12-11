import { useState, useRef } from "react";
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, Pressable,  StatusBar, StyleSheet, ScrollView , Text, TextInput, TouchableWithoutFeedback, View, } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Link, router, type Href } from "expo-router";
import axios from "axios";
import { useAuth } from "@/context/use-auth";
type FieldName = "email" | "password";

type AuthUser = {
  role: string;
  onboardingCompleted?: boolean;
};

function getHomeRoute(user: AuthUser): Href | null {
  switch (user.role) {
    case "tenant":
      return user.onboardingCompleted ? "/tenant/tenant-home" : "/(public)/onboarding/tenant";
    case "propertyOwner":
      return user.onboardingCompleted ? "/property-owner/property-owner-home" : "/(public)/onboarding/property-owner";
    case "serviceProvider":
      return user.onboardingCompleted
        ? "/service-provider/service-provider-home"
        : "/(public)/onboarding/service-provider";
    case "admin":
      return "/admin/admin-home";
    default:
      return null;
  }
}

export default function Login() {
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<FieldName | null>(null);

  async function handleLogin() {
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const user = await login(email.trim(), password);
      const route = getHomeRoute(user);

      if (!route) {
        setError("Your account role could not be identified.");
        return;
      }

      router.replace(route);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Unable to log in. Please check your credentials."
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }
  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const emailRef = useRef<React.ElementRef<typeof TextInput>>(null);
  const passwordRef = useRef<React.ElementRef<typeof TextInput>>(null);

function scrollToInput(input: "email" | "password") {
  setFocused(input);

  setTimeout(() => {
    if (input === "email") {
      scrollRef.current?.scrollTo({
        y: 180,
        animated: true,
      });
    } else {
      scrollRef.current?.scrollTo({
        y: 260,
        animated: true,
      });
    }
  }, 100);
}

  function handleGooglePress() {
    // Native Google sign-in needs expo-auth-session or
    // @react-native-google-signin/google-signin. Once you have the ID token,
    // call googleLogin(idToken) from useAuth and route with getHomeRoute().
    setError("Google sign-in isn't set up on mobile yet.");
  }

  const fieldStyle = (name: FieldName) => [
    styles.field,
    focused === name && styles.fieldFocused,
    error && styles.fieldError,
  ];

  const iconColor = (name: FieldName) =>
    focused === name ? "#176B3A" : "#9AA89F";

 
return (
  <KeyboardAvoidingView
    style={styles.root}
    behavior={Platform.OS === "ios" ? "padding" : "height"}
    keyboardVerticalOffset={0}
  >
    <StatusBar barStyle="light-content" />

    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={
          Platform.OS === "ios" ? "interactive" : "on-drag"
        }
        contentContainerStyle={styles.scrollContent}
        bounces={false}
      >
        {/* Hero */}
        <View style={[styles.hero, { paddingTop: insets.top + 10 }]}>
          <View style={styles.glowLarge} />
          <View style={styles.glowSmall} />

          <Pressable
            onPress={() =>
              router.canGoBack()
                ? router.back()
                : router.replace("/")
            }
            hitSlop={12}
            style={styles.backButton}
            accessibilityLabel="Go back"
          >
            <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
          </Pressable>

          <View style={styles.heroIcon}>
            <Ionicons name="home" size={26} color="#FFFFFF" />
          </View>

          <Text style={styles.title}>Welcome back</Text>

          <Text style={styles.subtitle}>
            Log in to your GreenSpringHomes account.
          </Text>
        </View>

        {/* Login Form */}
        <View style={styles.sheet}>
          {error && (
            <View style={styles.errorContainer} accessibilityRole="alert">
              <Ionicons
                name="alert-circle"
                size={20}
                color="#B42318"
              />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Google */}
          <Pressable
            style={({ pressed }) => [
              styles.googleButton,
              pressed && styles.pressed,
            ]}
            onPress={handleGooglePress}
            disabled={loading}
          >
            <Ionicons name="logo-google" size={19} color="#14201A" />
            <Text style={styles.googleText}>
              Continue with Google
            </Text>
          </Pressable>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.form}>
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
                  ref={emailRef}
                  style={styles.input}
                  placeholder="you@example.com"
                  placeholderTextColor="#9AA89F"
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => scrollToInput("email")}
                  onBlur={() => setFocused(null)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="emailAddress"
                  editable={!loading}
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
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
                  ref={passwordRef}
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#9AA89F"
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => scrollToInput("password")}
                  onBlur={() => setFocused(null)}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="password"
                  editable={!loading}
                  onSubmitEditing={handleLogin}
                  returnKeyType="go"
                />

                <Pressable
                  onPress={() => setShowPassword(prev => !prev)}
                  hitSlop={10}
                  accessibilityLabel={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  <Ionicons
                    name={
                      showPassword
                        ? "eye-off-outline"
                        : "eye-outline"
                    }
                    size={20}
                    color="#6B7A71"
                  />
                </Pressable>
              </View>
            </View>

            {/* Submit */}
            <Pressable
              style={({ pressed }) => [
                styles.submitButton,
                pressed && !loading && styles.pressed,
                loading && styles.disabledButton,
              ]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <View style={styles.loadingContent}>
                  <ActivityIndicator color="#FFFFFF" />
                  <Text style={styles.submitButtonText}>
                    Logging in…
                  </Text>
                </View>
              ) : (
                <View style={styles.loadingContent}>
                  <Text style={styles.submitButtonText}>Log in</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={18}
                    color="#FFFFFF"
                  />
                </View>
              )}
            </Pressable>
          </View>

          {/* Register */}
          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>
              Don't have an account?{" "}
            </Text>

            <Link href="/auth/register" asChild>
              <Pressable hitSlop={8}>
                <Text style={styles.registerLink}>
                  Create an account
                </Text>
              </Pressable>
            </Link>
          </View>

          <Text style={styles.footer}>
            © {new Date().getFullYear()} GreenSpringHomes
          </Text>
        </View>
      </ScrollView>
    </TouchableWithoutFeedback>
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

  hero: {
    backgroundColor: "#0F2A1D",
    paddingHorizontal: 24,
    paddingBottom: 54,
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
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#176B3A",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    marginBottom: 14,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.8,
  },

  subtitle: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },

  sheet: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -28,
    paddingHorizontal: 24,
    paddingTop: 26,
    paddingBottom: 32,
  },

  errorContainer: {
    flexDirection: "row",
    backgroundColor: "#FEF3F2",
    borderRadius: 14,
    padding: 14,
    marginBottom: 18,
    gap: 10,
  },

  errorText: {
    flex: 1,
    color: "#B42318",
    fontSize: 13.5,
    lineHeight: 19,
  },

  googleButton: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E1E7E3",
    backgroundColor: "#FFFFFF",
  },

  googleText: {
    color: "#14201A",
    fontSize: 15,
    fontWeight: "600",
  },

  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginVertical: 20,
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5E9E6",
  },

  dividerText: {
    color: "#9AA89F",
    fontSize: 13,
  },

  form: {
    gap: 18,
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
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#E5EAE6",
    backgroundColor: "#F7F9F7",
  },

  fieldFocused: {
    borderColor: "#176B3A",
    backgroundColor: "#FFFFFF",
  },

  fieldError: {
    borderColor: "#FCA5A5",
  },

  input: {
    flex: 1,
    height: "100%",
    color: "#14201A",
    fontSize: 15,
    paddingVertical: 0,
  },

  submitButton: {
    height: 56,
    backgroundColor: "#176B3A",
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
    shadowColor: "#176B3A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 5,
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

  registerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 24,
  },

  registerText: {
    color: "#6B7A71",
    fontSize: 13,
  },

  registerLink: {
    color: "#176B3A",
    fontSize: 13,
    fontWeight: "700",
  },

  footer: {
    color: "#A6B2AB",
    textAlign: "center",
    fontSize: 11.5,
    marginTop: 22,
  },
});
