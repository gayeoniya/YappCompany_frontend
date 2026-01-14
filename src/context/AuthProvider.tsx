import React, { createContext, useState, useEffect, useContext } from "react";
import * as SecureStore from "expo-secure-store";
import api from "../api/api";

// 유저 타입 정의
interface User {
  user_ID: string;
  user_name: string;
  intro?: string;
  profile_img?: string;
  is_activate?: boolean;
}

interface AuthContextType {
  userInfo: User | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  login: (accessToken: string, refreshToken?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserInfo: () => Promise<void>;
  withdraw: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userInfo, setUserInfo] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // 앱 시작 시 자동 로그인 시도
  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync("accessToken");

      // 리프레시 토큰이 진짜 있는지 확인하는 로그
      const refreshToken = await SecureStore.getItemAsync("refreshToken");
      console.log(
        `[진단] 앱 시작 - AT 존재: ${!!accessToken}, RT 존재: ${!!refreshToken}`
      );

      if (!accessToken) {
        setIsLoading(false);
        return;
      }

      console.log("[Auth] 자동 로그인 시도...");
      const res = await api.get("/auth/me");

      setUserInfo(res.data);
      setIsLoggedIn(true);
      console.log(`[Auth] 자동 로그인 성공: ${res.data.user_name}`);
    } catch (error: any) {
      console.log(`[Auth] 자동 로그인 실패 (만료/비활성): ${error.message}`);
      await logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (accessToken: string, refreshToken?: string) => {
    try {
      setIsLoading(true);

      console.log(`[Auth] 로그인 시작 - RT 수신여부: ${!!refreshToken}`);

      // "동시에" 저장해서 저장 누락 방지 (Promise.all)
      const storageTasks = [
        SecureStore.setItemAsync("accessToken", accessToken),
      ];

      if (refreshToken) {
        storageTasks.push(
          SecureStore.setItemAsync("refreshToken", refreshToken)
        );
      }

      // 두 저장이 모두 끝날 때까지 확실히 기다림
      await Promise.all(storageTasks);
      console.log("[Auth] 토큰 SecureStore 저장 완료 (AT+RT)");

      // 저장이 잘 됐는지 즉시 검증 (Double Check)
      const savedRT = await SecureStore.getItemAsync("refreshToken");
      if (refreshToken && !savedRT) {
        console.error(
          "🚨 [치명적 오류] 리프레시 토큰 저장 실패! (재시도 필요)"
        );
        // 필요하다면 여기서 다시 저장을 시도하거나 에러 처리
      }

      // 유저 정보 가져오기
      const res = await api.get("/auth/me");
      setUserInfo(res.data);
      setIsLoggedIn(true);

      console.log("[Auth] 로그인 프로세스 최종 완료");
    } catch (error) {
      console.log("[Auth] 로그인 실패:", error);
      await logout();
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      console.log("[Auth] 서버 로그아웃 요청 시작");
      await api.post("/auth/logout");
      console.log("[Auth] 서버 로그아웃 성공");
    } catch (error: any) {
      if (error.response?.status === 401) {
        console.log("[Auth] 서버 로그아웃 스킵 (이미 만료됨/비활성)");
      } else {
        console.log(
          "[Auth] 서버 로그아웃 실패 (무시하고 로컬 삭제):",
          error.message
        );
      }
    } finally {
      console.log("[Auth] 로컬 데이터 삭제 시작");

      await SecureStore.deleteItemAsync("accessToken");
      await SecureStore.deleteItemAsync("refreshToken");

      setUserInfo(null);
      setIsLoggedIn(false);

      console.log("[Auth] 로그아웃 프로세스 완료");
    }
  };

  const updateUserInfo = async () => {
    try {
      console.log("유저 정보 동기화 시작...");
      const res = await api.get("/auth/me");

      if (res.data) {
        setUserInfo(res.data);
        console.log("유저 정보 동기화 완료:", res.data.user_name);
      }
    } catch (error) {
      console.error(" 유저 정보 동기화 실패:", error);
    }
  };

  const withdraw = async () => {
    try {
      await api.delete("/auth/delete");
      console.log("회원 탈퇴 서버 요청 성공");
    } catch (error) {
      console.error("회원 탈퇴 서버 요청 실패:", error);
      // 탈퇴 실패 시에도 로그아웃은 진행할지 여부는 기획에 따라 다름 (보통 진행함)
    } finally {
      await logout();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        userInfo,
        isLoading,
        isLoggedIn,
        login,
        logout,
        updateUserInfo,
        withdraw,
      }}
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
