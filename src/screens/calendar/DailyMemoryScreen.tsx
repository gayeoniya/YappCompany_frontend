// src/screens/calendar/DailyMemoryScreen.tsx (경로 확인 필요)

import React, {
  useLayoutEffect,
  useState,
  useCallback,
  useEffect,
} from "react";
import { View, Text } from "react-native";
import {
  useNavigation,
  useRoute,
  RouteProp,
  useFocusEffect,
} from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";

import DailyMemoryViewer, {
  MemoryData,
} from "@/src/components/ui/MemoriesViewer";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { LeftArrowIcon, LogoIcon } from "@/src/components/icons";
import { getDateMemory } from "@/src/api/calendar";

// ✅ 1. 액션 관련 훅 및 컴포넌트 import
import { useMemoryActions } from "@/src/hooks/useMemoryActions";
import MemoryActionManager from "@/src/components/common/MemoryActionManager";
import api from "@/src/api/api"; // 핵심 기억 조회용

type RootStackParamList = {
  DailyMemory: { date: string };
};

export default function DailyMemoryScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const route = useRoute<RouteProp<RootStackParamList, "DailyMemory">>();
  const targetDate =
    route.params?.date || new Date().toISOString().split("T")[0];

  const [memories, setMemories] = useState<MemoryData[]>([]);
  const [loading, setLoading] = useState(true);

  // ✅ 2. 데이터 새로고침 함수 정의 (useCallback 필수)
  const fetchMemories = useCallback(async () => {
    try {
      setLoading(true);

      // (1) 해당 날짜의 기억 로드
      const data = await getDateMemory(targetDate);
      const list = Array.isArray(data)
        ? data
        : data.memories || data.data || [];

      // (2) 핵심 기억(즐겨찾기) 목록 로드 (하트 표시용)
      let coreIdSet = new Set<string>();
      try {
        const coreRes = await api.get("/memory/getCoreMemory");
        const coreList = Array.isArray(coreRes.data)
          ? coreRes.data
          : coreRes.data?.data ?? [];
        coreIdSet = new Set(coreList.map((m: any) => String(m.id)));
      } catch (e) {
        // 실패해도 목록은 보여줌
      }

      // (3) 데이터 매핑
      const mappedMemories: MemoryData[] = list.map((item: any) => {
        const emotionId = Number(item.emotion);
        return {
          id: item.id ?? item.memory_id,
          emotion: emotionId,
          content: item.content,
          created_at: item.created_at,
          photo_url: item.photo_url || item.image_url || null,
          // ✅ 즐겨찾기 상태 반영
          isFavorite: coreIdSet.has(String(item.id ?? item.memory_id)),
        };
      });

      // 시간순 정렬
      mappedMemories.sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );

      setMemories(mappedMemories);
    } catch (error) {
      console.error("Daily fetch error:", error);
    } finally {
      setLoading(false);
    }
  }, [targetDate]);

  // ✅ 3. useMemoryActions 연결 (refreshCallback으로 fetchMemories 전달)
  const { state, actions, setters } = useMemoryActions(fetchMemories);

  // 초기 진입 시 로드
  useEffect(() => {
    fetchMemories();
  }, [fetchMemories]);

  // 헤더 숨기기
  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <CustomHeader
        left={<LeftArrowIcon />}
        onLeftPress={() => navigation.goBack()}
        title={<LogoIcon size={75} />}
      />
      <Text className="mt-6 mb-4 text-md text-gray-400 text-center">
        이 날의 기록을 기억 속에서 다시 꺼내봤어요.
      </Text>

      {/* ✅ 4. 뷰어에 핸들러 전달 */}
      <DailyMemoryViewer
        memories={memories}
        initialIndex={0}
        // 아이템의 ID를 이용해 액션 실행
        onHeartPress={(item) => actions.toggleFavorite(item.id)}
        onPlanetPress={(item) => actions.openAddToPlanet(item.id)}
        onSendPress={(item) => actions.openShare(item.id)}
        onDeletePress={(item) => actions.openDelete(item.id)}
      />

      {/* ✅ 5. 액션 매니저 (모달들) 렌더링 */}
      <MemoryActionManager state={state} actions={actions} setters={setters} />
    </SafeAreaView>
  );
}
