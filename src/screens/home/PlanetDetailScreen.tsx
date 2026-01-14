import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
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

import { EditIcon, LeftArrowIcon, TrashIcon } from "@/src/components/icons";
import api from "@/src/api/api";
import CustomHeader from "@/src/components/ui/CustomHeader";
import EditPlanetModal from "@/src/components/ui/EditPlanetModal";
import MemoPopup, { MemoData } from "@/src/components/ui/MemoPopup";

import { getBubbleImage } from "@/src/constants/bubble";
import { getPlanetDesign } from "@/src/constants/planet_blur";
import { RootStackParamList } from "@/src/navigation/types";
// ✅ [추가] 전역 알림 Hook
import { useAlert } from "@/src/context/AlertContext";

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

// --- [Helper Functions] ---
const chunkArray = (arr: any[], size: number) =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );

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
const BubbleSlot = React.memo(
  ({
    bubble,
    onPress,
  }: {
    bubble: MemoData | undefined;
    onPress: (item: MemoData) => void;
  }) => {
    return (
      <View className="flex-1 items-center justify-center h-full">
        {bubble ? (
          <Pressable
            onPress={() => onPress(bubble)}
            onLongPress={() => onPress(bubble)}
            delayLongPress={500}
            className="w-[68px] h-[68px] items-center justify-center"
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

  // --- [Hook] ---
  const { showAlert } = useAlert(); // ✅ 리모컨 가져오기

  // --- [State] ---
  const [currentPlanetName, setCurrentPlanetName] =
    useState<string>(planetName);
  const [currentTypeId, setCurrentTypeId] = useState<number>(typeId);
  const [bubbles, setBubbles] = useState<MemoData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [memoPopupOpen, setMemoPopupOpen] = useState(false);
  const [selectedMemo, setSelectedMemo] = useState<MemoData | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // ❌ 삭제: 알림 관련 로컬 State들 (isDeletePlanetModalOpen, resultModalVisible 등)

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
          setBubbles([]);
        }
        return;
      }

      // 2. 일반 행성 상세 조회 모드
      // (A) 행성 데이터 로드
      let planetData = null;
      try {
        const planetRes = await api.get(`/planet/getEachPlanet/${planetId}`);
        planetData = planetRes.data?.data ?? planetRes.data;

        if (planetData) {
          if (planetData.name) setCurrentPlanetName(planetData.name);
          if (planetData.image) setCurrentTypeId(planetData.image);
        }
      } catch (e) {
        // ✅ [변경] Alert -> showAlert
        showAlert({
          title: "오류",
          description: "행성 정보를 불러오지 못했습니다.",
          hideCancel: true,
        });
        return;
      }

      // (B) 즐겨찾기 여부 확인
      let coreIdSet = new Set<string>();
      try {
        const coreRes = await api.get("/memory/getCoreMemory");
        const coreList = Array.isArray(coreRes.data)
          ? coreRes.data
          : coreRes.data?.data ?? [];
        coreIdSet = new Set(coreList.map((m: any) => String(m.id)));
      } catch (e) {}

      // (C) 데이터 병합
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
  }, [isCore, planetId, showAlert]);

  useFocusEffect(
    useCallback(() => {
      fetchDiaries();
    }, [fetchDiaries])
  );

  // --- [행성 삭제 로직] ---
  // ✅ [변경] 전역 알림을 사용하여 삭제 확인 -> 결과 알림 흐름 제어
  const performDeletePlanet = async () => {
    try {
      await api.delete(`/planet/delete/${planetId}`);

      // 성공 알림 (내용 교체)
      showAlert({
        title: "삭제 완료",
        description: "행성이 성공적으로 삭제되었습니다.",
        hideCancel: true,
        closeOnConfirm: true, // 확인 누르면 모달 닫힘
        onConfirm: () => navigation.popToTop(), // 화면 이동
      });
    } catch (error) {
      // 실패 알림
      showAlert({
        title: "오류 발생",
        description: "삭제 중 문제가 발생했습니다.",
        hideCancel: true,
        closeOnConfirm: true,
      });
    }
  };

  const handleDeletePlanet = () => {
    if (isCore) return;

    // 삭제 질문 모달 띄우기
    showAlert({
      title: (
        <Text>
          <Text style={{ color: "#A29AE8" }}>{currentPlanetName} 행성</Text>을
          삭제할까요?
        </Text>
      ),
      description: "행성 속 기억들은 삭제되지 않아요.",
      confirmText: "삭제",
      closeOnConfirm: false, // ✅ 중요: 로딩/성공 메시지로 이어지기 위해 바로 닫지 않음
      onConfirm: performDeletePlanet,
    });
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

      {/* MemoPopup */}
      <MemoPopup
        isVisible={memoPopupOpen}
        onClose={() => setMemoPopupOpen(false)}
        data={selectedMemo}
        onUpdate={fetchDiaries}
        showTrash={!isCore}
        showPlanet={isCore}
        showHeart={true}
        showSend={true}
      />

      {/* 행성 수정 모달 (이건 개별 로직이 복잡해서 유지) */}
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

      {/* ❌ 삭제: 하단에 있던 <AlarmModal> 컴포넌트들 제거됨 */}
    </SafeAreaView>
  );
}
