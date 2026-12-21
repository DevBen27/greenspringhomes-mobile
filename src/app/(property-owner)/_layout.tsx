
import React, { useState } from "react";
import {
  View,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { Slot } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import OwnerSidebar from "@/components/property-owner/owner-sidebar";
import OwnerBottomNav from "@/components/property-owner/owner-bottom-nav";

export default function PropertyOwnerLayout() {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const { width } = useWindowDimensions();

  // Show sidebar toggle only on tablet and desktop.
  const isLargeScreen = width >= 768;

  return (
    <View style={styles.container}>
      {isLargeScreen && (
        <View style={styles.header}>
          <Pressable
            onPress={() => setSidebarVisible(true)}
            style={styles.menuButton}
            hitSlop={10}
          >
            <Ionicons name="menu" size={27} color="#14532D" />
          </Pressable>
        </View>
      )}

      <View style={styles.content}>
        <Slot />
      </View>

      <OwnerBottomNav />

      {isLargeScreen && (
        <OwnerSidebar
          visible={sidebarVisible}
          onClose={() => setSidebarVisible(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    height: 52,
    justifyContent: "center",
    paddingHorizontal: 16,
    // backgroundColor: "#FFFFFF",
    // backgroundColor: "red",
  },
  menuButton: {
    width: 42,
    height: 42,
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
});
