import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';


const BASE_URL = process.env.EXPO_PUBLIC_API_URL

// Axios 인스턴스
const api: AxiosInstance = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
})

// 요청 인터셉터 : 토큰 주입
api.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
        const token = await SecureStore.getItemAsync('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error: AxiosError) => Promise.reject(error)
);

// 응답 인터셉터 : 토큰 재발급 로직
api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError | any) => {
        const originalRequest = error.config;

        // 401 에러, 재시도 플래그 없을 때
        if (error.response?.status === 401 && !originalRequest?._retry) {
            originalRequest._retry = true // 무한 루프 방지

            try {
                const storedRefreshToken = await SecureStore.getItemAsync('refreshToken');
                
                if (!storedRefreshToken) {
                    console.log("리프레시 토큰 없음 (로그아웃 상태). 갱신 포기.");
                    return Promise.reject(error);
                }
                console.log("토큰 만료. 재발급 시도");

                const res = await axios.post(
                    `${BASE_URL}/auth/refresh`,
                    {},
                    { withCredentials: true }
                );

                const newAccessToken = res.data.access_token;
                await SecureStore.setItemAsync('accessToken', newAccessToken);

                console.log("토큰 갱신 성공");

                // 실패했던 요청 헤더 업데이트 및 재요청
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                console.error("토큰 갱신 실패 (로그인 만료):", refreshError);
                await SecureStore.deleteItemAsync('accessToken');
                // 필요하다면 여기서 로그아웃 처리 (Context나 전역 상태 업데이트)가 필요할 수 있음
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

export default api;