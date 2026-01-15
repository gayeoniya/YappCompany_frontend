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

// MemoPopup으로 데이터를 넘기기 위해 타입 import
import { MemoData } from "@/src/screens/memory/MemoPopupScreen";

import { getBubbleImage } from "@/src/constants/bubble";
import { getPlanetDesign } from "@/src/constants/planet_blur";
import { RootStackParamList } from "@/src/navigation/types";
import { useAlert } from "@/src/context/AlertContext";
import Toast from "react-native-toast-message";

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

type PlanetBubbleItem = MemoData & {
  originalFrom?: string;
};

// --- [Helper Functions] ---
const chunkArray = (arr: any[], size: number) =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );

const toMemoData = (m: any): PlanetBubbleItem => ({
  id: m.id,
  date: m.created_at ?? m.createdAt ?? new Date().toISOString(),
  content: m.content ?? "",
  emotion: m.emotion != null ? Number(m.emotion) : 0,
  isFavorite: !!(m.is_core || m.isCore),
  diaryImage: m.photo_url ? { uri: m.photo_url } : null,
  originalFrom: m.from_nickname,
});

// ✅ [1] BubbleSlot 수정: onLongPress prop 추가
const BubbleSlot = React.memo(
  ({
    bubble,
    onPress,
    onLongPress, // 추가됨
  }: {
    bubble: PlanetBubbleItem | undefined;
    onPress: (item: PlanetBubbleItem) => void;
    onLongPress: (item: PlanetBubbleItem) => void; // 타입 정의
  }) => {
    return (
      <View className="flex-1 items-center justify-center h-full">
        {bubble ? (
          <Pressable
            onPress={() => onPress(bubble)}
            // ✅ 롱프레스 연결 (딜레이 0.5초)
            onLongPress={() => onLongPress(bubble)}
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
  const { showAlert } = useAlert();

  const [currentPlanetName, setCurrentPlanetName] =
    useState<string>(planetName);
  const [currentTypeId, setCurrentTypeId] = useState<number>(typeId);
  const [bubbles, setBubbles] = useState<PlanetBubbleItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // --- [Data Fetching] ---
  const fetchDiaries = useCallback(async () => {
    try {
      setIsLoading(true);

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

      let planetData = null;
      try {
        const planetRes = await api.get(`/planet/getEachPlanet/${planetId}`);
        planetData = planetRes.data?.data ?? planetRes.data;

        if (planetData) {
          if (planetData.name) setCurrentPlanetName(planetData.name);
          if (planetData.image) setCurrentTypeId(planetData.image);
        }
      } catch (e) {
        // 에러 처리 생략 또는 알림
        return;
      }

      let coreIdSet = new Set<string>();
      try {
        const coreRes = await api.get("/memory/getCoreMemory");
        const coreList = Array.isArray(coreRes.data)
          ? coreRes.data
          : coreRes.data?.data ?? [];
        coreIdSet = new Set(coreList.map((m: any) => String(m.id)));
      } catch (e) {}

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

  // --- [행성 삭제 로직 (행성 자체 삭제)] ---
  const performDeletePlanet = async () => {
    try {
      await api.delete(`/planet/delete/${planetId}`);
      Toast.show({
        type: "customAlert",
        text1: "행성이 삭제되었어요.",
        position: "bottom",
        visibilityTime: 1800,
      });
      navigation.popToTop();
    } catch (error) {
      showAlert({
        title: "오류 발생",
        description: "삭제 중 문제가 발생했습니다.",
        hideCancel: true,
      });
    }
  };

  const handleDeletePlanet = () => {
    if (isCore) return;
    showAlert({
      title: (
        <Text>
          <Text style={{ color: "#A29AE8" }}>{currentPlanetName} 행성</Text>을
          삭제할까요?
        </Text>
      ),
      description: "행성 속 기억들은 삭제되지 않아요.",
      confirmText: "삭제",
      onConfirm: () => {
        setTimeout(() => {
          performDeletePlanet();
        }, 0);
      },
      closeOnConfirm: true,
    });
  };

  // ✅ [2] 구슬을 행성에서 제외하는 로직 추가
  const handleRemoveMemoryFromPlanet = (bubble: PlanetBubbleItem) => {
    // 핵심 기억(Core)에서는 이 로직을 쓰지 않는다고 가정 (보통 즐겨찾기 해제 로직이므로)
    if (isCore) return;

    showAlert({
      title: "행성에서 기억 제외",
      description:
        "이 기억을 행성에서 빼시겠어요?\n기억 자체는 삭제되지 않아요.",
      confirmText: "제외",
      cancelText: "취소",
      onConfirm: async () => {
        try {
          // 1. API 호출
          await api.delete(
            `/planet/removeMemoryFromPlanet/${planetId}/${bubble.id}`
          );

          // 2. 성공 시 UI 즉시 업데이트 (필터링)
          setBubbles((prev) => prev.filter((b) => b.id !== bubble.id));

          // 3. 토스트 메시지
          Toast.show({
            type: "customAlert",
            text1: "행성에서 제외되었어요.",
            position: "bottom",
          });
        } catch (e) {
          console.error(e);
          showAlert({
            title: "오류",
            description: "작업을 실패했습니다.",
            hideCancel: true,
          });
        }
      },
      closeOnConfirm: true, // 확인 누르면 모달 닫힘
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
                      // ✅ [3] 탭: 기존 팝업 로직
                      onPress={(b) => {
                        const cleanData: MemoData = {
                          id: b.id,
                          date: b.date,
                          content: b.content,
                          emotion: b.emotion,
                          diaryImage: b.diaryImage,
                          isFavorite: b.isFavorite,
                        };

                        const footerText = b.originalFrom
                          ? `FROM. ${b.originalFrom}`
                          : undefined;

                        navigation.navigate("MemoPopup", {
                          data: cleanData,
                          footerText: footerText,
                          showHeart: true,
                          showSend: true,
                          showPlanet: isCore,
                          showTrash: !isCore,
                        });
                      }}
                      // ✅ [4] 꾹 누르기: 행성 제외 로직 연결
                      onLongPress={(b) => handleRemoveMemoryFromPlanet(b)}
                    />
                  ))}
                </View>
              )}
            />
          )}
        </ImageBackground>
      </View>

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
