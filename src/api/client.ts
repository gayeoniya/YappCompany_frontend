import axios from "axios";

const baseURL = process.env.EXPO_PUBLIC_API_BASE_URL; // 공주님 env 키로 맞추기

export const api = axios.create({
  baseURL,
  timeout: 10000,
});
