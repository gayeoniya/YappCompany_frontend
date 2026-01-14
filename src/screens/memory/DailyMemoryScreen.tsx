import React, {
  useLayoutEffect,
  useState,
  useCallback,
  useEffect,
} from "react";
import { View, Text } from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";

// 컴포넌트 & 상수
import DailyMemoryViewer, {
  MemoryData,
} from "@/src/components/ui/MemoriesViewer";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { LeftArrowIcon, LogoIcon } from "@/src/components/icons";
import { getDateMemory } from "@/src/api/calendar";
import api from "@/src/api/api";
import { RootStackParamList } from "@/src/navigation/types";

// 액션 관리 훅 & 매니저
import { useMemoryActions } from "@/src/hooks/useMemoryActions";
import MemoryActionManager from "@/src/components/common/MemoryActionManager";

export default function DailyMemoryScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, "DailyMemory">>();

  // 파라미터 수신 (날짜, 타겟 메모리 ID)
  const targetDate =
    route.params?.date || new Date().toISOString().split("T")[0];
  const targetMemoryId = route.params?.memoryId;

  // 상태
  const [memories, setMemories] = useState<MemoryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [initialIndex, setInitialIndex] = useState(0);

  // 헤더 숨김 처리
  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  // --- [데이터 로드 함수] ---
  // 액션 훅(useMemoryActions)의 새로고침 콜백으로 사용하기 위해 useCallback 적용
  const fetchMemories = useCallback(async () => {
    try {
      setLoading(true);
      console.log(`[상세 조회] ${targetDate} 데이터 요청`);

      // 1. 일기 데이터 조회
      const data = await getDateMemory(targetDate);
      const list = Array.isArray(data)
        ? data
        : data.memories || data.data || [];

      // 2. 핵심 기억(즐겨찾기) 목록 조회 (하트 표시용)
      let coreIdSet = new Set<string>();
      try {
        const coreRes = await api.get("/memory/getCoreMemory");
        const coreList = Array.isArray(coreRes.data)
          ? coreRes.data
          : coreRes.data?.data ?? [];
        coreIdSet = new Set(coreList.map((m: any) => String(m.id)));
      } catch (e) {
        // 실패해도 메인 기능엔 지장 없음
      }

      // 3. 데이터 매핑
      const mappedMemories: MemoryData[] = list.map((item: any) => {
        const emotionId = Number(item.emotion);
        const memId = item.id ?? item.memory_id;

        return {
          id: memId,
          emotion: emotionId,
          content: item.content,
          created_at: item.created_at,
          photo_url: item.photo_url || item.image_url || null,
          isFavorite: coreIdSet.has(String(item.id ?? item.memory_id)),
        };
      });

      // 4. 시간순 정렬 (오전 -> 오후)
      mappedMemories.sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );

      // ✅ 5. 타겟 메모리 ID가 있다면 인덱스 찾기
      if (targetMemoryId) {
        const foundIndex = mappedMemories.findIndex(
          (m) => String(m.id) === String(targetMemoryId)
        );
        if (foundIndex !== -1) {
          setInitialIndex(foundIndex);
        }
      } else {
        setInitialIndex(0);
      }

      setMemories(mappedMemories);
    } catch (error) {
      console.error("Daily fetch error:", error);
    } finally {
      setLoading(false);
    }
  }, [targetDate, targetMemoryId]);

  // --- [액션 훅 연결] ---
  const { state, actions, setters } = useMemoryActions(fetchMemories);

  // 초기 진입 시 로드
  useEffect(() => {
    fetchMemories();
  }, [fetchMemories]);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* 헤더 */}
      <CustomHeader
        left={<LeftArrowIcon />}
        onLeftPress={() => navigation.goBack()}
        title={<LogoIcon size={75} />}
      />

      <Text className="mt-6 mb-4 text-md text-gray-400 text-center">
        이 날의 기록을 기억 속에서 다시 꺼내봤어요.
      </Text>

      {/* 뷰어 컴포넌트 */}
      <DailyMemoryViewer
        memories={memories}
        initialIndex={initialIndex} // 계산된 인덱스 전달
        // 핸들러 연결: 각 기능이 실행될 때 현재 보고 있는 아이템(item)을 넘겨줌
        onHeartPress={(item) => actions.toggleFavorite(item.id)}
        onPlanetPress={(item) => actions.openAddToPlanet(item.id)}
        onSendPress={(item) => actions.openShare(item.id)}
        onDeletePress={(item) => actions.openDelete(item.id)}
      />

      {/* 액션 매니저 (모달 등 처리) */}
      <MemoryActionManager state={state} actions={actions} setters={setters} />
    </SafeAreaView>
  );
}
