import { useState } from "react";
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View, } from "react-native";
import { usePathname, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/use-auth";

const navItems = [
  {
    label: "Home",
    to: "../../(tenant)/tenant-home",
    icon: "home-outline",
    activeIcon: "home",
  },
  {
    label: "Saved",
    to: "../../(tenant)/saved-properties",
    icon: "heart-outline",
    activeIcon: "heart",
  },
  {
    label: "Providers",
    to: "../../(tenant)/tenant-service-providers",
    icon: "construct-outline",
    activeIcon: "construct",
  },
  {
    label: "Help",
    to: "../../(tenant)/support",
    icon: "headset-outline",
    activeIcon: "headset",
  },
  {
    label: "Profile",
    to: "../../(tenant)/settings",
    icon: "person-outline",
    activeIcon: "person",
  },
] as const;

const TenantBottomNav = () => {
  const pathname = usePathname();

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { logout } = useAuth();

  const isActiveRoute = (route: string) => {
    if (route === "/tenant") {
      return pathname === "/tenant" || pathname === "/tenant/";
    }

    return pathname === route || pathname.startsWith(`${route}/`);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logout();

      setShowLogoutModal(false);

      router.replace("/auth/login" as never);
    } catch (error: unknown) {
      console.error("Logout failed:", error);

      setShowLogoutModal(false);

      // Display a native error message.
      const { Alert } = require("react-native");

      Alert.alert(
        "Logout failed",
        "Unable to log out. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      {/* Bottom navigation */}
      <View style={styles.bottomNav}>
        <View style={styles.navContent}>
          {navItems.map((item) => {
            const active = isActiveRoute(item.to);

            return (
              <Pressable
                key={item.label}
                onPress={() => router.navigate(item.to as never)}
                style={styles.navItem}
              >
                {active && <View style={styles.activeIndicator} />}

                <Ionicons
                  name={
                    (active ? item.activeIcon : item.icon) as
                      React.ComponentProps<typeof Ionicons>["name"]
                  }
                  size={22}
                  color={active ? "#16a34a" : "#6b7280"}
                />

                <Text
                  style={[
                    styles.navLabel,
                    active && styles.activeNavLabel,
                  ]}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}

          {/* Logout */}
          <Pressable
            onPress={() => setShowLogoutModal(true)}
            style={styles.navItem}
          >
            <Ionicons
              name="log-out-outline"
              size={22}
              color="#6b7280"
            />

            <Text style={styles.navLabel}>Logout</Text>
          </Pressable>
        </View>
      </View>

      {/* Logout confirmation modal */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          if (!isLoggingOut) {
            setShowLogoutModal(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              if (!isLoggingOut) {
                setShowLogoutModal(false);
              }
            }}
          />

          <View style={styles.modalCard}>
            {/* Icon */}
            <View style={styles.logoutIconContainer}>
              <Ionicons
                name="log-out-outline"
                size={27}
                color="#ef4444"
              />
            </View>

            {/* Heading */}
            <Text style={styles.modalTitle}>
              Confirm Logout
            </Text>

            <Text style={styles.modalDescription}>
              Are you sure you want to log out of your
              GreenSpringHomes account? You'll need to sign in
              again to access your dashboard and saved properties.
            </Text>

            {/* Actions */}
            <View style={styles.modalActions}>
              <Pressable
                disabled={isLoggingOut}
                onPress={() => setShowLogoutModal(false)}
                style={[
                  styles.cancelButton,
                  isLoggingOut && styles.disabledButton,
                ]}
              >
                <Text style={styles.cancelButtonText}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                disabled={isLoggingOut}
                onPress={handleLogout}
                style={[
                  styles.confirmButton,
                  isLoggingOut && styles.disabledButton,
                ]}
              >
                {isLoggingOut ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <>
                    <Ionicons
                      name="log-out-outline"
                      size={17}
                      color="#ffffff"
                    />

                    <Text style={styles.confirmButtonText}>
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
};

export default TenantBottomNav;

const styles = StyleSheet.create({
  bottomNav: {
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    elevation: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  navContent: {
    height: 65,
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "space-around",
    paddingHorizontal: 3,
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    position: "relative",
  },
  activeIndicator: {
    position: "absolute",
    top: 0,
    width: 30,
    height: 3,
    borderRadius: 5,
    backgroundColor: "#16a34a",
  },
  navLabel: {
    fontSize: 10,
    fontWeight: "500",
    color: "#6b7280",
  },
  activeNavLabel: {
    color: "#16a34a",
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 22,
  },
  modalCard: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 24,
    elevation: 15,
  },
  logoutIconContainer: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: "#fef2f2",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#111827",
  },
  modalDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: "#6b7280",
    marginTop: 12,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 28,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 11,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    color: "#374151",
    fontSize: 13,
    fontWeight: "700",
  },
  confirmButton: {
    flex: 1.4,
    flexDirection: "row",
    gap: 7,
    backgroundColor: "#ef4444",
    borderRadius: 11,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButtonText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
  },
  disabledButton: {
    opacity: 0.5,
  },
});
