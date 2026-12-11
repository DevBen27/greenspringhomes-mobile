import { DarkTheme, DefaultTheme, ThemeProvider, Stack, } from "expo-router";
import { useColorScheme } from "react-native";
import { AuthProvider } from "../context/auth-provider";

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <ThemeProvider
        value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
      >
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(public)" />
        </Stack>
      </ThemeProvider>
    </AuthProvider>
  );
}
