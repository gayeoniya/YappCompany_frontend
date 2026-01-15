import React, {
  useLayoutEffect,
  useState,
  useCallback,
  useEffect,
} from "react";
import { View, Text, ActivityIndicator } from "react-native";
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

  // 파라미터 수신
  const targetDate =
    route.params?.date || new Date().toISOString().split("T")[0];
  const targetMemoryId = route.params?.memoryId;

  // --- [상태 관리] ---
  const [memories, setMemories] = useState<MemoryData[]>([]);
  const [loading, setLoading] = useState(true);

  // Viewer에게 "이 위치로 이동해!"라고 명령하는 값
  const [initialIndex, setInitialIndex] = useState(0);

  // Viewer가 "나 지금 여기 보고 있어"라고 알려주는 값 (실시간 추적)
  const [activeIndex, setActiveIndex] = useState(0);

  // 헤더 숨김 처리
  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  // ✅ [추가] 낙관적 업데이트를 위한 하트 토글 핸들러
  // 서버 응답을 기다리지 않고 UI를 즉시 변경합니다.
  const handleToggleHeart = useCallback((targetId: number | string) => {
    const idStr = String(targetId);

    // 1. UI 즉시 반영 (isFavorite 뒤집기)
    setMemories((prev) =>
      prev.map((item) =>
        String(item.id) === idStr
          ? { ...item, isFavorite: !item.isFavorite }
          : item
      )
    );

    // 2. 서버 요청 (결과 무관하게 전송)
    // actions.toggleFavorite 내부에서 refreshCallback을 제거했으므로 화면이 깜빡이지 않습니다.
    actions.toggleFavorite(targetId);
  }, []); // actions는 useMemoryActions에서 오므로 deps에서 제외해도 무방하거나 포함

  // --- [데이터 로드 함수] ---
  const fetchMemories = useCallback(
    async (indexOverride?: number) => {
      try {
        setLoading(true);
        console.log(`[상세 조회] ${targetDate} 데이터 요청`);

        // 1. 데이터 조회
        const data = await getDateMemory(targetDate);

        // 데이터가 없거나 실패 시 빈 배열 처리
        if (!data) {
          setMemories([]);
          return;
        }

        const list = Array.isArray(data)
          ? data
          : data.memories || data.data || [];

        // 2. 핵심 기억(즐겨찾기) 조회
        let coreIdSet = new Set<string>();
        try {
          const coreRes = await api.get("/memory/getCoreMemory");
          const coreList = Array.isArray(coreRes.data)
            ? coreRes.data
            : coreRes.data?.data ?? [];
          coreIdSet = new Set(coreList.map((m: any) => String(m.id)));
        } catch (e) {
          // pass
        }

        // 3. 매핑
        const mappedMemories: MemoryData[] = list.map((item: any) => {
          const emotionId = Number(item.emotion);
          const memId = item.id ?? item.memory_id;
          return {
            id: memId,
            emotion: emotionId,
            content: item.content,
            created_at: item.created_at,
            photo_url: item.photo_url || item.image_url || null,
            isFavorite: coreIdSet.has(String(memId)),
          };
        });

        // 4. 정렬 (오전 -> 오후)
        mappedMemories.sort(
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );

        // ✅ 5. 인덱스 결정 로직
        let targetIndex = 0;

        if (typeof indexOverride === "number") {
          // [Case A] 삭제 후 재계산된 위치로 이동
          targetIndex = Math.min(
            indexOverride,
            Math.max(0, mappedMemories.length - 1)
          );
        } else if (targetMemoryId) {
          // [Case B] 처음 진입 시 (타겟 ID가 있는 경우)
          const foundIndex = mappedMemories.findIndex(
            (m) => String(m.id) === String(targetMemoryId)
          );
          targetIndex = foundIndex !== -1 ? foundIndex : 0;
        }

        // 상태 업데이트
        setMemories(mappedMemories);
        setInitialIndex(targetIndex);
      } catch (error) {
        console.error("Daily fetch error:", error);
      } finally {
        setLoading(false);
      }
    },
    [targetDate, targetMemoryId]
  );

  // --- [UX: 삭제 후 지연 리프레시 로직] ---
  const onRefreshAfterDelete = useCallback(async () => {
    // 1. 0.8초 대기 (모달 닫힘 & 토스트 확인 시간 확보)
    await new Promise((resolve) => setTimeout(resolve, 800));

    // 2. 다음에 보여줄 인덱스 계산
    const isLastItem = activeIndex >= memories.length - 1;
    const nextIndex = isLastItem ? Math.max(0, activeIndex - 1) : activeIndex;

    // 3. 계산된 인덱스를 가지고 데이터 갱신
    await fetchMemories(nextIndex);
  }, [activeIndex, memories.length, fetchMemories]);

  // --- [액션 훅 연결] ---
  const { state, actions, setters } = useMemoryActions(onRefreshAfterDelete);

  // 초기 진입 시 로드
  useEffect(() => {
    fetchMemories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

      {/* ✅ 화면 상태 분기 처리 */}
      {loading ? (
        // 1. 로딩 중
        <View className="flex-1 justify-center items-center pb-20">
          <ActivityIndicator size="large" color="#A29AE8" />
        </View>
      ) : memories.length > 0 ? (
        // 2. 데이터 있음: 뷰어 컴포넌트
        <DailyMemoryViewer
          memories={memories}
          initialIndex={initialIndex}
          onIndexChange={setActiveIndex}
          // ✅ [수정] 낙관적 업데이트 핸들러 연결
          onHeartPress={(item) => handleToggleHeart(item.id)}
          onPlanetPress={(item) => actions.openAddToPlanet(item.id)}
          onSendPress={(item) => actions.openShare(item.id)}
          // ✅ 핵심 기억 삭제 방지를 위해 isFavorite 전달
          onDeletePress={(item) => actions.openDelete(item.id, item.isFavorite)}
        />
      ) : (
        // 3. 데이터 없음: 안내 문구
        <View className="flex-1 justify-center items-center pb-20">
          <Text className="text-gray-300 text-lg font-bold">
            이 날의 기억 구슬이 없어요.
          </Text>
        </View>
      )}

      {/* 액션 매니저 */}
      <MemoryActionManager state={state} actions={actions} setters={setters} />
    </SafeAreaView>
  );
}
