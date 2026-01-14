import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import api from "@/src/api/api";
import { getPlanetDesign } from "@/src/constants/planet_blur";

// ------------------------------------------------------------------
// 1. 타입 정의 및 상수 (가독성을 위해 상단 배치)
// ------------------------------------------------------------------

// 기존 DiaryData -> HomeMemory로 변경 (의미 명확화)
export type HomeMemory = {
  id: number | string;
  date: string;
  content: string;
  emotion: number;
  isFavorite: boolean;
  image?: { uri: string } | null; // diaryImage -> image (일반화)
  from?: string;
};

// 핵심 기억(즐겨찾기) 행성 상수
const CORE_PLANET_ID = -1;
const CORE_PLANET_NAME = "핵심 기억";

const DEFAULT_CORE_PLANET = {
  id: CORE_PLANET_ID,
  name: CORE_PLANET_NAME,
  typeId: 1,
  design: getPlanetDesign(1),
  isCore: true,
};

// 한국 시간(KST) 기준 오늘 날짜 구하기 (YYYY-MM-DD)
const getTodayKST = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  const kstDate = new Date(now.getTime() - offset);
  return kstDate.toISOString().split("T")[0];
};

// 서버 데이터를 UI용 데이터로 변환하는 매퍼 함수
const formatToHomeMemory = (raw: any): HomeMemory => ({
  id: raw.id,
  date: raw.created_at ?? raw.createdAt ?? new Date().toISOString(),
  content: raw.content ?? "",
  emotion: raw.emotion != null ? Number(raw.emotion) : 0,
  isFavorite: !!(raw.is_core || raw.isCore),
  image: raw.photo_url ? { uri: raw.photo_url } : null,
  from: raw.from_nickname,
});

// ------------------------------------------------------------------
// 2. Hook 구현
// ------------------------------------------------------------------
export const useHomeData = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [planets, setPlanets] = useState<any[]>([DEFAULT_CORE_PLANET]);
  const [memories, setMemories] = useState<HomeMemory[]>([]);

  const fetchHomeData = useCallback(async () => {
    try {
      // setIsLoading(true); // 필요 시 주석 해제

      const todayDate = getTodayKST();

      // 병렬 요청: 행성 목록 & 오늘의 기억
      const [planetResponse, memoryResponse] = await Promise.all([
        api.get("/planet/getMyPlanets"),
        api.get(`/memory/showDateMemory/${todayDate}`),
      ]);

      // --- [1] 행성 데이터 처리 ---
      const rawPlanets = Array.isArray(planetResponse.data)
        ? planetResponse.data
        : planetResponse.data?.planets ?? [];

      const formattedPlanets = rawPlanets.map((p: any) => ({
        id: p.id,
        name: p.id === CORE_PLANET_ID ? CORE_PLANET_NAME : p.name || "행성",
        typeId: p.image || 1,
        design: getPlanetDesign(p.image || 1),
        isCore: p.is_core === true || p.id === CORE_PLANET_ID,
      }));

      // 핵심 기억 행성이 API에 없으면 강제로 앞에 추가
      const hasCorePlanet = formattedPlanets.some(
        (p: any) => p.id === CORE_PLANET_ID
      );
      setPlanets(
        hasCorePlanet
          ? formattedPlanets
          : [DEFAULT_CORE_PLANET, ...formattedPlanets]
      );

      // --- [2] 기억(Memory) 데이터 처리 ---
      const rawMemories = Array.isArray(memoryResponse.data)
        ? memoryResponse.data
        : memoryResponse.data?.data ?? [];

      // 매핑 후 시간 오름차순 정렬 (아침 -> 밤)
      const sortedMemories = rawMemories
        .map(formatToHomeMemory)
        .sort(
          (a: HomeMemory, b: HomeMemory) =>
            new Date(a.date).getTime() - new Date(b.date).getTime()
        );

      setMemories(sortedMemories);
    } catch (error) {
      console.error("❌ Home Data Fetch Error:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 화면 포커스 시 데이터 갱신
  useFocusEffect(
    useCallback(() => {
      fetchHomeData();
    }, [fetchHomeData])
  );

  // --- [로컬 업데이트 헬퍼 함수들] ---

  // 전체 기억 목록 교체 (필요 시)
  const updateMemoriesLocally = (newMemories: HomeMemory[]) => {
    setMemories(newMemories);
  };

  // 특정 기억의 좋아요(Core) 상태 토글
  const toggleFavoriteLocally = (targetId: number | string) => {
    setMemories((prev) =>
      prev.map((m) =>
        m.id === targetId ? { ...m, isFavorite: !m.isFavorite } : m
      )
    );
  };

  return {
    planets,
    bubbles: memories, // UI 컴포넌트에서 bubbles라는 이름으로 쓴다면 매핑 유지
    isLoading,
    refresh: fetchHomeData,
    updateMemoriesLocally,
    toggleFavoriteLocally,
  };
};
