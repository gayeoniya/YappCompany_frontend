import * as React from "react";
import { View, Text, ActivityIndicator } from "react-native"; // 로딩 화면용
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { cssInterop } from "nativewind";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { RootStackParamList } from "./src/navigation/types";
import MainTabScreen from "./src/screens/MainTabScreen";
import LoginScreen from "./src/screens/LoginScreen";
import UploadNavigator from "./src/screens/upload";
import AddPlanetScreen from "./src/screens/home/AddPlanetScreen";
import AlarmScreen from "./src/screens/home/AlarmScreen";
import PlanetDetailScreen from "./src/screens/home/PlanetDetailScreen";
import SettingScreen from "./src/screens/mypage/SettingScreen";
import ChangeProfileScreen from "./src/screens/mypage/ChangeProfile";
import FriendManageScreen from "./src/screens/friend/FriendManageScreen";
import FriendAddScreen from "./src/screens/friend/FriendAddScreen";
import FriendDetailScreen from "./src/screens/friend/FreindDetailScreen";
import DailyMemoryScreen from "./src/screens/calendar/DailyMemoryScreen";
import Register from "./src/screens/Register";
import Toast from "react-native-toast-message";
// import DiaryModalScreen from "./src/screens/DiaryModalScreen";

import "@/global.css";
import { ProfileProvider } from "./src/context/ProfileContext";
import { AuthProvider, useAuth } from "./src/context/AuthProvider";
import HomeScreen from "./src/screens/home/HomeScreen";
//import { ActivityIndicator } from "react-native/types_generated/index";

cssInterop(LinearGradient, { className: "style" });

const Stack = createNativeStackNavigator<RootStackParamList>();

const toastConfig = {
  customAlert: ({ text1 }: any) => (
    <View
      style={{
        width: "90%",
        paddingVertical: 14,
        backgroundColor: "#A29AE8",
        borderRadius: 999,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 9999,
      }}
    >
      <View
        style={{
          width: 20,
          height: 20,
          backgroundColor: "white",
          borderRadius: 999,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 8,
        }}
      >
        <Text style={{ color: "#A29AE8", fontSize: 12, fontWeight: "700" }}>
          !
        </Text>
      </View>
      <Text style={{ fontSize: 15, fontWeight: "700", color: "white" }}>
        {text1}
      </Text>
    </View>
  ),
};

function RootStack() {
  const { userInfo, isLoading } = useAuth(); // 로그인 상태 감시

  // 로딩 중이면 스플래시/로딩 화면 보여주기
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {userInfo ? (
          // 로그인 상태일 때 (Main 그룹)
          // userInfo가 있으면 이 화면들만 랜더링됨 -> 로그인 화면으로 뒤로가기 불가
          <Stack.Group>
            <Stack.Screen name="Main" component={MainTabScreen} />
            <Stack.Screen
              name="Upload"
              component={UploadNavigator}
              options={{
                headerShown: false,
                presentation: "fullScreenModal",
                gestureEnabled: false,
              }}
            />

            {/* 홈스크린 알림 / 행성 내용 / 행성추가 모달 */}
            <Stack.Screen
              name="Alarm"
              component={AlarmScreen}
              options={{
                presentation: "card",
                animation: "slide_from_left",
                gestureEnabled: false,
              }}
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

            {/* 캘린더 기억 목록 페이지 */}
            <Stack.Screen name="DailyMemory" component={DailyMemoryScreen} />

            {/* 설정 화면 필요 모달*/}
            <Stack.Screen
              name="SettingScreen"
              component={SettingScreen}
              options={{ headerShown: false, gestureEnabled: false }}
            />
            <Stack.Screen
              name="ChangeProfile"
              component={ChangeProfileScreen}
              options={{ headerShown: false, gestureEnabled: false }}
            />
            <Stack.Screen
              name="FriendManageScreen"
              component={FriendManageScreen}
            />
            <Stack.Screen name="FriendAddScreen" component={FriendAddScreen} />
            <Stack.Screen
              name="FriendDetailScreen"
              component={FriendDetailScreen}
            />
          </Stack.Group>
        ) : (
          // 비로그인 상태일 때 (Auth 그룹)
          // userInfo가 없으면 이 화면들만 보임
          <Stack.Group>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen
              name="Register"
              component={Register}
              options={{ gestureEnabled: false }} // 회원가입 중 뒤로가기 제스처 방지 원할 시
            />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <ProfileProvider>
          <NavigationContainer>
            <RootStack />
            <Toast config={toastConfig} />
          </NavigationContainer>
        </ProfileProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
