import React from "react";
import { Text, View, Image, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { RootStackParamList } from "../navigation/types";
import { useAuth } from "../context/AuthProvider";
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
  const { login } = useAuth();

  const handleKakaoLogin = async () => {
    try {
      const authUrl = "http://43.201.98.107:8000/auth/kakao";
      console.log("1. 브라우저 인증 시작");

      const result = await WebBrowser.openAuthSessionAsync(
        authUrl,
        Linking.createURL("/")
      );

      if (result.type === "success") {
        console.log("2. 앱 복귀 성공! URL 분석을 시작합니다.");

        const parsedUrl = Linking.parse(result.url);
        const status = parsedUrl.queryParams?.status;
        const regToken = parsedUrl.queryParams?.registration_token;
        const accessToken = parsedUrl.queryParams?.access_token;

        console.log("3. 추출된 상태 코드:", status);

        // 3. 상태 코드에 따른 화면 이동 (문자열로 비교)
        if (status === "202") {
          console.log("신규 유저: 회원가입 페이지로 이동");
          navigation.replace("Register", { registrationToken: regToken });
        } else if (status === "200" || accessToken) {
          console.log("기존 유저: login 함수 호출 시도...");

          try {
            await login(accessToken as string);
            console.log("login 함수 실행 완료 및 유저 정보 세팅됨");
          } catch (e) {
            console.error("login 함수 도중 에러 발생:", e);
          }
        }
      }
    } catch (error) {
      console.error("에러 발생:", error);
    }
  };

  //register ui 확인용으로 삭제할거임
  /*const handleGoogleLogin = () => {
    navigation.replace("Register");
  };*/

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
            //onPress={handleGoogleLogin}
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
