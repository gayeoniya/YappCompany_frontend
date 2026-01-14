import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  ImageBackground,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { EditIcon, LeftArrowIcon, TrashIcon } from "@/src/components/icons";
import api from "@/src/api/api";
import AlarmModal from "@/src/components/ui/AlarmModal";
import CustomHeader from "@/src/components/ui/CustomHeader";
import EditPlanetModal from "@/src/components/ui/EditPlanetModal";
// ✅ 변경: DiaryPopup -> MemoPopup
import MemoPopup, { MemoData } from "@/src/components/ui/MemoPopup";

import { getBubbleImage } from "@/src/constants/bubble";
import { getPlanetDesign } from "@/src/constants/planet_blur";
import { RootStackParamList } from "@/src/navigation/types";
// ❌ 삭제: useMemoryActions (화면에서 기억 액션 제어 안 함)

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

// --- [Helper Functions] ---
const chunkArray = (arr: any[], size: number) =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );

// MemoData 타입과 호환되도록 변환
const toMemoData = (m: any): MemoData => ({
  id: m.id,
  date: m.created_at ?? m.createdAt ?? new Date().toISOString(),
  content: m.content ?? "",
  emotion: m.emotion != null ? Number(m.emotion) : 0,
  isFavorite: !!(m.is_core || m.isCore),
  diaryImage: m.photo_url ? { uri: m.photo_url } : null,
  from: m.from_nickname,
});

// ✅ [Sub Component] 개별 구슬 슬롯
// ✅ [Sub Component] 개별 구슬 슬롯 (수정됨)
const BubbleSlot = React.memo(
  ({
    bubble,
    onPress,
  }: {
    bubble: MemoData | undefined;
    onPress: (item: MemoData) => void;
  }) => {
    return (
      // 1. aspect-square 제거: 부모 높이(81px)에 종속되지 않고 너비만 1/5로 나눔
      <View className="flex-1 items-center justify-center h-full">
        {bubble ? (
          <Pressable
            onPress={() => onPress(bubble)}
            onLongPress={() => onPress(bubble)}
            delayLongPress={500}
            // 2. 구슬 크기를 고정값(w-14 h-14 등)으로 명시하여 안전하게 렌더링
            // 부모 Row 높이가 81px이므로, 약 56~60px 정도가 적당합니다.
            // w-14 (56px) 또는 w-16 (64px) 추천
            className="w-16 h-16 items-center justify-center"
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.92 : 1 }],
              },
            ]}
          >
            <Image
              source={getBubbleImage(bubble.emotion)}
              className="w-full h-full"
              resizeMode="contain"
            />
          </Pressable>
        ) : (
          // 빈 슬롯도 동일한 크기로 자리 잡기
          <View className="w-16 h-16" />
        )}
      </View>
    );
  }
);

