import "react-native-reanimated"; // MUST BE FIRST

import React, { useEffect } from "react";
import { View, ActivityIndicator, StatusBar } from "react-native";
import { NavigationContainer, DarkTheme as NavDarkTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { PaperProvider, MD3DarkTheme } from "react-native-paper";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useFonts } from "expo-font";
import { FontAwesome5 } from "@expo/vector-icons";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import {
  CormorantGaramond_600SemiBold,
  CormorantGaramond_700Bold,
} from "@expo-google-fonts/cormorant-garamond";
import {
  DMSans_400Regular,
  DMSans_500Medium,
} from "@expo-google-fonts/dm-sans";

import { useAuthStore } from "./src/stores/authStore";
import { LoginScreen } from "./src/screens/LoginScreen";
import { SwipeScreen } from "./src/screens/SwipeScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { OnboardingScreen } from "./src/screens/OnboardingScreen";
import { linking } from "./src/navigation/linking";

const Tab = createBottomTabNavigator();
const queryClient = new QueryClient();

const theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: "#edafb8",
    background: "#000000",
    surface: "#111111",
    onSurface: "#f7e1d7",
    text: "#dedbd2",
    placeholder: "#4a5759",
    outline: "#4a5759",
  },
};

function RootNavigator() {
  const initialize = useAuthStore(state => state.initialize);
  const loading = useAuthStore(state => state.loading);
  const token = useAuthStore(state => state.token);
  const hasProfile = useAuthStore(state => state.hasProfile);

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#000" }}>
        <ActivityIndicator size="large" color="#edafb8" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={NavDarkTheme} linking={linking}>
      <StatusBar barStyle="light-content" />
      {token ? (
        hasProfile ? (
          <Tab.Navigator
            screenOptions={({ route }) => ({
              headerShown: false,
              tabBarIcon: ({ color, size }) => {
                let iconName;
                if (route.name === "Discover") iconName = "seedling";
                else if (route.name === "Profile") iconName = "user-alt";
                return <FontAwesome5 name={iconName} size={size} color={color} />;
              },
              tabBarActiveTintColor: "#edafb8",
              tabBarInactiveTintColor: "#4a5759",
              tabBarStyle: {
                backgroundColor: "#000000",
                borderTopWidth: 1,
                borderTopColor: "#111",
                elevation: 0,
                height: 60,
                paddingBottom: 10,
                paddingTop: 10,
              },
              tabBarLabelStyle: { fontFamily: "DMSans_500Medium", fontSize: 12 },
            })}
          >
            <Tab.Screen name="Discover" component={SwipeScreen} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
          </Tab.Navigator>
        ) : (
          <OnboardingScreen />
        )
      ) : (
        <LoginScreen />
      )}
    </NavigationContainer>
  );
}

export default function App() {
  let [fontsLoaded] = useFonts({
    CormorantGaramond_600SemiBold,
    CormorantGaramond_700Bold,
    DMSans_400Regular,
    DMSans_500Medium,
  });

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <PaperProvider theme={theme}>
          <RootNavigator />
        </PaperProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}