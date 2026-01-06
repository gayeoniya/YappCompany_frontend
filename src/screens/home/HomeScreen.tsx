import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
  ImageBackground,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import BubbleBox from "@/src/components/ui/BubbleBox";
import { RootStackParamList } from "@/src/navigation/types";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { BellIcon, LogoIcon, PlusPlanetIcon } from "@/src/components/icons";

// 1. 공통 일기 팝업 컴포넌트와 타입 Import
import DiaryPopup, { DiaryData } from "@/src/components/ui/DiaryPopup";

type Props = NativeStackScreenProps<RootStackParamList, "Main">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PLANET_SIZE = SCREEN_WIDTH * 0.75;

// 감정별 이미지 매핑
const EMOTION_IMAGES = {
  sad: require("@/src/assets/img/슬픔.png"),
  anxious: require("@/src/assets/img/불안.png"),
};

const DUMMY_PLANETS = [
  { id: 1, name: "똥개", image: require("@/src/assets/img/행성5.png") },
  { id: 2, name: "농구", image: require("@/src/assets/img/행성8.png") },
  { id: 3, name: "축구", image: require("@/src/assets/img/행성9.png") },
];

const INITIAL_DIARIES = [
  {
    id: 101,
    emotion: "sad",
    date: "2025. 11. 7. MON",
    time: "8:25 PM",
    content:
      "와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네 ㅋㅋ...",
  },
  {
    id: 102,
    emotion: "sad",
    date: "2025. 11. 8. TUE",
    time: "9:00 PM",
    content: "두 번째 슬픈 구슬의 내용입니다.",
  },
  {
    id: 103,
    emotion: "anxious",
    date: "2025. 11. 9. WED",
    time: "10:30 PM",
    content: "시험 기간이라 너무 불안해요...",
  },
];

export default function HomeScreen() {
  const navigation = useNavigation<Props["navigation"]>();
  const [currentIndex, setCurrentIndex] = useState(0);

  // 2. 상태 관리 (DiaryData 타입을 사용하여 타입 안정성 확보)
  const [diaries, setDiaries] = useState(INITIAL_DIARIES);
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  const prevPlanet = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const nextPlanet = () => {
    if (currentIndex < DUMMY_PLANETS.length - 1)
      setCurrentIndex(currentIndex + 1);
  };

  // 3. 구슬 클릭 시 호출 함수
  const handleBubblePress = (diary: any) => {
    setSelectedDiary(diary);
    setDiaryModalOpen(true);
  };

  const closeDiaryModal = () => {
    setDiaryModalOpen(false);
    setSelectedDiary(null);
  };

  const currentPlanet = DUMMY_PLANETS[currentIndex];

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
          <Text className="text-[#A29AE8]">{currentPlanet.name}</Text>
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
            disabled={currentIndex === DUMMY_PLANETS.length - 1}
          >
            <Image
              source={require("@/src/assets/img/right_arrow.png")}
              style={{
                width: 32,
                height: 32,
                opacity: currentIndex === DUMMY_PLANETS.length - 1 ? 0.1 : 1,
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
              {diaries.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => handleBubblePress(item)}
                  activeOpacity={0.7}
                  style={{ marginRight: 12 }}
                >
                  <Image
                    source={(EMOTION_IMAGES as any)[item.emotion]}
                    style={{ width: 55, height: 55 }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </BubbleBox>
        </View>
      </View>

      <DiaryPopup
        isVisible={diaryModalOpen}
        onClose={closeDiaryModal}
        data={selectedDiary}
        isReceived={false}
      />
    </SafeAreaView>
  );
}
