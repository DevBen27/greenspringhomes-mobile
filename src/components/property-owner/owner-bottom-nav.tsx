import { useState } from "react";
import { View, Text, StyleSheet, Pressable, Modal, ActivityIndicator, } from "react-native";
import { Feather } from "@expo/vector-icons";
import { usePathname, useRouter, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/use-auth";

const navItems = [
  {
    label: "Home",
    icon: "home",
    href: "/property-owner/property-owner-home",
  },
  {
    label: "Add",
    icon: "plus-circle",
    href: "/property-owner/property-owner-add",
  },
  {
    label: "Properties",
    icon: "briefcase",
    href: "/property-owner/properties",
  },
  {
    label: "Help",
    icon: "headphones",
    href: "/property-owner/support",
  },
  {
    label: "Settings",
    icon: "settings",
    href: "/property-owner/settings",
  },
] as const;

const OwnerBottomNav = () => {
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logout();

      setShowLogoutModal(false);
      router.replace("../(public)/auth/login");
    } catch (error: unknown) {
      console.error("Logout failed:", error);

      setShowLogoutModal(false);

      const { Alert } = require("react-native");
      Alert.alert(
        "Logout Failed",
        "Unable to log out. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  const isActive = (href: string) => {
    if (href === "/property-owner/property-owner-home") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Bottom Navigation */}
      <View
        style={[
          styles.container,
          { paddingBottom: Math.max(insets.bottom, 8) },
        ]}
      >
        {navItems.map((item) => {
          const active = isActive(item.href);

          return (
            <Pressable
              key={item.label}
              style={styles.navItem}
              onPress={() => router.push(item.href as Href)}
            >
              {active && <View style={styles.activeIndicator} />}

              <Feather
                name={item.icon}
                size={21}
                color={active ? "#16A34A" : "#6B7280"}
                style={active ? styles.activeIcon : undefined}
              />

              <Text
                style={[
                  styles.navLabel,
                  active && styles.activeLabel,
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
          style={styles.navItem}
          onPress={() => setShowLogoutModal(true)}
        >
          <Feather name="log-out" size={21} color="#6B7280" />

          <Text style={styles.navLabel}>Logout</Text>
        </Pressable>
      </View>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          if (!isLoggingOut) setShowLogoutModal(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Logout Icon */}
            <View style={styles.logoutIconContainer}>
              <Feather
                name="log-out"
                size={26}
                color="#EF4444"
              />
            </View>

            <Text style={styles.modalTitle}>
              Confirm Logout
            </Text>

            <Text style={styles.modalDescription}>
              Are you sure you want to log out of your
              GreenSpringHomes account? You'll need to sign in
              again to access your property dashboard and listings.
            </Text>

            {/* Modal Actions */}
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
                  styles.logoutButton,
                  isLoggingOut && styles.disabledButton,
                ]}
              >
                {isLoggingOut ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <>
                    <Feather
                      name="log-out"
                      size={17}
                      color="#FFFFFF"
                    />
                    <Text style={styles.logoutButtonText}>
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

export default OwnerBottomNav;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "space-around",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingHorizontal: 4,
    paddingTop: 6,
    minHeight: 64,
  },

  navItem: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    position: "relative",
  },

  activeIndicator: {
    position: "absolute",
    top: -6,
    width: 32,
    height: 3,
    borderRadius: 10,
    backgroundColor: "#16A34A",
  },

  activeIcon: {
    transform: [{ translateY: -2 }],
  },

  navLabel: {
    fontSize: 10,
    fontWeight: "500",
    color: "#6B7280",
  },

  activeLabel: {
    color: "#16A34A",
    fontWeight: "700",
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  modalContent: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    elevation: 10,
  },

  logoutIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  modalTitle: {
    fontSize: 21,
    fontWeight: "700",
    color: "#111827",
  },

  modalDescription: {
    fontSize: 14,
    lineHeight: 23,
    color: "#6B7280",
    marginTop: 12,
  },

  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 28,
  },

  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },

  cancelButtonText: {
    color: "#374151",
    fontSize: 13,
    fontWeight: "700",
  },

  logoutButton: {
    flex: 1,
    flexDirection: "row",
    gap: 7,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#EF4444",
    alignItems: "center",
    justifyContent: "center",
  },

  logoutButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  disabledButton: {
    opacity: 0.5,
  },
});
