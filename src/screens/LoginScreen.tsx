import React from "react";
import { Text, View, Image, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { RootStackParamList } from "../navigation/types";
import { useAuth } from "../context/AuthProvider";
import "@/global.css";
import api from "../api/api";

import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { red } from "react-native-reanimated/lib/typescript/Colors";

WebBrowser.maybeCompleteAuthSession();

type LoginScreenProps = NativeStackScreenProps<RootStackParamList, "Login">;

export function PurpleGradientBackground({ children }: { children: React.ReactNode }) {
  return (
    <LinearGradient colors={["#9c92d1ff", "#512b8bff"]} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} className="flex-1">
      {children}
    </LinearGradient>
  );
}

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const { login } = useAuth();

  const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

  const handleLogin = async (provider: "kakao" | "google") => {
    try {
      if (!BASE_URL) {
        Alert.alert("설정 오류", "환경변수를 확인해주세요");
        return;
      }
      const authUrl = `${BASE_URL}/auth/${provider}`;

      // 1. 내가 만든 리다이렉트 URL 확인 (이게 백엔드 .env랑 맞아야 함)
      const redirectURL = Linking.createURL("/");
      console.log(`[DEBUG] 1. 생성된 Redirect URL: ${redirectURL}`);
      console.log(`[DEBUG] 2. 인증 시작 주소: ${authUrl}`);

      // 2. 브라우저 열기
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectURL);

      // 3. 브라우저 닫히고 결과 확인
      console.log("[DEBUG] 3. WebBrowser 결과 타입:", result.type);
      console.log("[DEBUG] 4. WebBrowser 전체 결과:", JSON.stringify(result, null, 2));

      if (result.type === "success" && result.url) {
        console.log("[DEBUG] 5. 성공 URL 감지됨:", result.url);

        const parsedUrl = Linking.parse(result.url);
        console.log("[DEBUG] 6. 파싱된 쿼리 파라미터:", parsedUrl.queryParams);

        const { queryParams } = parsedUrl;
        const status = queryParams?.status;
        const accessToken = queryParams?.access_token as string;
        const refreshToken = queryParams?.refresh_token as string;
        const regToken = queryParams?.registration_token as string;

        // 여기서 status가 문자인지 숫자인지 확인해야 함
        console.log(`[DEBUG] 7. 상태코드: ${status} (타입: ${typeof status})`);

        // 문자열 비교 확실하게 하기
        if (String(status) === "202") {
          console.log("신규 유저 발견 -> 회원가입 이동");
          navigation.replace("Register", {
            registrationToken: regToken,
            email: queryParams?.email as string,
            profileImg: queryParams?.profile_img as string,
          });
        } else if (String(status) === "200") {
          console.log("기존 유저 발견 -> 로그인 시도");

          if (accessToken && refreshToken) {
            console.log("login() 함수 호출 직전!");
            // 여기가 실행되어야 AuthProvider 로그가 뜹니다!!
            await login(accessToken, refreshToken);
          } else {
            console.error("토큰 없음! access:", accessToken, "refresh:", refreshToken);
            Alert.alert("오류", "토큰 정보가 부족합니다.");
          }
        } else {
          console.log("알 수 없는 상태 코드:", status);
        }
      } else {
        console.log("WebBrowser가 success가 아님 (취소했거나 에러)");
      }
    } catch (error) {
      console.error("LoginScreen 에러:", error);
    }
  };

  return (
    <PurpleGradientBackground>
      <SafeAreaView className="container flex-1 justify-between px-12 py-24">
        <Image source={require("@/src/assets/img/logo.png")} className="w-32 h-32" resizeMode="contain" />

        {/* login button section */}
        <View className="items-center">
          {/* kakao */}
          <Pressable
            className="bg-yellow-300 p-4 w-full rounded-3xl m-4 border border-amber-400"
            onPress={() => handleLogin("kakao")}
          >
            <Text className="text-xl text-center font-semibold">카카오톡으로 시작하기</Text>
          </Pressable>

          {/* google */}
          <Pressable
            className="bg-white p-4 w-full rounded-3xl m-4 border border-gray-400"
            onPress={() => handleLogin("google")}
          >
            <Text className="text-xl text-center font-semibold">Google 로 시작하기</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </PurpleGradientBackground>
  );
}
