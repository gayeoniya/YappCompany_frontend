import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { UploadStackParamList } from "./uploadTypes";

import UploadInputScreen from "./UploadInputScreen";
import UploadingScreen from "./UploadingScreen";
import UploadCompleteScreen from "./UploadCompleteScreen";
import { SafeAreaProvider } from "react-native-safe-area-context";

const Stack = createNativeStackNavigator<UploadStackParamList>();

export default function UploadNavigator() {
  return (
    <SafeAreaProvider>
      <Stack.Navigator
        initialRouteName="Input"
        screenOptions={{ headerShown: false }} // 내부 헤더는 숨김 (필요하면 각 화면에서 구현)
      >
        <Stack.Screen name="Input" component={UploadInputScreen} />

        <Stack.Screen
          name="Uploading"
          component={UploadingScreen}
          options={{ gestureEnabled: false }} // 로딩 중 뒤로가기 제스처 방지
        />

        <Stack.Screen
          name="Complete"
          component={UploadCompleteScreen}
          options={{ gestureEnabled: false }} // 완료 화면에서도 제스처로 뒤로가기 방지 (버튼으로만 제어)
        />
      </Stack.Navigator>
    </SafeAreaProvider>
  );
}
