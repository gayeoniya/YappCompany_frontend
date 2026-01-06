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
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native"; // useFocusEffect 추가
import { RootStackParamList } from "../../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";
import AlarmModal from "@/src/components/ui/AlarmModal";
import DiaryPopup, { DiaryData } from "@/src/components/ui/DiaryPopup";

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PLANET_IMG_WIDTH = SCREEN_WIDTH * 0.7;
const PLANET_IMG_HEIGHT = PLANET_IMG_WIDTH * 0.75;

const DEFAULT_PLANET_ID = 1;

const EMOTION_IMAGES: { [key: string]: any } = {
  sad: require("@/src/assets/img/슬픔.png"),
  anxious: require("@/src/assets/img/불안.png"),
};

const chunkArray = (arr: any[], size: number) => {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );
};

export default function PlanetDetailScreen({ route, navigation }: Props) {
  // 1. 초기 파라미터를 상태(State)로 관리합니다. (수정 시 화면 갱신을 위해)
  const [currentPlanetName, setCurrentPlanetName] = useState(
    route.params.planetName
  );
  const [currentPlanetImage, setCurrentPlanetImage] = useState(
    route.params.planetImage
  );
  const { planetId } = route.params;

  const [bubbles, setBubbles] = useState<DiaryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  // 2. 수정 모달에서 돌아왔을 때 파라미터 감지 및 UI 업데이트
  useFocusEffect(
    useCallback(() => {
      if (route.params?.shouldRefresh) {
        // 수정된 데이터가 파라미터로 넘어왔다면 상태 업데이트
        if (route.params.planetName)
          setCurrentPlanetName(route.params.planetName);
        if (route.params.planetImage)
          setCurrentPlanetImage(route.params.planetImage);

        // 새로고침 신호 초기화
        navigation.setParams({ shouldRefresh: false } as any);
      }
    }, [route.params])
  );

  const fetchDiaries = useCallback(async () => {
    try {
      setIsLoading(true);
      // const response = await axios.get(`/api/planets/${planetId}/diaries`);
      const mockData: DiaryData[] = Array.from({ length: 13 }, (_, i) => ({
        id: i,
        date: "2025. 11. 7. MON",
        time: "8:25 PM",
        content: `농구 ${i}번째 기록...`,
        emotion: i % 3 === 0 ? "sad" : "happy",
        isFavorite: false,
      }));
      setBubbles(mockData);
    } catch (error) {
      console.error("데이터 로딩 실패:", error);
    } finally {
      setIsLoading(false);
    }
  }, [planetId]);

  useEffect(() => {
    fetchDiaries();
  }, [fetchDiaries]);

  const handleDeleteDiary = async (diaryId: number | string) => {
    setBubbles((prev) => prev.filter((b) => b.id !== diaryId));
    setDiaryModalOpen(false);
    setSelectedDiary(null);
  };

  const handleToggleFavorite = async (diaryId: number | string) => {
    setBubbles((prev) =>
      prev.map((b) =>
        b.id === diaryId ? { ...b, isFavorite: !b.isFavorite } : b
      )
    );
    setSelectedDiary((prev) =>
      prev ? { ...prev, isFavorite: !prev.isFavorite } : null
    );
  };

  const handleSendDiary = (diaryId: number | string) => {
    console.log(`${diaryId}번 일기를 친구에게 보내기`);
  };

  const handleDeletePlanet = async () => {
    try {
      setIsDeleteModalVisible(false);
      navigation.goBack();
    } catch (error) {
      console.error("행성 삭제 실패:", error);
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
      {/* 헤더 영역 - currentPlanetName 사용 */}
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
                currentImageId: planetId, // 실제로는 DB의 imageId 필드를 보내야 함
              })
            }
          >
            <Image
              source={require("@/src/assets/img/edit.png")}
              style={{ width: 22, height: 22 }}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {planetId !== DEFAULT_PLANET_ID && (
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

      {/* 행성 이미지 영역 - currentPlanetImage 사용 */}
      <View className="items-center justify-center py-6">
        <Image
          source={currentPlanetImage}
          style={{ width: PLANET_IMG_WIDTH, height: PLANET_IMG_HEIGHT }}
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
                            activeOpacity={0.7}
                          >
                            <Image
                              source={
                                EMOTION_IMAGES[bubble.emotion] ||
                                EMOTION_IMAGES["sad"]
                              }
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

      <DiaryPopup
        isVisible={diaryModalOpen}
        onClose={() => setDiaryModalOpen(false)}
        data={selectedDiary}
        isReceived={false}
        onDelete={handleDeleteDiary}
        onFavorite={handleToggleFavorite}
        onSend={handleSendDiary}
      />

      <AlarmModal
        isVisible={isDeleteModalVisible}
        onClose={() => setIsDeleteModalVisible(false)}
        onConfirm={handleDeletePlanet}
        title={
          <Text>
            <Text style={{ color: "#A29AE8" }}>{currentPlanetName}</Text> 행성을
            {"\n"}
            영구적으로 삭제할까요?
          </Text>
        }
        description="행성 속 기억들은 삭제되지 않아요."
        confirmText="삭제"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SCREEN_WIDTH * 0.06,
    paddingVertical: 35,
    paddingBottom: 40,
  },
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
  bubbleImage: {
    width: 55,
    height: 55,
  },
  emptySlot: {
    width: "70%",
    height: "70%",
  },
});
