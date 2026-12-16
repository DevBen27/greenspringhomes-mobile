
import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, usePathname } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/context/use-auth";

type OwnerSidebarProps = {
  visible: boolean;
  onClose: () => void;
};

type NavigationItem = {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  route: string;
};

const navigationItems: NavigationItem[] = [
  {
    label: "Home",
    icon: "home-outline",
    route: "/(property-owner)/property-owner-home",
  },
  {
    label: "My Properties",
    icon: "business-outline",
    route: "/(property-owner)/properties",
  },
  {
    label: "Service Providers",
    icon: "construct-outline",
    route: "/(property-owner)/service-providers",
  },
  {
    label: "Help & Support",
    icon: "headset-outline",
    route: "/(property-owner)/support",
  },
  {
    label: "Settings",
    icon: "settings-outline",
    route: "/(property-owner)/settings",
  },
];

export default function OwnerSidebar({
  visible,
  onClose,
}: OwnerSidebarProps) {
  const pathname = usePathname();
  const { currentUser, logout } = useAuth();

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const firstName = currentUser?.firstname ?? "";
  const lastName = currentUser?.lastname ?? "";

  const userInitial = firstName
    ? firstName.charAt(0).toUpperCase()
    : "?";

  const fullName = `${firstName} ${lastName}`.trim() || "Property Owner";

  const handleNavigation = (route: string) => {
    onClose();
    router.push(route as never);
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      await logout();

      setShowLogoutModal(false);
      onClose();

      router.replace("/(public)/auth/login" as never);
    } catch (error: unknown) {
      console.error("Logout error:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const isActive = (route: string) => {
    const routeName = route.split("/").pop();

    return pathname.endsWith(`/${routeName}`);
  };

  return (
    <>
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={onClose}
      >
        <View style={styles.overlay}>
          <Pressable
            style={styles.backdrop}
            onPress={onClose}
          />

          <SafeAreaView
            edges={["top", "bottom"]}
            style={styles.drawer}
          >
            {/* Brand header */}
            <View style={styles.brandHeader}>
              <View style={styles.brandIcon}>
                <Ionicons
                  name="home"
                  size={25}
                  color="#FFFFFF"
                />
              </View>

              <View style={styles.brandTextContainer}>
                <Text style={styles.brand}>
                  Green<Text style={styles.brandGreen}>Spring</Text>
                </Text>
                <Text style={styles.brandSubtitle}>
                  HOMES
                </Text>
              </View>

              <Pressable
                onPress={onClose}
                style={styles.closeButton}
                hitSlop={10}
              >
                <Ionicons
                  name="close"
                  size={23}
                  color="#6B7280"
                />
              </Pressable>
            </View>

            {/* Profile */}
            <View style={styles.profileSection}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {userInitial}
                </Text>
              </View>

              <View style={styles.profileDetails}>
                <Text
                  style={styles.profileName}
                  numberOfLines={1}
                >
                  {fullName}
                </Text>

                <Text style={styles.profileRole}>
                  Property Owner
                </Text>
              </View>
            </View>

            {/* Navigation */}
            <ScrollView
              style={styles.navigation}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.sectionLabel}>
                MENU
              </Text>

              {navigationItems.map((item) => {
                const active = isActive(item.route);

                return (
                  <Pressable
                    key={item.label}
                    onPress={() => handleNavigation(item.route)}
                    style={({ pressed }) => [
                      styles.navigationItem,
                      active && styles.activeNavigationItem,
                      pressed && styles.pressedItem,
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={21}
                      color={active ? "#16A34A" : "#6B7280"}
                    />

                    <Text
                      style={[
                        styles.navigationLabel,
                        active && styles.activeNavigationLabel,
                      ]}
                    >
                      {item.label}
                    </Text>

                    {active && (
                      <View style={styles.activeIndicator} />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Logout */}
            <View style={styles.logoutSection}>
              <Pressable
                onPress={() => setShowLogoutModal(true)}
                style={({ pressed }) => [
                  styles.logoutButton,
                  pressed && styles.pressedItem,
                ]}
              >
                <Ionicons
                  name="log-out-outline"
                  size={21}
                  color="#EF4444"
                />

                <Text style={styles.logoutText}>
                  Logout
                </Text>
              </Pressable>

              <Text style={styles.versionText}>
                GreenSpringHomes
              </Text>
            </View>
          </SafeAreaView>
        </View>
      </Modal>

      {/* Logout confirmation */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.confirmationOverlay}>
          <View style={styles.confirmationCard}>
            <View style={styles.logoutIconContainer}>
              <Ionicons
                name="log-out-outline"
                size={27}
                color="#EF4444"
              />
            </View>

            <Text style={styles.confirmationTitle}>
              Confirm Logout
            </Text>

            <Text style={styles.confirmationDescription}>
              Are you sure you want to log out of your
              GreenSpringHomes account? You'll need to sign in
              again to access your dashboard.
            </Text>

            <View style={styles.confirmationActions}>
              <Pressable
                onPress={() => setShowLogoutModal(false)}
                disabled={loggingOut}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                onPress={handleLogout}
                disabled={loggingOut}
                style={styles.confirmLogoutButton}
              >
                {loggingOut ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <>
                    <Ionicons
                      name="log-out-outline"
                      size={17}
                      color="#FFFFFF"
                    />
                    <Text style={styles.confirmLogoutText}>
                      Yes, Log Out
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  drawer: {
    width: "82%",
    maxWidth: 340,
    backgroundColor: "#FFFFFF",
    flex: 1,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    overflow: "hidden",
  },
  brandHeader: {
    minHeight: 85,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 19,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  brandIcon: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: "#14532D",
    alignItems: "center",
    justifyContent: "center",
  },
  brandTextContainer: {
    marginLeft: 11,
    flex: 1,
  },
  brand: {
    fontSize: 19,
    fontWeight: "800",
    color: "#1F2937",
  },
  brandGreen: {
    color: "#16A34A",
  },
  brandSubtitle: {
    fontSize: 9,
    letterSpacing: 3,
    fontWeight: "700",
    color: "#9CA3AF",
    marginTop: 2,
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  avatar: {
    width: 47,
    height: 47,
    borderRadius: 24,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 19,
    fontWeight: "700",
    color: "#16A34A",
  },
  profileDetails: {
    flex: 1,
    marginLeft: 12,
  },
  profileName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1F2937",
  },
  profileRole: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 4,
  },
  navigation: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 24,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#9CA3AF",
    letterSpacing: 1.5,
    marginBottom: 13,
    marginLeft: 5,
  },
  navigationItem: {
    minHeight: 51,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
    borderRadius: 11,
    marginBottom: 7,
    gap: 13,
  },
  activeNavigationItem: {
    backgroundColor: "#F0FDF4",
  },
  navigationLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: "500",
    color: "#6B7280",
  },
  activeNavigationLabel: {
    color: "#16A34A",
    fontWeight: "700",
  },
  activeIndicator: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#16A34A",
  },
  pressedItem: {
    opacity: 0.7,
  },
  logoutSection: {
    paddingHorizontal: 18,
    paddingTop: 15,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  logoutButton: {
    minHeight: 49,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    paddingHorizontal: 12,
    borderRadius: 11,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#EF4444",
  },
  versionText: {
    textAlign: "center",
    color: "#D1D5DB",
    fontSize: 10,
    marginTop: 12,
  },
  confirmationOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
  },
  confirmationCard: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
  },
  logoutIconContainer: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  confirmationTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#111827",
  },
  confirmationDescription: {
    fontSize: 13,
    lineHeight: 21,
    color: "#6B7280",
    marginTop: 10,
  },
  confirmationActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 25,
  },
  cancelButton: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  confirmLogoutButton: {
    flex: 1.3,
    height: 48,
    backgroundColor: "#EF4444",
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  confirmLogoutText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});
