import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

// [동시성 처리용 변수]
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const onRefreshed = (accessToken: string) => {
  refreshSubscribers.forEach((callback) => callback(accessToken));
  refreshSubscribers = [];
};

const addRefreshSubscriber = (callback: (token: string) => void) => {
  refreshSubscribers.push(callback);
};

// [1] 요청 인터셉터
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

// [2] 응답 인터셉터
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError | any) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest?._retry) {
      
      if (isRefreshing) {
        return new Promise((resolve) => {
          addRefreshSubscriber((accessToken: string) => {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            resolve(api(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const storedRefreshToken = await SecureStore.getItemAsync('refreshToken');
        if (!storedRefreshToken) {
            isRefreshing = false;
            return Promise.reject(error);
        }

        console.log("토큰 갱신 요청 중...");
        
        // 갱신 요청
        const res = await axios.post(
          `${BASE_URL}/auth/refresh`,
          { refresh_token: storedRefreshToken }, 
          {
            headers: { 
              Authorization: `Bearer ${storedRefreshToken}`,
              Cookie: `refresh_token=${storedRefreshToken}`
            },
            withCredentials: true,
          }
        );

        // 1. 새 액세스 토큰 저장
        const newAccessToken = res.data.access_token;
        await SecureStore.setItemAsync('accessToken', newAccessToken);

        // 새 리프레시 토큰 찾기 (Body 또는 Cookie)
        let newRefreshToken = res.data.refresh_token;

        // Body에 없으면 헤더(Set-Cookie)를 뒤짐
        if (!newRefreshToken && res.headers['set-cookie']) {
            const cookies = res.headers['set-cookie']; // 배열 형태일 수 있음
            console.log("Set-Cookie 감지됨:", cookies);
            
            // 쿠키 문자열에서 'refresh_token=어쩌구;' 패턴을 찾음
            const cookieStr = Array.isArray(cookies) ? cookies.join(';') : cookies;
            const match = cookieStr.match(/refresh_token=([^;]+)/);
            if (match && match[1]) {
                newRefreshToken = match[1];
                console.log("🔎 쿠키에서 리프레시 토큰 추출 성공!");
            }
        }

        // 찾았으면 저장 (이걸 해야 다음 재시작 때 로그인 유지됨)
        if (newRefreshToken) {
            await SecureStore.setItemAsync('refreshToken', newRefreshToken);
            console.log("리프레시 토큰 업데이트 완료 (Rotation 대응)");
        } else {
            console.log("새 리프레시 토큰을 못 찾음 (기존 거 유지)");
        }
        
        console.log("갱신 성공!");
        
        onRefreshed(newAccessToken);
        isRefreshing = false;

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);

      } catch (refreshError) {
        console.error("토큰 갱신 실패 (완전 만료)");
        isRefreshing = false;
        refreshSubscribers = []; 
        await SecureStore.deleteItemAsync('accessToken');
        await SecureStore.deleteItemAsync('refreshToken');
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;