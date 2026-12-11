import { Slot } from "expo-router";
import { View, StyleSheet } from "react-native";

import TenantHeader from "@/components/tenant/TenantHeader";
import TenantBottomNav from "@/components/tenant/TenantBottomNav";

const TenantLayout = () => {
  return (
    <View style={styles.container}>
      <TenantHeader />

      <View style={styles.content}>
        <Slot />
      </View>

      <TenantBottomNav />
    </View>
  );
};

export default TenantLayout;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  content: {
    flex: 1,
  },
});
