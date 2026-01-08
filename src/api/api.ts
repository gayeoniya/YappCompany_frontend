import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

const api: AxiosInstance = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
});

// 요청 인터셉터: 모든 요청 나갈 때 토큰 낚아채서 헤더에 꽂아줌
api.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
        // SecureStore에서 토큰 꺼내옴
        const token = await SecureStore.getItemAsync('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error: AxiosError) => Promise.reject(error)
);

// 응답 인터셉터: 401 에러(토큰 만료) 뜨면 몰래 갱신 시도
api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError | any) => {
        const originalRequest = error.config;

        // 401 에러이고, 아직 재시도 안 해본 요청이라면
        if (error.response?.status === 401 && !originalRequest?._retry) {
            originalRequest._retry = true; // 재시도 했다 표시 (무한루프 방지)

            try {
                console.log("토큰 만료됨. 자동 갱신 시도...");
                const storedRefreshToken = await SecureStore.getItemAsync('refreshToken');
                
                if (!storedRefreshToken) {
                    // 리프레시 토큰도 없으면 찐 로그아웃
                    return Promise.reject(error);
                }

                // 새 토큰 달라고 서버에 요청
                const res = await axios.post(
                    `${BASE_URL}/auth/refresh`,
                    {},
                    { 
                        headers: { Cookie: `refresh_token=${storedRefreshToken}` }, // 쿠키 or 헤더 상황에 맞게
                        withCredentials: true 
                    }
                );

                const newAccessToken = res.data.access_token;
                
                // 새 토큰 저장
                await SecureStore.setItemAsync('accessToken', newAccessToken);
                console.log("토큰 갱신 성공!");

                // 실패했던 원래 요청의 헤더를 새 토큰으로 갈아끼움
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                
                // 원래 요청 다시 실행 (재시도)
                return api(originalRequest);

            } catch (refreshError) {
                console.error("토큰 갱신 실패 (완전 만료):", refreshError);
                // 갱신 실패하면 토큰 다 지움 (로그아웃 유도)
                await SecureStore.deleteItemAsync('accessToken');
                await SecureStore.deleteItemAsync('refreshToken');
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

export default api;