import { Redirect } from "expo-router";
import { ActivityIndicator, StyleSheet, View, } from "react-native";
import { useAuth } from "@/context/use-auth";
import { getHomeRoute } from "@/utils/auth-routes";

export default function Index() {
  const { currentUser, loading } = useAuth();

  // Wait until SecureStore and the backend finish checking the session.
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#176B3A" />
      </View>
    );
  }

  // No authenticated user: show the public landing page.
  if (!currentUser) {
    return <Redirect href="/(public)" />;
  }

  // Authenticated user: determine their dashboard.
  const destination = getHomeRoute(currentUser);

  if (!destination) {
    return <Redirect href="/(public)" />;
  }

  return <Redirect href={destination} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
});
