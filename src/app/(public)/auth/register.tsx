import React from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, View, Pressable, Platform, } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";

type Role = {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  description: string;
  route: string;
};

const ROLES: Role[] = [
  {
    icon: "home-outline",
    title: "Find a Home",
    description:
      "Search for homes, apartments and properties that match your needs.",
    route: "/auth/tenant",
  },
  {
    icon: "business-outline",
    title: "List a Property",
    description:
      "List and manage your properties and connect with potential tenants.",
    route: "/auth/property-owner",
  },
  {
    icon: "construct-outline",
    title: "Offer a Service",
    description:
      "Offer your skills and services to people looking for trusted professionals.",
    route: "/auth/service-provider",
  },
];

export default function Register() {
  return (
    <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Back to Home */}
        <Pressable
          onPress={() => router.replace("/(public)")}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="arrow-back" size={19} color="#526158" />

          <Text style={styles.backText}>
            Back to Green
            <Text style={styles.brandAccent}>Spring</Text>
            Homes
          </Text>
        </Pressable>

        {/* Heading */}
        <View style={styles.heading}>
          <Text style={styles.title}>
            Join Green
            <Text style={styles.brandAccent}>Spring</Text>
            Homes.
          </Text>

          <Text style={styles.subtitle}>
            What would you like to use Green
            <Text style={styles.brandAccent}>Spring</Text>
            Homes for?
          </Text>
        </View>

        {/* Role Cards */}
        <View style={styles.rolesContainer}>
          {ROLES.map((role) => (
            <Pressable
              key={role.title}
              onPress={() => router.push(role.route as never)}
              style={({ pressed }) => [
                styles.roleCard,
                pressed && styles.roleCardPressed,
              ]}
            >
              <View style={styles.roleIcon}>
                <Ionicons
                  name={role.icon}
                  size={29}
                  color="#239653"
                />
              </View>

              <Text style={styles.roleTitle}>{role.title}</Text>

              <Text style={styles.roleDescription}>
                {role.description}
              </Text>

              <View style={styles.continueRow}>
                <Text style={styles.continueText}>Continue</Text>
                <Ionicons
                  name="arrow-forward"
                  size={17}
                  color="#239653"
                />
              </View>
            </Pressable>
          ))}
        </View>

        {/* Login */}
        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>
            Already have an account?{" "}
          </Text>

          <Pressable onPress={() => router.push("/auth/login")}>
            <Text style={styles.loginLink}>Log in</Text>
          </Pressable>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            GreenSpringHomes
          </Text>
          <Text style={styles.footerSubtext}>
            Find properties. Discover possibilities.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F6F8F6",
    // backgroundColor: "black",
    paddingTop: Platform.OS === "android" ? 25 : 0,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 35,
    justifyContent: "center",
  },

  pressed: {
    opacity: 0.7,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 9,
    marginBottom: 45,
  },

  backText: {
    color: "#526158",
    fontSize: 13,
    fontWeight: "600",
  },

  brandAccent: {
    color: "#239653",
  },

  heading: {
    alignItems: "center",
    marginBottom: 32,
  },

  title: {
    color: "#14201A",
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.8,
    textAlign: "center",
  },

  subtitle: {
    color: "#718078",
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginTop: 12,
    maxWidth: 300,
  },

  rolesContainer: {
    gap: 16,
  },

  roleCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1EAE4",
    borderRadius: 20,
    padding: 23,
  },

  roleCardPressed: {
    borderColor: "#239653",
    backgroundColor: "#F8FCF9",
  },

  roleIcon: {
    width: 56,
    height: 56,
    borderRadius: 15,
    backgroundColor: "#EAF6EE",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },

  roleTitle: {
    color: "#14201A",
    fontSize: 19,
    fontWeight: "800",
  },

  roleDescription: {
    color: "#718078",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 8,
  },

  continueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 20,
  },

  continueText: {
    color: "#239653",
    fontSize: 13,
    fontWeight: "700",
  },

  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 32,
  },

  loginText: {
    color: "#718078",
    fontSize: 13,
  },

  loginLink: {
    color: "#239653",
    fontSize: 13,
    fontWeight: "800",
  },

  footer: {
    alignItems: "center",
    marginTop: 45,
  },

  footerText: {
    color: "#176B3A",
    fontSize: 15,
    fontWeight: "800",
  },

  footerSubtext: {
    color: "#9AA69F",
    fontSize: 11,
    marginTop: 6,
  },
});
