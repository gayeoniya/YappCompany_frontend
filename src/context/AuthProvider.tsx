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
      const token = await SecureStore.getItemAsync("accessToken");
      if (!token) {
        setIsLoading(false); // 로딩 끝
        return;
      }

      console.log("[Auth] 자동 로그인 시도...");
      const res = await api.get("/auth/me");

      setUserInfo(res.data); // setUser -> setUserInfo
      setIsLoggedIn(true);
      console.log(`[Auth] 자동 로그인 성공: ${res.data.user_name}`);
    } catch (error: any) {
      console.log(`[Auth] 자동 로그인 실패 (만료/비활성): ${error.message}`);
      await logout();
    } finally {
      setIsLoading(false); // 로딩 끝
    }
  };

  const login = async (accessToken: string, refreshToken?: string) => {
    try {
      setIsLoading(true);

      await SecureStore.setItemAsync("accessToken", accessToken);
      if (refreshToken) {
        await SecureStore.setItemAsync("refreshToken", refreshToken);
      }

      const res = await api.get("/auth/me");
      setUserInfo(res.data); // setUser -> setUserInfo
      setIsLoggedIn(true);

      console.log("[Auth] 로그인 처리 완료");
    } catch (error) {
      console.log("[Auth] 로그인 중 정보 조회 실패:", error);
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

      setUserInfo(null); // setUser -> setUserInfo
      setIsLoggedIn(false);

      console.log("[Auth] 로그아웃 프로세스 완료");
    }
  };

  const updateUserInfo = async () => {
    try {
      console.log("🔄 유저 정보 동기화 시작...");
      const res = await api.get("/auth/me");

      if (res.data) {
        setUserInfo(res.data);
        console.log("✅ 유저 정보 동기화 완료:", res.data.user_name);
      }
    } catch (error) {
      console.error("❌ 유저 정보 동기화 실패:", error);
    }
  };

  const withdraw = async () => {
    try {
      // 백엔드 명세서: DELETE /auth/delete
      await api.delete("/auth/delete");
      console.log("회원 탈퇴 서버 요청 성공");
    } catch (error) {
      console.error("회원 탈퇴 서버 요청 실패:", error);
      throw error;
    } finally {
      // 서버 요청 결과와 상관없이 클라이언트 데이터 삭제 (로그아웃 로직 재사용)
      await SecureStore.deleteItemAsync("accessToken");
      await SecureStore.deleteItemAsync("refreshToken");
      setUserInfo(null);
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
