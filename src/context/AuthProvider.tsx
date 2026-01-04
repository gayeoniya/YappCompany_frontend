import React, { createContext, useState, useEffect, useContext } from "react";
import * as SecureStore from "expo-secure-store";
import api from "../api/api";

// 유저 정보 타입 정의 (백엔드 UserResponse 스키마 참고)
interface User {
    user_ID: string;
    user_name: string;
    intro?: string;
    profile_img?: string;
    email?: string;
}

// Context에서 사용할 데이터, 함수 타입 정의
interface AuthContextType {
    userInfo: User | null;  // 유저 정보 (없으면 null)
    isLoading: boolean;     // 앱 시작 시 로딩 중인지 확인
    login: (token: string) => Promise<void>; // 로그인 함수
    logout: () => Promise<void>;             // 로그아웃 함수
}

// Context 생성
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider 컴포넌트
export const AuthProvider = ({ children }: {children: React.ReactNode }) => {
    const [userInfo, setUserInfo] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // 앱 켜질 때 자동 로그인 체크
    useEffect(() => {
        const checkLoginStatus = async () => {
            try {
                // 토큰이 있는지 확인
                const token = await SecureStore.getItemAsync("accessToken");

                if (token) {
                    // 토큰이 있으면 백엔드에 내 정보 달라고 요청
                    // 만료됐어도 api.ts가 알아서 갱신 후 요청함
                    console.log("자동 로그인 시도")
                    const res = await api.get("auth/me");

                    setUserInfo(res.data);
                    console.log("자동 로그인 성공:", res.data.user_name);
                }
            } catch (error) {
                console.log("로그인 정보 없음 또는 세션 만료");
                await logout();   // 에러나면 로그아웃 처리
            } finally {
                setIsLoading(false); // 로딩 끝 (스플래시 스크린 끄기용)
            }
        };

        checkLoginStatus();
    }, []);

    // 로그인 함수 (로그인 화면에서 호출)
    const login = async (acessToken: string) => {
        try {
            // 토큰 저장
            await SecureStore.setItemAsync("accessToken", acessToken);
    
            // 내 정보 가져오기
            const res = await api.get("/auth/me");
            setUserInfo(res.data);
        } catch (error) {
            console.error("로그인 실패: ", error);
            throw error;  // 화면 쪽에서 에러 알림 띄우게
        }
    }

    // 로그아웃 함수
    const logout = async () => {
        try {
            // 백엔드 쿠키 삭제 요청 (실패해도 앱 로그아웃은 진행)
            await api.post("/auth/logout");
        } catch (e) {
            console.log("서버 로그아웃 에러 (무시 가능): ", e);
        }
        // 앱 내 데이터 삭제
        await SecureStore.deleteItemAsync("accessToken");
        setUserInfo(null);
    };

    return (
        <AuthContext.Provider value={{ userInfo, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

// 편하게 쓰기 위한 커스텀 Hook
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};