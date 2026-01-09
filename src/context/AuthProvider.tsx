import React, { createContext, useState, useEffect, useContext } from "react";
import { Alert } from "react-native";
import * as SecureStore from "expo-secure-store";
import api from "../api/api";
import axios from "axios";

interface User {
  user_ID: string;
  user_name: string;
  intro?: string;
  profile_img?: string;
  email?: string;
}

interface AuthContextType {
  userInfo: User | null;
  isLoading: boolean;
  login: (accessToken: string, refreshToken?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserInfo: () => Promise<void>;
  withdraw: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userInfo, setUserInfo] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

  // 1. 자동 로그인 체크
  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        // await SecureStore.deleteItemAsync("accessToken");
        // await SecureStore.deleteItemAsync("refreshToken");
        // 로그인 창 띄우는 용 (주석 지우고 reload하면 로그인 창으로 뜹니다)

        // [디버그] 앱 켜질 때 토큰이 진짜 있는지 확인
        const token = await SecureStore.getItemAsync("accessToken");
        console.log(
          "[앱 시작] 저장소 토큰 상태:",
          token ? "있음 (길이: " + token.length + ")" : "없음"
        );

        if (token) {
          console.log("자동 로그인 시도...");

          // 검증 요청
          const res = await api.get("/auth/me");

          setUserInfo(res.data);
          console.log("자동 로그인 성공:", res.data.user_name);
        } else {
          console.log("토큰 없음 -> 비로그인 상태 진입");
          setUserInfo(null);
        }
      } catch (error) {
        console.error("자동 로그인 실패 (만료됨):", error);
        await logout();
      } finally {
        setIsLoading(false);
      }
    };

    checkLoginStatus();
  }, []);

  // 2. 로그인
  const login = async (accessToken: string, refreshToken?: string) => {
    try {
      console.log("로그인 시작");

      await SecureStore.setItemAsync("accessToken", accessToken);
      if (refreshToken) {
        await SecureStore.setItemAsync("refreshToken", refreshToken);
      }

      const res = await api.get("/auth/me");
      if (!res.data) throw new Error("유저 데이터 없음");

      setUserInfo(res.data);
      console.log("로그인 완료");
    } catch (error: any) {
      console.error("로그인 실패:", error);
      Alert.alert("오류", "로그인 처리에 실패했습니다.");
      // 실패 시 잔여 데이터 삭제
      await SecureStore.deleteItemAsync("accessToken");
      await SecureStore.deleteItemAsync("refreshToken");
    }
  };

  //유저 정보 수정 업데이트하는 함수
  const updateUserInfo = async () => {
    try {
      console.log("유저 정보 동기화 시작...");
      const res = await api.get("/auth/me");

      if (res.data) {
        setUserInfo(res.data);
        console.log("유저 정보 동기화 완료:", res.data.user_name);
      }
    } catch (error) {
      console.error("유저 정보 동기화 실패:", error);
    }
  };

  //탈퇴 부분
  const withdraw = async () => {
    try {
      await api.delete("/auth/delete");
      console.log("회원 탈퇴 서버 요청 성공");
    } catch (error) {
      console.error("회원 탈퇴 서버 요청 실패:", error);
      throw error;
    } finally {
      await SecureStore.deleteItemAsync("accessToken");
      await SecureStore.deleteItemAsync("refreshToken");
      setUserInfo(null);
    }
  };

  // 3. 로그아웃 (★수정됨: 확인 사살 로직 추가★)
  // AuthProvider.tsx 내부의 logout 함수

  const logout = async () => {
    try {
      console.log("🚪 [로그아웃 시도] 서버 요청 시작");
      const token = await SecureStore.getItemAsync("accessToken");

      // 1. 서버에 로그아웃 요청 (실패해도 무시)
      if (token && BASE_URL) {
        await axios.post(
          `${BASE_URL}/auth/logout`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        console.log("   - 서버 로그아웃 성공");
      }
    } catch (e) {
      console.log("   - 서버 로그아웃 에러 (무시):", e);
    } finally {
      console.log("[앱 데이터 삭제 프로세스 시작]");

      // [핵심 1] 삭제 전에 빈 값으로 덮어쓰기 (가장 강력함)
      // 그냥 delete만 하면 가끔 OS가 무시할 때가 있음
      await SecureStore.setItemAsync("accessToken", "");
      await SecureStore.setItemAsync("refreshToken", "");

      // [핵심 2] 그 다음 삭제
      await SecureStore.deleteItemAsync("accessToken");
      await SecureStore.deleteItemAsync("refreshToken");

      // [핵심 3] 진짜 지워졌는지 눈으로 확인 (로그 확인용)
      const checkAccess = await SecureStore.getItemAsync("accessToken");
      console.log(`   - 삭제 후 검증: accessToken은 [${checkAccess}] 입니다.`);
      // 여기서 null 또는 ""이 나와야 정상

      setUserInfo(null);
      console.log("👋 [로그아웃 완료] 상태 초기화됨");
    }
  };

  return (
    <AuthContext.Provider
      value={{ userInfo, isLoading, login, logout, updateUserInfo, withdraw }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
