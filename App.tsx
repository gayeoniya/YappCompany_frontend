import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { cssInterop } from "nativewind";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { RootStackParamList } from "./src/navigation/types";
import MainTabScreen from "./src/screens/MainTabScreen";
import LoginScreen from "./src/screens/LoginScreen";
import UploadScreen from "./src/screens/UploadScreen";
import AddPlanetScreen from "./src/screens/AddPlanetScreen";
import AlarmScreen from "./src/screens/AlarmScreen";
import PlanetDetailScreen from "./src/screens/PlanetDetailScreen";
import SettingScreen from "./src/screens/SettingScreen";
import ChangeProfile from "./src/screens/ChangeProfile";

import "@/global.css";
import { ProfileProvider } from "./src/context/ProfileContext";

cssInterop(LinearGradient, { className: "style" });

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootStack() {
  return (
    <SafeAreaProvider>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Main" component={MainTabScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen
          name="Upload"
          component={UploadScreen}
          options={{ headerShown: false, gestureEnabled: false }}
        />
        <Stack.Screen name="Alarm" component={AlarmScreen} />
        <Stack.Screen
          name="SettingScreen"
          component={SettingScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ChangeProfile"
          component={ChangeProfile}
          options={{ headerShown: false }}
        />

        <Stack.Screen name="PlanetDetail" component={PlanetDetailScreen} />
        <Stack.Screen
          name="PlanetAddModal"
          component={AddPlanetScreen}
          options={{
            headerShown: false,
            presentation: "transparentModal",
            contentStyle: { backgroundColor: "transparent" },
          }}
        />
      </Stack.Navigator>
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <ProfileProvider>
      <NavigationContainer>
        <RootStack />
      </NavigationContainer>
      </ProfileProvider>
      </GestureHandlerRootView>
  );
}