export default function PlanetDetailScreen({ route, navigation }: Props) {
  const {
    planetId,
    typeId = 1,
    planetName = "core",
    isCore: isCoreParam,
  } = route.params;

  const isCore = !!isCoreParam;

  // --- [State] ---
  const [currentPlanetName, setCurrentPlanetName] =
    useState<string>(planetName);
  const [currentTypeId, setCurrentTypeId] = useState<number>(typeId);
  const [bubbles, setBubbles] = useState<MemoData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [memoPopupOpen, setMemoPopupOpen] = useState(false);
  const [selectedMemo, setSelectedMemo] = useState<MemoData | null>(null);
  const [isDeletePlanetModalOpen, setIsDeletePlanetModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // --- [Data Fetching] ---
  const fetchDiaries = useCallback(async () => {
    try {
      setIsLoading(true);

      // 1. 핵심 기억(Core) 조회 모드
      if (isCore) {
        try {
          const res = await api.get("/memory/getCoreMemory");
          const list = Array.isArray(res.data)
            ? res.data
            : res.data?.data ?? [];
          setBubbles(list.map(toMemoData));
        } catch (e) {
          // 핵심 기억이 아직 하나도 없으면 404가 뜰 수 있음 -> 빈 배열 처리
          setBubbles([]);
        }
        return;
      }

      // 2. 일반 행성 상세 조회 모드
      // (A) 행성 데이터 로드 (필수)
      let planetData = null;
      try {
        const planetRes = await api.get(`/planet/getEachPlanet/${planetId}`);
        planetData = planetRes.data?.data ?? planetRes.data;

        if (planetData) {
          if (planetData.name) setCurrentPlanetName(planetData.name);
          if (planetData.image) setCurrentTypeId(planetData.image);
        }
      } catch (e) {
        // 행성 정보 자체를 못 가져오면 화면을 그릴 수 없으므로 알림 표시
        Alert.alert("오류", "행성 정보를 불러오지 못했습니다.");
        return;
      }

      // (B) 즐겨찾기(핵심 기억) 여부 확인용 데이터 로드 (선택)
      // 실패하더라도 목록은 보여줘야 하므로 별도 try-catch 처리
      let coreIdSet = new Set<string>();
      try {
        const coreRes = await api.get("/memory/getCoreMemory");
        const coreList = Array.isArray(coreRes.data)
          ? coreRes.data
          : coreRes.data?.data ?? [];
        coreIdSet = new Set(coreList.map((m: any) => String(m.id)));
      } catch (e) {
        // 핵심 기억 로드 실패 시, 하트 표시는 안 되지만 목록은 정상 출력
      }

      // (C) 데이터 병합 및 상태 업데이트
      const rawMemories = planetData?.memories ?? [];
      const mappedBubbles = (Array.isArray(rawMemories) ? rawMemories : []).map(
        (m: any) => {
          const d = toMemoData(m);
          return { ...d, isFavorite: coreIdSet.has(String(d.id)) };
        }
      );

      setBubbles(mappedBubbles);
    } catch (error) {
      console.error("fetchDiaries Error:", error);
    } finally {
      setIsLoading(false);
    }
  }, [isCore, planetId]);
  useFocusEffect(
    useCallback(() => {
      fetchDiaries();
    }, [fetchDiaries])
  );

  // --- [행성 삭제 로직] (기억 삭제는 Popup이 함) ---
  const handleDeletePlanet = async () => {
    if (isCore) return;
    setIsDeletePlanetModalOpen(true);
  };

  const performDeletePlanet = async () => {
    try {
      await api.delete(`/planet/delete/${planetId}`);
      setIsDeletePlanetModalOpen(false);
      Alert.alert("삭제 완료", "행성이 성공적으로 삭제되었습니다.", [
        { text: "확인", onPress: () => navigation.popToTop() },
      ]);
    } catch (error) {
      Alert.alert("오류", "삭제 중 문제가 발생했습니다.");
    }
  };

  const displayRows = useMemo(() => {
    const rows = chunkArray(bubbles, 5);
    while (rows.length < 4) rows.push([]);
    return rows;
  }, [bubbles]);

  const currentDesign = getPlanetDesign(currentTypeId);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* Header */}
      <CustomHeader
        left={<LeftArrowIcon size={24} />}
        onLeftPress={() => navigation.goBack()}
        title={
          <View className="flex-row ">
            <Text className="text-2xl text-[#A29AE8] font-bold">
              {currentPlanetName}
            </Text>
            <Text className="text-2xl text-[#4A5086] font-bold"> 행성</Text>
          </View>
        }
        right={
          <View className="flex-row items-center gap-x-4">
            {!isCore && (
              <>
                <TouchableOpacity onPress={() => setIsEditModalOpen(true)}>
                  <EditIcon size={22} color="#4A5086" />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleDeletePlanet}>
                  <TrashIcon size={24} color="#4A5086" />
                </TouchableOpacity>
              </>
            )}
          </View>
        }
      />

      {/* Planet Image Area */}
      <View className="h-[28%] w-full items-center justify-center py-4">
        <Image
          source={currentDesign.source}
          className="w-full h-full"
          resizeMode="contain"
          style={{ transform: [{ scale: currentDesign.sizeScale || 1 }] }}
        />
      </View>

      {/* Bubble List Area */}
      <View className="flex-1 bg-[#E6E8F0]">
        <ImageBackground
          source={require("@/src/assets/img/starball.png")}
          resizeMode="contain"
          style={{ flex: 1 }}
        >
          {isLoading ? (
            <ActivityIndicator
              size="large"
              color="#A29AE8"
              className="mt-[50px]"
            />
          ) : (
            <FlatList
              data={displayRows}
              keyExtractor={(_, index) => `row-${index}`}
              contentContainerStyle={{
                paddingHorizontal: 24,
                paddingVertical: 35,
              }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item: rowItems }) => (
                <View className="bg-white/45 rounded-[40px] flex-row justify-between items-center px-3 mb-5 h-[81px] border border-white/20">
                  {[0, 1, 2, 3, 4].map((index) => (
                    <BubbleSlot
                      key={index}
                      bubble={rowItems[index]}
                      onPress={(b) => {
                        setSelectedMemo(b);
                        setMemoPopupOpen(true);
                      }}
                    />
                  ))}
                </View>
              )}
            />
          )}
        </ImageBackground>
      </View>

      {/* ✅ MemoPopup: 스스로 기능 수행 */}
      <MemoPopup
        isVisible={memoPopupOpen}
        onClose={() => setMemoPopupOpen(false)}
        data={selectedMemo}
        onUpdate={fetchDiaries} // 삭제/수정 시 목록 새로고침
        showTrash={!isCore}
        showPlanet={isCore}
        showHeart={true}
        showSend={true}
      />

      {/* 행성 삭제 모달 */}
      <AlarmModal
        isVisible={isDeletePlanetModalOpen}
        onClose={() => setIsDeletePlanetModalOpen(false)}
        onConfirm={performDeletePlanet}
        title={
          <Text>
            <Text style={{ color: "#A29AE8" }}>{currentPlanetName} 행성</Text>을
            삭제할까요?
          </Text>
        }
        description="행성 속 기억들은 삭제되지 않아요."
        confirmText="삭제"
      />

      {/* 행성 수정 모달 */}
      <EditPlanetModal
        visible={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        planetId={planetId}
        initialName={currentPlanetName}
        initialImageId={currentTypeId}
        onSuccess={(newName, newImageId) => {
          setCurrentPlanetName(newName);
          setCurrentTypeId(newImageId);
        }}
      />
    </SafeAreaView>
  );
}
