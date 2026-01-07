import React, { createContext, useState, useEffect, useContext } from "react";
import { Alert } from "react-native";
import * as SecureStore from "expo-secure-store";
import api from "../api/api";

// 유저 정보 타입
interface User {
  user_ID: string;
  user_name: string;
  intro?: string;
  profile_img?: string;
  email?: string;
}

// Context 타입
interface AuthContextType {
  userInfo: User | null;
  isLoading: boolean;
  // 인자 2개 받도록 (refreshToken은 선택사항)
  login: (accessToken: string, refreshToken?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userInfo, setUserInfo] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 앱 켜질 때 자동 로그인 체크
  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const token = await SecureStore.getItemAsync("accessToken");

        if (token) {
          console.log("자동 로그인 시도");
          // 토큰이 만료됐어도 api.js 인터셉터가 refreshToken을 써서 알아서 갱신해옴
          const res = await api.get("/auth/me");

          setUserInfo(res.data);
          console.log("자동 로그인 성공:", res.data.user_name);
        }
      } catch (error) {
        console.log("로그인 정보 없음 또는 세션 만료");
        await logout(); // 에러나면 로그아웃
      } finally {
        setIsLoading(false); // 로딩 끝
      }
    };

    checkLoginStatus();
  }, []);

  // refresh, access Token 인자로 받음
  const login = async (accessToken: string, refreshToken?: string) => {
    try {
      console.log("================ LOGIN DEBUG START ================");

      // 1. 토큰 저장
      await SecureStore.setItemAsync("accessToken", accessToken);
      if (refreshToken) {
        await SecureStore.setItemAsync("refreshToken", refreshToken);
      }
      console.log("1. 토큰 저장 완료 & 헤더 강제 주입");

      // 2. 헤더 강제 주입
      api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;

      // 3. 내 정보 요청
      console.log("2. /auth/me 요청 시작...");
      const res = await api.get("/auth/me");

      // 🔥 [핵심] 서버가 주는 데이터를 눈으로 확인해야 합니다.
      console.log("3. 서버 응답 코드:", res.status);
      console.log("4. 서버 응답 데이터(res.data):", JSON.stringify(res.data, null, 2));

      // 4. 데이터 검증 (여기서 많이 죽습니다)
      if (!res.data) {
        throw new Error("데이터가 비어있습니다.");
      }

      // 만약 백엔드가 { "data": { ... } } 형태로 준다면 아래처럼 바꿔야 함
      // const userData = res.data.data || res.data;
      const userData = res.data;

      console.log("5. 상태 업데이트 직전:", userData);

      // 5. 상태 업데이트
      setUserInfo(userData);

      console.log("6. setUserInfo 호출 완료 (이제 화면 넘어가야 함)");
      console.log("================ LOGIN DEBUG END ================");
    } catch (error: any) {
      console.error("❌ 로그인 함수 내부 에러:", error);
      console.error("❌ 에러 상세:", error.response?.data || error.message);

      // 에러가 났으면 사용자에게 알려줘야 함
      Alert.alert("로그인 처리 실패", "데이터를 불러오는 중 오류가 발생했습니다.");
    }
  };

  // 로그아웃
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      console.log("서버 로그아웃 에러 (무시 가능): ", e);
    }

    // 로그아웃 시 토큰 둘 다 삭제
    await SecureStore.deleteItemAsync("accessToken");
    await SecureStore.deleteItemAsync("refreshToken");

    setUserInfo(null);
  };

  return <AuthContext.Provider value={{ userInfo, isLoading, login, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
