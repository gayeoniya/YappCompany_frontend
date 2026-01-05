import React from "react";
import { Text, View, Image, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { RootStackParamList } from "../navigation/types";
import "@/global.css";

import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";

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
  /* 1. 카카오 로그인 핸들러
  const handleKakaoLogin = async () => {
    try {
      const authUrl = "http://43.201.98.107:8000/auth/kakao";
      const result = await WebBrowser.openAuthSessionAsync(
        authUrl,
        Linking.createURL("/")
      );
      if (result.type === "success") {
        const parsedUrl = Linking.parse(result.url);
        const status = parsedUrl.queryParams?.status;

        console.log("카카오 로그인 결과 URL:", result.url);
        console.log("받은 상태 코드:", status);

        // 3. 상태 코드가 202인 경우 Register로 이동
        if (status === "202") {
          navigation.replace("Register");
        } else {
          // 200 등 일반 성공 시 메인으로 이동
          navigation.replace("Main");
        }
      }
    } catch (error) {
      console.error("카카오 로그인 오류:", error);
    }
  };*/

  const handleKakaoLogin = async () => {
    const authUrl = "http://43.201.98.107:8000/auth/kakao";

    // 브라우저를 띄우기 전, 백엔드가 202를 주는지 직접 찔러봅니다.
    const response = await fetch(authUrl);
    console.log("상태 코드:", response.status);

    if (response.status === 202) {
      navigation.replace("Register");
    } else {
      // 202가 아니면 브라우저 실행
      await WebBrowser.openAuthSessionAsync(authUrl, Linking.createURL("/"));
    }
  };

  //register ui 확인용으로 삭제할거임
  const handleGoogleLogin = () => {
    navigation.replace("Register");
  };

  /*const handleGoogleLogin = async () => {
    try {
      const authUrl = "http://43.201.98.107:8000/auth/google/callback";
      //const authUrl = "http://35.185.197.114:8000/auth/google/callback";
      //const authUrl = "http://35.185.197.114:8000/auth/google";
      const result = await WebBrowser.openAuthSessionAsync(
        authUrl,
        Linking.createURL("/")
      );

      if (result.type === "success") {
        console.log("로그인 성공 결과:", result.url);
        // 성공 시 메인 화면으로 이동하거나 토큰 처리
        navigation.replace("Main");
      }
    } catch (error) {
      console.error("로그인 중 오류 발생:", error);
    }
  };*/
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
            onPress={handleKakaoLogin}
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
