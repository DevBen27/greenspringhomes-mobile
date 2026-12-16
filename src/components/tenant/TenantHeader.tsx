import { useMemo } from "react";
import { Image, StyleSheet, Text, View, } from "react-native";
import { usePathname } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/use-auth";

const TenantHeader = () => {
  const { currentUser } = useAuth();
  const pathname = usePathname();

  const pageInfo: Record<string, { title: string }> = {
    "/tenant": {
      title: "",
    },
    "/tenant/saved-properties": {
      title: "Saved Properties",
    },
    "/tenant/settings": {
      title: "Account Settings",
    },
  };

  const currentPage = pageInfo[pathname] ?? {
    title: "Property Details",
  };

  const initials = useMemo(() => {
    const firstInitial = currentUser?.firstname?.charAt(0) ?? "";
    const lastInitial = currentUser?.lastname?.charAt(0) ?? "";

    return `${firstInitial}${lastInitial}`.toUpperCase() || "U";
  }, [currentUser?.firstname, currentUser?.lastname]);

  return (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        {/* Logo and page title */}
        <View style={styles.leftSection}>
          <Image
            source={require("../../../assets/images/GreenSpringLogo.jpeg")}
            style={styles.logo}
            resizeMode="cover"
          />

          <View style={styles.titleContainer}>
            <Text style={styles.brand}>
              Green
              <Text style={styles.brandGreen}>Spring</Text>
              Homes
            </Text>

            <Text style={styles.pageTitle} numberOfLines={1}>
              {currentPage.title}
            </Text>
          </View>
        </View>

        {/* User information */}
        <View style={styles.userSection}>
          <View style={styles.avatar}>
            <Text style={styles.initials}>{initials}</Text>
          </View>

          <View style={styles.userDetails}>
            <Text style={styles.userName} numberOfLines={1}>
              {currentUser?.firstname ?? "Tenant"}{" "}
              {currentUser?.lastname ?? ""}
            </Text>

            <Text style={styles.accountType}>
              Tenant account
            </Text>
          </View>

          <Ionicons
            name="person-outline"
            size={18}
            color="#9ca3af"
            style={styles.userIcon}
          />
        </View>
      </View>
    </View>
  );
};

export default TenantHeader;

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    zIndex: 10,
    elevation: 3,
    paddingTop: 29,
  },
  headerContent: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  leftSection: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minWidth: 0,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 9,
  },
  titleContainer: {
    flex: 1,
    minWidth: 0,
  },
  brand: {
    fontSize: 11,
    fontWeight: "500",
    color: "#111827",
    marginBottom: 3,
  },
  brandGreen: {
    color: "#16a34a",
  },
  pageTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#111827",
  },
  userSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderLeftWidth: 1,
    borderLeftColor: "#e5e7eb",
    paddingLeft: 10,
    flexShrink: 0,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 20,
    backgroundColor: "#dcfce7",
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontSize: 13,
    fontWeight: "800",
    color: "#15803d",
  },
  userDetails: {
    maxWidth: 105,
  },
  userName: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1f2937",
  },
  accountType: {
    fontSize: 10,
    color: "#6b7280",
    marginTop: 3,
  },
  userIcon: {
    marginLeft: 2,
  },
});
