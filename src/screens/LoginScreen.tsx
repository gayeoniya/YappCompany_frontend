import React, { useState } from "react";
import {
  Text,
  View,
  Image,
  Pressable,
  Alert,
  Modal,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { RootStackParamList } from "../navigation/types";
import { useAuth } from "../context/AuthProvider";
import "@/global.css";
import api from "../api/api"; // Axios 인스턴스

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

  // --- 계정 복구 관련 상태 ---
  const [showReactivateModal, setShowReactivateModal] = useState(false);
  const [recoveryToken, setRecoveryToken] = useState("");

  const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

  // --- 계정 복구 API 요청 함수 ---
  const requestReactivate = async () => {
    try {
      if (!recoveryToken) {
        Alert.alert("오류", "복구 토큰이 없습니다. 다시 로그인해주세요.");
        setShowReactivateModal(false);
        return;
      }

      console.log("🛠 [DEBUG] 계정 복구 요청 보냄...");

      // 백엔드에 복구 요청
      const res = await api.post("/auth/recover", {
        recovery_token: recoveryToken,
      });

      // 백엔드가 뭘 보내줬는지 확인
      console.log("====================================");
      console.log("진단] 복구 응답 데이터:", JSON.stringify(res.data, null, 2));
      console.log("====================================");

      if (res.data.status === "account_recovered_and_logged_in") {
        Alert.alert("환영합니다!", "계정이 성공적으로 복구되었습니다.");
        setShowReactivateModal(false);

        // 여기서 변수명을 잘 보세요. 백엔드는 snake_case로 줍니다.
        const access_token = res.data.access_token;
        const refresh_token = res.data.refresh_token; // 👈 여기가 비어있는지 확인

        if (!refresh_token) {
          console.error("백엔드가 RT를 안 줬습니다 (서버 재시작 했나요?)");
        }

        // 로그인 처리 (이제 RT가 있으면 true가 뜰 겁니다)
        await login(access_token, refresh_token);
      }
    } catch (error: any) {
      console.error("계정 복구 실패:", error);
      const msg =
        error.response?.data?.detail || "계정 복구 중 오류가 발생했습니다.";
      Alert.alert("실패", msg);
      setShowReactivateModal(false);
    }
  };

  const handleLogin = async (provider: "kakao" | "google") => {
    try {
      if (!BASE_URL) {
        Alert.alert("설정 오류", "환경변수를 확인해주세요");
        return;
      }
      const authUrl = `${BASE_URL}/auth/${provider}`;
      const redirectURL = Linking.createURL("/");

      console.log(`[DEBUG] 인증 시작: ${authUrl}`);

      // 브라우저 열기
      const result = await WebBrowser.openAuthSessionAsync(
        authUrl,
        redirectURL
      );

      if (result.type === "success" && result.url) {
        const parsedUrl = Linking.parse(result.url);
        console.log("============================================");
        console.log(
          "📥 [진단] 백엔드가 준 전체 파라미터:",
          JSON.stringify(parsedUrl.queryParams, null, 2)
        );
        console.log("============================================");
        console.log("[DEBUG] 파싱된 파라미터:", parsedUrl.queryParams);

        const { queryParams } = parsedUrl;
        const status = queryParams?.status;
        const accessToken = queryParams?.access_token as string;
        const refreshToken = queryParams?.refresh_token as string; // 쿠키로 오면 없을 수도 있음
        const regToken = queryParams?.registration_token as string;

        // 상태 코드별 분기 처리

        // 1. 비활성화(탈퇴)된 계정 (409)
        if (String(status) === "409") {
          console.log("비활성화 계정 감지. 복구 프로세스 시작.");
          setRecoveryToken(queryParams?.recovery_token as string);
          setShowReactivateModal(true);
          return;
        }

        // 2. 신규 회원 (202) -> 회원가입 화면으로
        if (String(status) === "202") {
          console.log("신규 유저 -> 회원가입 이동");
          navigation.navigate("Register", {
            registrationToken: regToken,
            email: queryParams?.email as string,
            profileImg: queryParams?.profile_img as string,
          });
          return;
        }

        // 3. 기존 회원 로그인 성공 (200)
        if (String(status) === "200") {
          console.log("로그인 성공");
          if (accessToken) {
            await login(accessToken, refreshToken);
          } else {
            Alert.alert("오류", "토큰 정보를 받지 못했습니다.");
          }
          return;
        }

        // 그 외 에러
        console.log("알 수 없는 상태 코드:", status);
      }
    } catch (error) {
      console.error("LoginScreen 에러:", error);
    }
  };

  return (
    <PurpleGradientBackground>
      <SafeAreaView className="container flex-1 justify-between px-10 py-24">
        <Image
          source={require("@/src/assets/img/logo.png")}
          className="w-32 h-32"
          resizeMode="contain"
        />

        {/* login button section */}
        <View className="items-center">
          {/* kakao */}
          <Pressable className="w-full" onPress={() => handleLogin("kakao")}>
            <Image
              source={require("@/src/assets/img/카카오.png")}
              className="w-full h-17"
              resizeMode="contain"
            />
          </Pressable>

          {/* google */}
          <Pressable
            className="w-full -mt-10"
            onPress={() => handleLogin("google")}
          >
            <Image
              source={require("@/src/assets/img/구글.png")}
              className="w-full h-17"
              resizeMode="contain"
            />
          </Pressable>
        </View>

        {/* 계정 복구 모달 UI */}
        <Modal
          transparent={true}
          visible={showReactivateModal}
          animationType="fade"
          onRequestClose={() => setShowReactivateModal(false)}
        >
          <View className="flex-1 justify-center items-center bg-black/50">
            <View className="bg-white w-[85%] p-6 rounded-2xl items-center shadow-lg">
              <Text className="text-xl font-bold mb-3 text-[#4A5086]">
                돌아오신 것을 환영합니다!
              </Text>
              <Text className="text-center text-gray-400 mb-8 leading-6 text-base">
                계정을 복구하시면{"\n"}
                사용자님의 기억과 행성이 모두 복구됩니다.{"\n"}
                복구하시겠습니까?
              </Text>

              <View className="flex-row gap-3 w-full">
                <TouchableOpacity
                  onPress={() => setShowReactivateModal(false)}
                  className="flex-1 bg-gray-200 py-3.5 rounded-xl items-center"
                >
                  <Text className="text-gray-600 font-bold text-base">
                    취소
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={requestReactivate}
                  className="flex-1 bg-[#A9A3F5] py-3.5 rounded-xl items-center"
                >
                  <Text className="text-white font-bold text-base">
                    복구하기
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </PurpleGradientBackground>
  );
}
