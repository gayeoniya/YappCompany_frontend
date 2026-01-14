import api from "./api"; // 설정된 api 인스턴스를 가져옵니다.

// 월별 조회
export const getMemoryMonth = async (month: string) => {
  const response = await api.get(`/memory/showMemoryMonth/${month}`);
  return response.data;
};

// 일별 조회
export const getDateMemory = async (date: string) => {
  const response = await api.get(`/memory/showDateMemory/${date}`);
  return response.data;
};