import { DarkTheme, DefaultTheme, Tabs, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Tabs>
        <Tabs.Screen name="(public)/_layout" options={{ href: null, tabBarStyle: { display: 'none' }, headerShown: false, }} />
        <Tabs.Screen name="(public)/explore" options={{ href: null, tabBarStyle: { display: 'none' }, headerShown: false, }} />
      </Tabs>
    </ThemeProvider>
  );
}
