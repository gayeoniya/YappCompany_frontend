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
import DiaryPopup, { DiaryData } from "@/src/components/ui/DiaryPopup";
import CustomHeader from "@/src/components/ui/CustomHeader";
import MemoryActionManager from "@/src/components/common/MemoryActionManager";
import EditPlanetModal from "@/src/components/ui/EditPlanetModal";

import { getBubbleImage } from "@/src/constants/bubble";
import { getPlanetDesign } from "@/src/constants/planet_blur";
import { RootStackParamList } from "@/src/navigation/types";
import { useMemoryActions } from "@/src/hooks/useMemoryActions";

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

// --- [Helper Functions] ---
const chunkArray = (arr: any[], size: number) =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );

const toDiaryData = (m: any): DiaryData => ({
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
    isCore,
    onPress,
    onLongPress,
  }: {
    bubble: DiaryData | undefined;
    isCore: boolean;
    onPress: (item: DiaryData) => void;
    // 🛠️ Fix: id 타입을 number | string으로 수정하여 에러 해결
    onLongPress: (id: number | string) => void;
  }) => {
    return (
      <View className="flex-1 aspect-square items-center justify-center">
        {bubble ? (
          <Pressable
            onPress={() => onPress(bubble)}
            onLongPress={!isCore ? () => onLongPress(bubble.id) : undefined}
            delayLongPress={500}
            // Pressable 상태 기반 스타일링
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.92 : 1 }],
              },
              {
                width: "100%",
                height: "100%",
                alignItems: "center",
                justifyContent: "center",
              },
            ]}
          >
            {/* 부모 대비 % 크기 지정 (반응형) */}
            <Image
              source={getBubbleImage(bubble.emotion)}
              className="w-[85%] h-[85%]"
              resizeMode="contain"
            />
          </Pressable>
        ) : (
          // 빈 슬롯
          <View className="w-[70%] h-[70%]" />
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
  const [bubbles, setBubbles] = useState<DiaryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);
  const [isDeletePlanetModalOpen, setIsDeletePlanetModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // --- [Actions] ---
  const fetchDiaries = useCallback(async () => {
    try {
      setIsLoading(true);
      if (isCore) {
        const res = await api.get("/memory/getCoreMemory");
        const list = Array.isArray(res.data) ? res.data : res.data?.data ?? [];
        setBubbles(list.map(toDiaryData));
        return;
      }

      const [planetRes, coreRes] = await Promise.all([
        api.get(`/planet/getEachPlanet/${planetId}`),
        api.get("/memory/getCoreMemory"),
      ]);

      if (planetRes.data) {
        if (planetRes.data.name) setCurrentPlanetName(planetRes.data.name);
        if (planetRes.data.image) setCurrentTypeId(planetRes.data.image);
      }

      const coreList = Array.isArray(coreRes.data)
        ? coreRes.data
        : coreRes.data?.data ?? [];
      const coreIdSet = new Set(coreList.map((m: any) => String(m.id)));
      const memories = planetRes.data?.memories ?? [];

      const mapped = (Array.isArray(memories) ? memories : []).map((m: any) => {
        const d = toDiaryData(m);
        return { ...d, isFavorite: coreIdSet.has(String(d.id)) };
      });

      setBubbles(mapped);
    } finally {
      setIsLoading(false);
    }
  }, [isCore, planetId]);

  const memoryActions = useMemoryActions(fetchDiaries);

  useFocusEffect(
    useCallback(() => {
      fetchDiaries();
    }, [fetchDiaries])
  );

  const handleDeletePlanet = async () => {
    if (isCore) return;
    setIsDeletePlanetModalOpen(true);
  };

  const performDelete = async () => {
    try {
      await api.delete(`/planet/delete/${planetId}`);
      setIsDeletePlanetModalOpen(false);
      Alert.alert("삭제 완료", "행성이 성공적으로 삭제되었습니다.", [
        { text: "확인", onPress: () => navigation.popToTop() },
      ]);
    } catch (error) {
      Alert.alert("오류", "삭제 중 문제가 발생했습니다.");
      console.error(error);
    }
  };

  // 데이터 가공 최적화 (useMemo)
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

      {/* Planet Image Area: Flexbox & Scale Transform */}
      <View className="h-[30%] w-full items-center justify-center py-4">
        <Image
          source={currentDesign.source}
          className="w-full h-full"
          resizeMode="contain"
          style={{
            transform: [{ scale: currentDesign.sizeScale || 1 }],
          }}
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
                      isCore={isCore}
                      onPress={(b) => {
                        setSelectedDiary(b);
                        setDiaryModalOpen(true);
                      }}
                      onLongPress={memoryActions.actions.openDelete}
                    />
                  ))}
                </View>
              )}
            />
          )}
        </ImageBackground>
      </View>

      {/* --- Modals & Popups --- */}
      <DiaryPopup
        isVisible={diaryModalOpen}
        onClose={() => setDiaryModalOpen(false)}
        data={selectedDiary}
        onDelete={(id) => {
          setDiaryModalOpen(false);
          memoryActions.actions.openDelete(id);
        }}
        onFavorite={async (id) => {
          await memoryActions.actions.toggleFavorite(id);
          setBubbles((prev) =>
            prev.map((b) =>
              b.id === id ? { ...b, isFavorite: !b.isFavorite } : b
            )
          );
          setSelectedDiary((prev) =>
            prev ? { ...prev, isFavorite: !prev.isFavorite } : null
          );
          if (isCore) setBubbles((prev) => prev.filter((b) => b.id !== id));
        }}
        onSend={(id) => {
          setDiaryModalOpen(false);
          memoryActions.actions.openShare(id);
        }}
        hideDelete={isCore}
      />

      <MemoryActionManager
        state={memoryActions.state}
        actions={memoryActions.actions}
        setters={memoryActions.setters}
      />

      <AlarmModal
        isVisible={isDeletePlanetModalOpen}
        onClose={() => setIsDeletePlanetModalOpen(false)}
        onConfirm={performDelete}
        title={
          <Text>
            <Text style={{ color: "#A29AE8" }}>{currentPlanetName} 행성</Text>을
            삭제할까요?
          </Text>
        }
        description="행성 속 기억들은 삭제되지 않아요."
        confirmText="삭제"
      />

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
