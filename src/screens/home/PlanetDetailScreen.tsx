import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
  Dimensions,
  ImageBackground,
  ActivityIndicator,
  Alert,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { RootStackParamList } from "../../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";

import AlarmModal from "@/src/components/ui/AlarmModal";
import DiaryPopup, { DiaryData } from "@/src/components/ui/DiaryPopup";
import { getPlanetDesign } from "@/src/constants/planet";
import { getBubbleImage } from "@/src/constants/bubble";

import api from "@/src/api/api";

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PLANET_IMG_HEIGHT = 180;

const chunkArray = (arr: any[], size: number) => {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );
};

export default function PlanetDetailScreen({ route, navigation }: Props) {
  const {
    planetId,
    typeId = 1,
    planetName = "core",
    isCore: isCoreParam,
  } = route.params;

  const isCore = !!isCoreParam;

  const [currentPlanetName, setCurrentPlanetName] = useState<string>(planetName);
  const [currentTypeId, setCurrentTypeId] = useState<number>(typeId);

  const planetDesign = getPlanetDesign(currentTypeId);

  const [bubbles, setBubbles] = useState<DiaryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 모달 제어 상태
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isBubbleDeleteVisible, setIsBubbleDeleteVisible] = useState(false);
  const [bubbleToDelete, setBubbleToDelete] = useState<DiaryData | null>(null);

  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  const toDiaryData = (m: any): DiaryData => {
    return {
      id: m.id,
      date: m.created_at ?? m.createdAt ?? new Date().toISOString(),
      content: m.content ?? "",
      // emotion을 number 타입으로 변환 (0~27)
      emotion: m.emotion != null ? Number(m.emotion) : 0,
      isFavorite: !!(m.is_core || m.isCore),
      diaryImage: m.photo_url ? { uri: m.photo_url } : null,
      from: m.from_nickname
    };
  };

  const fetchDiaries = useCallback(async () => {
    try {
      setIsLoading(true);

      if (isCore) {
        const res = await api.get("/memory/getCoreMemory");
        const list = Array.isArray(res.data) ? res.data : (res.data?.data ?? []);
        setBubbles(list.map(toDiaryData));
        return;
      }

      const res = await api.get(`/planet/getEachPlanet/${planetId}`);

      if (res.data?.name) setCurrentPlanetName(res.data.name);
      if (res.data?.image != null) setCurrentTypeId(res.data.image);

      const memories = res.data?.memories ?? [];
      setBubbles((Array.isArray(memories) ? memories : []).map(toDiaryData));
    } finally {
      setIsLoading(false);
    }
  }, [isCore, planetId]);

  useFocusEffect(
    useCallback(() => {
      fetchDiaries();
    }, [fetchDiaries])
  );

  const handleLongPressBubble = (bubble: DiaryData) => {
    setBubbleToDelete(bubble);
    setIsBubbleDeleteVisible(true);
  };

  const confirmDeleteBubbleFromPlanet = async () => {
    if (!bubbleToDelete) return;
    try {
      if (isCore) {
        await api.patch(`/memory/setCoreMemory/${bubbleToDelete.id}`);
      } else {
        await api.delete(`/planet/removeMemoryFromPlanet/${planetId}/${bubbleToDelete.id}`);
      }
      setBubbles((prev) => prev.filter((b) => b.id !== bubbleToDelete.id));
      setIsBubbleDeleteVisible(false);
      setBubbleToDelete(null);
    } catch (error) {
      console.error("구슬 삭제 실패:", error);
      Alert.alert("오류", "구슬 삭제에 실패했습니다.");
    }
  };

  const handleDeleteDiary = async (diaryId: number | string) => {
    try {
      if (isCore) {
        await api.patch(`/memory/setCoreMemory/${diaryId}`);
      } else {
        await api.delete(`/planet/removeMemoryFromPlanet/${planetId}/${diaryId}`);
      }
      setBubbles((prev) => prev.filter((b) => b.id !== diaryId));
      setDiaryModalOpen(false);
      setSelectedDiary(null);
    } catch (error) {
      console.error(error);
      Alert.alert("오류", "행성에서 구슬 제거에 실패했습니다.");
    }
  };


