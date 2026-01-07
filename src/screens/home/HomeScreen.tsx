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
} from "@react-navigation/native"; // useFocusEffect, useRoute 추가
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import BubbleBox from "@/src/components/ui/BubbleBox";
import { RootStackParamList } from "@/src/navigation/types";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { BellIcon, LogoIcon, PlusPlanetIcon } from "@/src/components/icons";
import DiaryPopup, { DiaryData } from "@/src/components/ui/DiaryPopup";

type Props = NativeStackScreenProps<RootStackParamList, "Main">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PLANET_SIZE = SCREEN_WIDTH * 0.75;

const EMOTION_IMAGES = {
  sad: require("@/src/assets/img/슬픔.png"),
  anxious: require("@/src/assets/img/불안.png"),
};

// 테스트용
const INITIAL_PLANETS = [
  {
    id: 1,
    name: "똥개",
    image: require("@/src/assets/img/planet_img/default_planet.png"),
  },
  {
    id: 2,
    name: "농구",
    image: require("@/src/assets/img/planet_img/planet_2.png"),
  },
  {
    id: 3,
    name: "축구",
    image: require("@/src/assets/img/planet_img/planet_1.png"),
  },
];

const INITIAL_DIARIES: DiaryData[] = [
  {
    id: 101,
    date: "2025. 11. 7. MON",
    time: "8:25 PM",
    content:
      "와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네 ㅋㅋ...",
    emotion: "sad",
    isFavorite: false,
  },

  {
    id: 102,
    date: "2025. 11. 8. TUE",
    time: "9:00 PM",
    content: "두 번째 슬픈 구슬의 내용입니다.",
    emotion: "sad",
    isFavorite: true,
  },

  {
    id: 103,
    date: "2025. 11. 9. WED",
    time: "10:30 PM",
    content: "시험 기간이라 너무 불안해요...",
    emotion: "anxious",
    isFavorite: false,
  },
];

export default function HomeScreen() {
  const navigation = useNavigation<Props["navigation"]>();
  const route = useRoute<Props["route"]>();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [planets, setPlanets] = useState(INITIAL_PLANETS);
  const [diaries, setDiaries] = useState<DiaryData[]>(INITIAL_DIARIES);
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  // 백엔드 연결 부분
  const fetchHomeData = useCallback(async () => {
    try {
      console.log("서버에서 최신 행성 및 일기 목록을 가져옵니다...");
      // [API 연결 지점] : 서버에서 행성 데이터 가져오기 
      // const planetRes = await axios.get("/api/planets");
      // setPlanets(planetRes.data);
      // const diaryRes = await axios.get("/api/diaries/today");
      // setDiaries(diaryRes.data);
    } catch (error) {
      console.error("데이터 갱신 실패", error);
    }
  }, []);

  // 2. 화면이 포커스될 때마다 실행 (추가/수정 후 돌아왔을 때)
  useFocusEffect(
    useCallback(() => {
      // PlanetAddModal에서 navigate("Main", { shouldRefresh: true })를 보냈을 경우
      if (route.params?.shouldRefresh) {
        fetchHomeData();

        // 처리 후 파라미터 초기화
        navigation.setParams({ shouldRefresh: false } as any);
      }
    }, [route.params?.shouldRefresh, fetchHomeData])
  );

  // 일기 초기 로드
  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData]);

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
    // 모달 화면 이동 처리 추가해야함
    console.log(`${diaryId}번 구슬 보내기`);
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

  const currentPlanet = planets[currentIndex] || planets[0];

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
        <Text
          allowFontScaling={false}
          className="text-[24px] font-extrabold mb-6"
        >
          <Text className="text-[#A29AE8]">{currentPlanet?.name}</Text>
          <Text className="text-[#4A5086]"> 행성</Text>
        </Text>

        <View className="flex-row items-center w-full px-4">
          <TouchableOpacity onPress={prevPlanet} disabled={currentIndex === 0}>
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
                  planetName: currentPlanet.name,
                  planetImage: currentPlanet.image,
                })
              }
            >
              <Image
                source={currentPlanet.image}
                style={{ width: PLANET_SIZE, height: PLANET_SIZE }}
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
