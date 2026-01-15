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

// ✅ [1] 로컬 타입 정의
// MemoData에는 'from'이 없지만, 이 화면에서는 닉네임을 알고 있어야
// 나중에 footerText를 만들 수 있으므로 잠시 저장할 타입을 만듭니다.
type PlanetBubbleItem = MemoData & {
  originalFrom?: string; // API에서 온 from_nickname을 여기에 저장
};

// --- [Helper Functions] ---
const chunkArray = (arr: any[], size: number) =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );

// ✅ [2] 매핑 함수 수정 (from -> originalFrom)
const toMemoData = (m: any): PlanetBubbleItem => ({
  id: m.id,
  date: m.created_at ?? m.createdAt ?? new Date().toISOString(),
  content: m.content ?? "",
  emotion: m.emotion != null ? Number(m.emotion) : 0,
  isFavorite: !!(m.is_core || m.isCore),
  diaryImage: m.photo_url ? { uri: m.photo_url } : null,
  // ❌ from: m.from_nickname (삭제됨)
  originalFrom: m.from_nickname, // ✅ 여기에 임시 저장
});

// ✅ [Sub Component] 개별 구슬 슬롯
const BubbleSlot = React.memo(
  ({
    bubble,
    onPress,
  }: {
    bubble: PlanetBubbleItem | undefined; // 타입 변경
    onPress: (item: PlanetBubbleItem) => void;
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

  const isCore = !!isCoreParam; // 핵심 기억 여부

  const { showAlert } = useAlert();

  // --- [State] ---
  const [currentPlanetName, setCurrentPlanetName] =
    useState<string>(planetName);
  const [currentTypeId, setCurrentTypeId] = useState<number>(typeId);
  // ✅ State 타입도 로컬 타입(PlanetBubbleItem)으로 변경
  const [bubbles, setBubbles] = useState<PlanetBubbleItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // --- [Data Fetching] ---
  const fetchDiaries = useCallback(async () => {
    try {
      setIsLoading(true);

      // 1. 핵심 기억(Core) 모드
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

      // 2. 일반 행성 모드
      let planetData = null;
      try {
        const planetRes = await api.get(`/planet/getEachPlanet/${planetId}`);
        planetData = planetRes.data?.data ?? planetRes.data;

        if (planetData) {
          if (planetData.name) setCurrentPlanetName(planetData.name);
          if (planetData.image) setCurrentTypeId(planetData.image);
        }
      } catch (e) {
        showAlert({
          title: "오류",
          description: "행성 정보를 불러오지 못했습니다.",
          hideCancel: true,
        });
        return;
      }

      // Core ID Set 확인 (즐겨찾기 여부 매핑)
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
  }, [isCore, planetId, showAlert]);

  useFocusEffect(
    useCallback(() => {
      fetchDiaries();
    }, [fetchDiaries])
  );

  // --- [행성 삭제 로직] ---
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
                        // ✅ [3] MemoPopup으로 넘길 데이터 가공
                        // MemoPopup의 data 타입(MemoData)에 맞게 cleanData 생성
                        const cleanData: MemoData = {
                          id: b.id,
                          date: b.date,
                          content: b.content,
                          emotion: b.emotion,
                          diaryImage: b.diaryImage,
                          isFavorite: b.isFavorite,
                        };

                        // ✅ [4] footerText 생성 로직
                        // originalFrom이 있으면 "FROM. 닉네임" 텍스트 생성
                        const footerText = b.originalFrom
                          ? `FROM. ${b.originalFrom}`
                          : undefined;

                        navigation.navigate("MemoPopup", {
                          data: cleanData,
                          footerText: footerText, // 여기로 텍스트 전달

                          showHeart: true,
                          showSend: true,
                          showPlanet: isCore,
                          showTrash: !isCore,
                        });
                      }}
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
