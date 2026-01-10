import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // 쿠키 공유 허용
});

// [동시성 처리용 변수]
// 401 에러가 여러 개 동시에 터졌을 때, 토큰 갱신은 한 번만 하고 나머지는 대기시키기 위함
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

// 대기 중인 요청들에게 새 토큰을 나눠주고 재시작시키는 함수
const onRefreshed = (accessToken: string) => {
  refreshSubscribers.forEach((callback) => callback(accessToken));
  refreshSubscribers = [];
};

const addRefreshSubscriber = (callback: (token: string) => void) => {
  refreshSubscribers.push(callback);
};

// [1] 요청 인터셉터 (모든 요청에 AccessToken 싣기)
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

// [2] 응답 인터셉터 (401 감지 및 토큰 갱신)
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError | any) => {
    const originalRequest = error.config;

    // 401 에러(토큰 만료)이고, 아직 재시도하지 않은 요청이라면
    if (error.response?.status === 401 && !originalRequest?._retry) {
      
      // 이미 누군가 토큰을 갱신 중이라면 -> 줄 서서 대기(Queue)
      if (isRefreshing) {
        return new Promise((resolve) => {
          addRefreshSubscriber((accessToken: string) => {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            resolve(api(originalRequest));
          });
        });
      }

      // 내가 대표로 총대 메고 갱신 시작
      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const storedRefreshToken = await SecureStore.getItemAsync('refreshToken');
        
        // 리프레시 토큰조차 없으면 -> 로그아웃시켜야 함
        if (!storedRefreshToken) {
            console.log("[API] 리프레시 토큰 없음. 갱신 불가.");
            isRefreshing = false;
            return Promise.reject(error);
        }

        console.log("[API] 토큰 갱신 요청 시도...");
        
        // 백엔드에 갱신 요청
        // 중요: 백엔드가 request.cookies.get()으로 확인하므로, Cookie 헤더를 직접 조립해야 함
        const res = await axios.post(
          `${BASE_URL}/auth/refresh`,
          { refresh_token: storedRefreshToken }, // Body에 토큰 투입
          {
            headers: { 
              // 혹시 모르니 쿠키 헤더도 유지 (보험용)
              Cookie: `refresh_token=${storedRefreshToken}`,
            },
            withCredentials: true,
          }
        );

        // 1. 새 액세스 토큰 저장
        const newAccessToken = res.data.access_token;
        await SecureStore.setItemAsync('accessToken', newAccessToken);
        console.log("[API] Access Token 갱신 및 저장 완료");

        // 2. (옵션) 새 리프레시 토큰이 왔는지 확인 (Rotation 대응)
        // 백엔드가 새 쿠키를 구워줬는지 확인 (대소문자 무시하고 찾기)
        let newRefreshToken = res.data.refresh_token; // Body에 있을 경우
        
        // Body에 없으면 헤더(Set-Cookie) 확인
        if (!newRefreshToken) {
            // Axios 헤더는 소문자로 정규화되기도 하지만, 확실하게 하기 위해 원본 확인
            const setCookie = res.headers['set-cookie'] || res.headers['Set-Cookie'];
            
            if (setCookie) {
                const cookieStr = Array.isArray(setCookie) ? setCookie.join(';') : setCookie;
                const match = cookieStr.match(/refresh_token=([^;]+)/);
                if (match && match[1]) {
                    newRefreshToken = match[1];
                    console.log("[API] 쿠키에서 새 Refresh Token 발견!");
                }
            }
        }

        // 새 리프레시 토큰이 있다면 교체 (없으면 기존 것 유지)
        if (newRefreshToken) {
            await SecureStore.setItemAsync('refreshToken', newRefreshToken);
            console.log("[API] Refresh Token 교체 완료");
        }
        
        // 3. 대기 중이던 요청들에게 새 토큰 배급 및 재실행
        isRefreshing = false;
        onRefreshed(newAccessToken);

        // 4. 실패했던 원래 요청 재실행
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);

      } catch (refreshError) {
        // 갱신 실패 (리프레시 토큰도 만료됨) -> 완전 로그아웃
        console.error("[API] 토큰 갱신 실패 (완전 만료). 로그아웃 처리 필요.");
        
        isRefreshing = false;
        refreshSubscribers = []; 
        
        // 앱 내 토큰 삭제 (AuthProvider가 감지하고 로그아웃 처리하게 에러 던짐)
        await SecureStore.deleteItemAsync('accessToken');
        await SecureStore.deleteItemAsync('refreshToken');
        
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;