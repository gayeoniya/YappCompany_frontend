import React, { useState, useEffect, useCallback } from "react";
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

import api from "@/src/api/api";

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PLANET_IMG_HEIGHT = 180;

const EMOTION_IMAGES: { [key: string]: any } = {
  "1": require("@/src/assets/img/슬픔.png"),
  "4": require("@/src/assets/img/불안.png"),
};

const chunkArray = (arr: any[], size: number) => {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );
};

export default function PlanetDetailScreen({ route, navigation }: Props) {
  const {
    planetId,
    typeId = 1,
    planetName = "즐겨찾기",
    isCore: isCoreParam,
  } = route.params;

  const isCore = !!isCoreParam;

  const [currentPlanetName, setCurrentPlanetName] = useState<string>("");
  const planetDesign = getPlanetDesign(typeId);

  const [bubbles, setBubbles] = useState<DiaryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 모달 제어 상태
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isBubbleDeleteVisible, setIsBubbleDeleteVisible] = useState(false);
  const [bubbleToDelete, setBubbleToDelete] = useState<DiaryData | null>(null);

  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  const toDiaryData = (m: any): DiaryData => {
    const raw = m.created_at ?? m.createdAt ?? null;
    const d = raw ? new Date(raw) : null;

    const date = d
      ? `${d.getFullYear()}. ${String(d.getMonth() + 1).padStart(2, "0")}. ${String(
          d.getDate()
        ).padStart(2, "0")}.`
      : "";

    const time = d
      ? `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(
          2,
          "0"
        )}`
      : "";

    return {
      id: m.id,
      date,
      time,
      content: m.content ?? "",
      emotion: String(m.emotion ?? "1"),
      isFavorite: !!m.is_core,
    };
  };

  /**
   * 3. 일기 목록 가져오기 (백엔드 연결 시뮬레이션)
   */
  const fetchDiaries = useCallback(async () => {
    try {
      setIsLoading(true);

      if (isCore) {
        const res = await api.get("/memory/getCoreMemory");

        // res.data가 배열이거나 {data: []} 형태일 수도 있으니 방어
        const list = Array.isArray(res.data) ? res.data : (res.data?.data ?? []);
        setBubbles(list.map(toDiaryData));
        return;
      }

      // 일반 행성: 행성 상세에서 메모리 리스트 가져오기
      const res = await api.get(`/planet/getEachPlanet/${planetId}`);

      // 여기도 서버 응답 구조 방어
      const memories =
        res.data?.memories ??
        res.data?.memory_list ??
        res.data?.memoryList ??
        res.data?.data?.memories ??
        [];

      setBubbles((Array.isArray(memories) ? memories : []).map(toDiaryData));
    } catch (error) {
      console.error("데이터 로딩 실패:", error);
      setBubbles([]);
    } finally {
      setIsLoading(false);
    }
  }, [isCore, planetId]);

  const fetchPlanetInfo = useCallback(async () => {
        try {
          const res = await api.get(`/planet/getEachPlanet/${planetId}`);

          // 응답 구조 방어적으로 처리
          const name =
            res.data?.name ??
            res.data?.planet?.name ??
            res.data?.data?.name;

          if (name) {
            setCurrentPlanetName(name);
          }
        } catch (e) {
          console.error("행성 정보 로드 실패", e);
        }
      }, [planetId]);

    useFocusEffect(
      useCallback(() => {
        fetchPlanetInfo();   // 이름 다시 가져오기
        fetchDiaries();      // 구슬도 같이 갱신
      }, [fetchPlanetInfo, fetchDiaries])
    );

  const handleLongPressBubble = (bubble: DiaryData) => {
    setBubbleToDelete(bubble);
    setIsBubbleDeleteVisible(true);
  };

  const confirmDeleteBubbleFromPlanet = async () => {
   if (!bubbleToDelete) return;

    try {
      if (isCore) {
        // 코어 행성: 즐겨찾기 해제(토글)
        await api.patch(`/memory/setCoreMemory/${bubbleToDelete.id}`);
      } else {
        // 일반 행성: 행성에서만 제거
        await api.delete(
          `/planet/removeMemoryFromPlanet/${planetId}/${bubbleToDelete.id}`
        );
      }

      setBubbles((prev) => prev.filter((b) => b.id !== bubbleToDelete.id));
      setIsBubbleDeleteVisible(false);
      setBubbleToDelete(null);
    } catch (error) {
      console.error("구슬 삭제 실패:", error);
      Alert.alert("오류", "구슬 삭제에 실패했습니다.");
    }
  };

  // 일기 데이터 완전 삭제
  const handleDeleteDiary = async (diaryId: number | string) => {
    try {
      // [API 연결 시] await axios.delete(`/api/diaries/${diaryId}`);
      setBubbles((prev) => prev.filter((b) => b.id !== diaryId));
      setDiaryModalOpen(false);
      setSelectedDiary(null);
    } catch (error) {
      Alert.alert("오류", "일기 삭제에 실패했습니다.");
    }
  };

  // 즐겨찾기(하트) 토글 로직
  const handleToggleFavorite = async (diaryId: number | string) => {
    try {
      await api.patch(`/memory/setCoreMemory/${diaryId}`);

      if (isCore) {
        // 코어 행성에서는 해제 시 리스트에서 즉시 제거
        setBubbles((prev) => prev.filter((b) => b.id !== diaryId));
        setDiaryModalOpen(false);
        setSelectedDiary(null);
      } else {
        // 일반 행성에서는 UI만 토글(또는 코어 반영 위해 refetch 해도 됨)
        setBubbles((prev) =>
          prev.map((b) =>
            b.id === diaryId ? { ...b, isFavorite: !b.isFavorite } : b
          )
        );
        setSelectedDiary((prev) =>
          prev ? { ...prev, isFavorite: !prev.isFavorite } : null
        );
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
      navigation.goBack(); // 홈으로
    } catch (error) {
      console.error(error);
      Alert.alert("오류", "행성 삭제에 실패했습니다.");
    }
  };

  const handleBubblePress = (bubble: DiaryData) => {
    setSelectedDiary(bubble);
    setDiaryModalOpen(true);
  };

  // 5. 그리드 데이터 가공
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
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("PlanetAddModal", {
                isEdit: true,
                planetId,
                currentName: currentPlanetName,
                currentImageId: typeId, // typeId를 넘겨주어야 수정화면에서 이미지 인식이 됨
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

          {/* 디폴트 섬(1번)은 삭제 버튼을 노출하지 않음 */}
         {!isCore && (<TouchableOpacity onPress={() => setIsDeleteModalVisible(true)}>
              <Image
                source={require("@/src/assets/img/trash.png")}
                style={{ width: 22, height: 22 }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 행성 이미지 영역 - 비율 유지 로직 적용 */}
      <View className="items-center justify-center py-6">
        <Image
          source={planetDesign.source}
          style={{
            height: PLANET_IMG_HEIGHT,
            aspectRatio: planetDesign.aspectRatio,
          }}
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
            <ActivityIndicator
              size="large"
              color="#A29AE8"
              style={{ marginTop: 50 }}
            />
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
                              source={EMOTION_IMAGES[bubble.emotion] || EMOTION_IMAGES["1"]}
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

      {/* 모달 컴포넌트들 */}
      <DiaryPopup
        isVisible={diaryModalOpen}
        onClose={() => setDiaryModalOpen(false)}
        data={selectedDiary}
        isReceived={false}
        onDelete={handleDeleteDiary}
        onFavorite={handleToggleFavorite}
        onSend={handleSendDiary}
        hideDelete={isCore}
      />

      {!isCore && (<AlarmModal
        isVisible={isBubbleDeleteVisible}
        onClose={() => setIsBubbleDeleteVisible(false)}
        onConfirm={confirmDeleteBubbleFromPlanet}
        title={
          <Text>
            이 구슬을{" "}
            <Text style={{ color: "#A29AE8" }}>행성에서 삭제시킬까요?</Text>
          </Text>
        }
        description="일기 자체가 삭제되지는 않아요."
        confirmText="삭제"
      />
      )}

      {!isCore && (<AlarmModal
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