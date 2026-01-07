import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
  ScrollView,
} from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";

import BubbleBox from "@/src/components/ui/BubbleBox";
import { RootStackParamList } from "@/src/navigation/types";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { BellIcon, LogoIcon, PlusPlanetIcon } from "@/src/components/icons";
import DiaryPopup, { DiaryData } from "@/src/components/ui/DiaryPopup";
import { getPlanetDesign } from "@/src/constants/planet";

type Props = NativeStackScreenProps<RootStackParamList, "Main">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PLANET_SIZE = SCREEN_WIDTH * 0.65;

const EMOTION_IMAGES = {
  sad: require("@/src/assets/img/슬픔.png"),
  anxious: require("@/src/assets/img/불안.png"),
};

interface PlanetResponse {
  id: number;
  nickname: string;
  typeId: number;
}

export default function HomeScreen() {
  const navigation = useNavigation<Props["navigation"]>();
  const route = useRoute<Props["route"]>();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [planets, setPlanets] = useState<any[]>([]);
  const [diaries, setDiaries] = useState<DiaryData[]>([]);
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  /**
   * 1. 백엔드 데이터 페칭 및 매핑
   * 서버에서 온 'typeId'를 사용해 로컬의 '디자인 정보'를 결합합니다.
   */
  const fetchHomeData = useCallback(async () => {
    try {
      // [API] const res = await axios.get("/api/planets");

      // 3. resData에 타입을 명시해줍니다.
      const resData: PlanetResponse[] = [];

      if (resData.length === 0) {
        setPlanets([
          {
            id: 1,
            name: "즐겨찾기",
            design: getPlanetDesign(1),
          },
        ]);
      } else {
        const mappedPlanets = resData.map((p: PlanetResponse) => ({
          id: p.id,
          name: p.nickname || "즐겨찾기", // 초기값 설정
          design: getPlanetDesign(p.typeId || 1), // 초기 이미지 ID 설정
        }));
        setPlanets(mappedPlanets);
      }
    } catch (error) {
      console.error(error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchHomeData();
    }, [fetchHomeData])
  );

  // 3. 일기 관련 핸들러
  const handleDeleteDiary = (diaryId: number | string) => {
    setDiaries((prev) => prev.filter((d) => d.id !== diaryId));
    setDiaryModalOpen(false);
    setSelectedDiary(null);
  };

  const handleToggleFavorite = (diaryId: number | string) => {
    setDiaries((prev) =>
      prev.map((d) =>
        d.id === diaryId ? { ...d, isFavorite: !d.isFavorite } : d
      )
    );
    setSelectedDiary((prev) =>
      prev ? { ...prev, isFavorite: !prev.isFavorite } : null
    );
  };

  const handleSendDiary = (diaryId: number | string) => {
    console.log(`${diaryId}번 구슬 보내기 로직 실행`);
  };

  const prevPlanet = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const nextPlanet = () => {
    if (currentIndex < planets.length - 1) setCurrentIndex(currentIndex + 1);
  };

  const handleBubblePress = (diary: DiaryData) => {
    setSelectedDiary(diary);
    setDiaryModalOpen(true);
  };

  const currentPlanet = planets[currentIndex];

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-white">
      <CustomHeader
        left={<BellIcon />}
        onLeftPress={() => navigation.navigate("Alarm")}
        title={<LogoIcon size={75} />}
        right={<PlusPlanetIcon />}
        onRightPress={() => navigation.navigate("PlanetAddModal")}
      />

      {/* 행성 영역 */}
      <View className="flex-1 items-center justify-center">
        {currentPlanet ? (
          <>
            <Text
              allowFontScaling={false}
              className="text-[24px] font-extrabold mb-6"
            >
              <Text className="text-[#A29AE8]">{currentPlanet.name}</Text>
              <Text className="text-[#4A5086]"> 행성</Text>
            </Text>

            <View className="flex-row items-center w-full px-4">
              <TouchableOpacity
                onPress={prevPlanet}
                disabled={currentIndex === 0}
              >
                <Image
                  source={require("@/src/assets/img/go_back.png")}
                  style={{
                    width: 32,
                    height: 32,
                    opacity: currentIndex === 0 ? 0.1 : 1,
                  }}
                />
              </TouchableOpacity>

              <View style={{ flex: 1, alignItems: "center" }}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() =>
                    navigation.navigate("PlanetDetail", {
                      planetId: currentPlanet.id,
                      typeId: currentPlanet.typeId,
                      planetName: currentPlanet.name,
                      planetImage: currentPlanet.design.source,
                    })
                  }
                >
                  <Image
                    source={currentPlanet.design.source}
                    style={{
                      height: PLANET_SIZE,
                      aspectRatio: currentPlanet.design.aspectRatio,
                    }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={nextPlanet}
                disabled={currentIndex === planets.length - 1}
              >
                <Image
                  source={require("@/src/assets/img/right_arrow.png")}
                  style={{
                    width: 32,
                    height: 32,
                    opacity: currentIndex === planets.length - 1 ? 0.1 : 1,
                  }}
                />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <Text className="text-gray-400">등록된 행성이 없습니다.</Text>
        )}
      </View>

      {/* 구슬 섹션 */}
      <View className="w-full px-6 pb-10">
        <Text
          allowFontScaling={false}
          className="font-bold text-[16px] mb-4 ml-2 text-[#333]"
        >
          오늘의 기억 구슬들
        </Text>

        <View className="items-center">
          <BubbleBox className="bg-[#E9E9FA] overflow-hidden">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 15,
                paddingVertical: 10,
              }}
            >
              {diaries.length > 0 ? (
                diaries.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => handleBubblePress(item)}
                    activeOpacity={0.7}
                    style={{ marginRight: 12 }}
                  >
                    <Image
                      source={(EMOTION_IMAGES as any)[item.emotion || "sad"]}
                      style={{ width: 55, height: 55 }}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                ))
              ) : (
                <Text className="text-gray-400 ml-2">
                  오늘의 구슬이 없습니다.
                </Text>
              )}
            </ScrollView>
          </BubbleBox>
        </View>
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
    </SafeAreaView>
  );
}
