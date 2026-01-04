import React from "react";
import { Text, View, Image, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { RootStackParamList } from "../navigation/types";
import "@/global.css";

import * as WebBrowser from "expo-web-browser"; // 추가
import * as Linking from "expo-linking"; // 추가

// 브라우저 세션 종료를 위해 호출
WebBrowser.maybeCompleteAuthSession();

type LoginScreenProps = NativeStackScreenProps<RootStackParamList, "Login">;

export function PurpleGradientBackground({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LinearGradient
      colors={["#9c92d1ff", "#512b8bff"]}
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 1 }}
      className="flex-1"
    >
      {children}
    </LinearGradient>
  );
}

export default function LoginScreen({ navigation }: LoginScreenProps) {
  // 구글 로그인 핸들러
  const handleGoogleLogin = async () => {
    try {
      // 1. 백엔드 구글 인증 엔드포인트 URL
      const authUrl = "http://35.185.197.114:8000/auth/google/callback";

      // 2. 웹 브라우저를 열어서 로그인 진행
      const result = await WebBrowser.openAuthSessionAsync(
        authUrl,
        Linking.createURL("/")
      );

      // 3. 로그인 성공 후 돌아왔을 때 처리 (결과 값은 백엔드 설정에 따라 다름)
      if (result.type === "success") {
        // 성공 시 메인 화면으로 이동하거나 토큰 처리
        navigation.replace("Main");
      }
    } catch (error) {
      console.error("로그인 중 오류 발생:", error);
    }
  };
  return (
    <PurpleGradientBackground>
      <SafeAreaView className="container flex-1 justify-between px-12 py-24">
        <Image
          source={require("@/src/assets/img/logo.png")}
          className="w-32 h-32"
          resizeMode="contain"
        />

        {/* login button section */}
        <View className="items-center">
          {/* kakao */}
          <Pressable
            className="bg-yellow-300 p-4 w-full rounded-3xl m-4 border border-amber-400"
            onPress={() => navigation.replace("Main")}
          >
            <Text className="text-xl text-center font-semibold">
              카카오톡으로 시작하기
            </Text>
          </Pressable>

          {/* google */}
          <Pressable
            className="bg-white p-4 w-full rounded-3xl m-4 border border-gray-400"
            onPress={handleGoogleLogin}
          >
            <Text className="text-xl text-center font-semibold">
              Google 로 시작하기
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </PurpleGradientBackground>
  );
}
