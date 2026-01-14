// src/hooks/useHomeData.ts
import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import api from "@/src/api/api";
import { getPlanetDesign } from "@/src/constants/planet_blur";

// 타입 정의 (필요시 types.ts로 이동 가능)
export type DiaryData = {
  id: number | string;
  date: string;
  content: string;
  emotion: number;
  isFavorite: boolean;
  diaryImage: { uri: string } | null;
  from?: string;
};

const CORE_PLANET_ID = -1;
const CORE_NAME = "핵심 기억";

const CORE_PLANET = {
  id: CORE_PLANET_ID,
  name: CORE_NAME,
  typeId: 1,
  design: getPlanetDesign(1),
  isCore: true,
};

const getTodayKST = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  const kstDate = new Date(now.getTime() - offset);
  return kstDate.toISOString().split("T")[0];
};

const toDiaryData = (m: any): DiaryData => ({
  id: m.id,
  date: m.created_at ?? m.createdAt ?? new Date().toISOString(),
  content: m.content ?? "",
  emotion: m.emotion != null ? Number(m.emotion) : 0,
  isFavorite: !!(m.is_core || m.isCore),
  diaryImage: m.photo_url ? { uri: m.photo_url } : null,
  from: m.from_nickname,
});

export const useHomeData = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [planets, setPlanets] = useState<any[]>([CORE_PLANET]);
  const [diaries, setDiaries] = useState<DiaryData[]>([]);

  const fetchData = useCallback(async () => {
    try {
      // setIsLoading(true); // UX에 따라 로딩 스피너를 보여줄지 결정 (배경 갱신이면 주석 처리)
      const today = getTodayKST();
      const [planetRes, diaryRes] = await Promise.all([
        api.get("/planet/getMyPlanets"),
        api.get(`/memory/showDateMemory/${today}`),
      ]);

      // 행성 데이터 가공
      const pList = Array.isArray(planetRes.data)
        ? planetRes.data
        : planetRes.data?.planets ?? [];

      const mappedPlanets = pList.map((p: any) => ({
        id: p.id,
        name: p.id === CORE_PLANET_ID ? CORE_NAME : p.name || "행성",
        typeId: p.image || 1,
        design: getPlanetDesign(p.image || 1),
        isCore: p.is_core === true || p.id === CORE_PLANET_ID,
      }));

      const hasCore = mappedPlanets.some((p: any) => p.id === CORE_PLANET_ID);
      setPlanets(hasCore ? mappedPlanets : [CORE_PLANET, ...mappedPlanets]);

      // 일기 데이터 가공
      const dList = Array.isArray(diaryRes.data)
        ? diaryRes.data
        : diaryRes.data?.data ?? [];
      const sortedDiaries = dList.map(toDiaryData).reverse();
      setDiaries(sortedDiaries);
    } catch (error) {
      console.error("Home Data Fetch Error:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 화면이 포커스될 때마다 데이터 갱신 (여기서 자동 실행)
  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  // 로컬 상태 업데이트 (낙관적 업데이트용)
  const updateDiariesLocally = (newDiaries: DiaryData[]) => {
    setDiaries(newDiaries);
  };

  const updateFavoriteLocally = (id: number | string) => {
    setDiaries((prev) =>
      prev.map((d) => (d.id === id ? { ...d, isFavorite: !d.isFavorite } : d))
    );
  };

  return {
    planets,
    diaries,
    isLoading,
    refresh: fetchData, // 외부에서 강제로 새로고침 할 때 사용
    updateDiariesLocally, // 로컬 수정용 함수
    updateFavoriteLocally,
  };
};