const handleToggleFavorite = async (diaryId: number | string) => {
  try {
    await api.patch(`/memory/setCoreMemory/${diaryId}`);
    
    if (isCore) {
      setBubbles((prev) => prev.filter((b) => b.id !== diaryId));
      setDiaryModalOpen(false);
      setSelectedDiary(null);
    } else {
      setBubbles((prev) =>
        prev.map((b) => (b.id === diaryId ? { ...b, isFavorite: !b.isFavorite } : b))
      );

      setSelectedDiary((prev) => (prev ? { ...prev, isFavorite: !prev.isFavorite } : null));
    }
  } catch (e) {
    console.error(e);
    Alert.alert("오류", "즐겨찾기 설정에 실패했습니다.");
  }
};

  const handleSendDiary = (diaryId: number | string) => {
    console.log(`${diaryId}번 일기 전송 로직`);
  };

  const handleDeletePlanet = async () => {
    if (isCore) return;
    try {
      await api.delete(`/planet/delete/${planetId}`);
      setIsDeleteModalVisible(false);
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert("오류", "행성 삭제에 실패했습니다.");
    }
  };

  const handleBubblePress = (bubble: DiaryData) => {
    setSelectedDiary(bubble);
    setDiaryModalOpen(true);
  };

  const actualRows = chunkArray(bubbles, 5);
  const displayRows = [...actualRows];
  while (displayRows.length < 4) {
    displayRows.push([]);
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* 헤더 영역 */}
      <View className="w-full flex-row justify-between items-center px-6 py-2">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-1">
          <Image
            source={require("@/src/assets/img/go_back.png")}
            style={{ width: 32, height: 32 }}
            resizeMode="contain"
          />
        </TouchableOpacity>

        <View className="absolute left-0 right-0 items-center -z-10">
          <Text allowFontScaling={false} className="text-[18px] font-bold">
            <Text className="text-[#A29AE8]">{currentPlanetName}</Text>
            <Text className="text-[#4A5086]"> 행성</Text>
          </Text>
        </View>

        <View className="flex-row items-center gap-x-4">
          {!isCore && (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("PlanetAddModal", {
                  isEdit: true,
                  planetId,
                  currentName: currentPlanetName,
                  currentImageId: currentTypeId,
                  disableNameEdit: isCore,
                })
              }
            >
              <Image
                source={require("@/src/assets/img/edit.png")}
                style={{ width: 22, height: 22 }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          )}

          {!isCore && (
            <TouchableOpacity onPress={() => setIsDeleteModalVisible(true)}>
              <Image
                source={require("@/src/assets/img/trash.png")}
                style={{ width: 22, height: 22 }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 행성 이미지 영역 */}
<View style={{ 
  height: PLANET_IMG_HEIGHT + 40, // 여유 공간 확보
  alignItems: "center", 
  justifyContent: "center",
  paddingVertical: 10
}}>
  <Image
    source={planetDesign.source}
    style={{
      // 1. 고정 높이를 사용하되, 개별 sizeScale이 있다면 곱해줍니다.
      height: PLANET_IMG_HEIGHT * (planetDesign.sizeScale || 1),
      // 2. 가로 너비도 높이와 동일하게 맞추거나, 비율 유지형 고정값을 줍니다.
      width: PLANET_IMG_HEIGHT * (planetDesign.sizeScale || 1),
    }}
    // 3. 비율을 유지하며 영역 안에 가둡니다.
    resizeMode="contain"
  />
</View>

      {/* 하단 구슬 박스 영역 */}
      <View className="flex-1 bg-[#E6E8F0]">
        <ImageBackground
          source={require("@/src/assets/img/starball.png")}
          resizeMode="contain"
          style={{ flex: 1 }}
        >
          {isLoading ? (
            <ActivityIndicator size="large" color="#A29AE8" style={{ marginTop: 50 }} />
          ) : (
            <FlatList
              data={displayRows}
              keyExtractor={(_, index) => `row-${index}`}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              renderItem={({ item: rowItems }) => (
                <View style={styles.whiteRowBox}>
                  {[0, 1, 2, 3, 4].map((index) => {
                    const bubble = rowItems[index];
                    return (
                      <View key={`slot-${index}`} style={styles.bubbleSlot}>
                        {bubble ? (
                          <TouchableOpacity
                            onPress={() => handleBubblePress(bubble)}
                            onLongPress={!isCore ? () => handleLongPressBubble(bubble) : undefined}
                            delayLongPress={600}
                            activeOpacity={0.7}
                          >
                            <Image
                              source={getBubbleImage(bubble.emotion)}
                              style={styles.bubbleImage}
                              resizeMode="contain"
                            />
                          </TouchableOpacity>
                        ) : (
                          <View style={styles.emptySlot} />
                        )}
                      </View>
                    );
                  })}
                </View>
              )}
            />
          )}
        </ImageBackground>
      </View>

      {/* 일기 팝업 */}
      <DiaryPopup
        isVisible={diaryModalOpen}
        onClose={() => {
          setDiaryModalOpen(false);
          setSelectedDiary(null);
        }}
        data={selectedDiary}
        isReceived={false}
        onDelete={handleDeleteDiary}
        onFavorite={handleToggleFavorite}
        onSend={handleSendDiary}
        hideDelete={isCore}
      />

      {/* 삭제 확인 모달들 */}
      {!isCore && (
        <AlarmModal
          isVisible={isBubbleDeleteVisible}
          onClose={() => setIsBubbleDeleteVisible(false)}
          onConfirm={confirmDeleteBubbleFromPlanet}
          title={
            <Text>
              이 구슬을 <Text style={{ color: "#A29AE8" }}>행성에서 삭제시킬까요?</Text>
            </Text>
          }
          description="일기 자체가 삭제되지는 않아요."
          confirmText="삭제"
        />
      )}

      {!isCore && (
        <AlarmModal
          isVisible={isDeleteModalVisible}
          onClose={() => setIsDeleteModalVisible(false)}
          onConfirm={handleDeletePlanet}
          title={
            <Text>
              <Text style={{ color: "#A29AE8" }}>{currentPlanetName}</Text> 행성을
              {"\n"}영구적으로 삭제할까요?
            </Text>
          }
          description="행성 속 기억들은 삭제되지 않아요."
          confirmText="삭제"
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: SCREEN_WIDTH * 0.06, paddingVertical: 35 },
  whiteRowBox: {
    backgroundColor: "rgba(255, 255, 255, 0.45)",
    borderRadius: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 20,
    height: 81,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  bubbleSlot: {
    width: (SCREEN_WIDTH * 0.88 - 60) / 5,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  bubbleImage: { width: 55, height: 55 },
  emptySlot: { width: "70%", height: "70%" },
});