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
import UploadScreen from "./src/screens/upload/UploadScreen";
import AddPlanetScreen from "./src/screens/home/AddPlanetScreen";
import AlarmScreen from "./src/screens/home/AlarmScreen";
import PlanetDetailScreen from "./src/screens/home/PlanetDetailScreen";
import SettingScreen from "./src/screens/mypage/SettingScreen";
import ChangeProfileScreen from "./src/screens/mypage/ChangeProfile";
import FriendManageScreen from "./src/screens/friend/FriendManageScreen";
import FriendAddScreen from "./src/screens/friend/FriendAddScreen";
import FriendDetailScreen from "./src/screens/friend/FreindDetailScreen";
// import DiaryModalScreen from "./src/screens/DiaryModalScreen";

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
          options={{
            headerShown: false,
            presentation: "fullScreenModal",
            gestureEnabled: false,
          }}
        />

        {/* 홈스크린 알림 / 행성 내용 / 행성추가 모달 */}
        <Stack.Screen name="Alarm" component={AlarmScreen} />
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

        {/* 설정 화면 필요 모달*/}
        <Stack.Screen
          name="SettingScreen"
          component={SettingScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ChangeProfile"
          component={ChangeProfileScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="FriendManageScreen" component={FriendManageScreen} />
        <Stack.Screen name="FriendAddScreen" component={FriendAddScreen} />
        <Stack.Screen name="FriendDetailScreen" component={FriendDetailScreen} />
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
