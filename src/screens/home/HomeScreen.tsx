import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Dimensions,
  Modal,
  Pressable,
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

type Props = NativeStackScreenProps<RootStackParamList, "Main">;

// 1. 일기(구슬) 데이터 타입 정의
interface DiaryEntry {
  id: number;
  emotion: "sad" | "anxious"; // 감정 타입
  date: string; // "2025. 11. 7. MON"
  time: string; // "8:25 PM"
  content: string; // 일기 본문
  author: string; // 작성자
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PLANET_SIZE = SCREEN_WIDTH * 0.75;
const MODAL_WIDTH = SCREEN_WIDTH * 0.85;
const IMAGE_ASPECT_RATIO = 330 / 467;

// 2. 감정별 이미지 매핑 객체
const EMOTION_IMAGES = {
  sad: require("@/src/assets/img/슬픔.png"),
  anxious: require("@/src/assets/img/불안.png"),
};

const DUMMY_PLANETS = [
  { id: 1, name: "똥개", image: require("@/src/assets/img/행성5.png") },
  { id: 2, name: "농구", image: require("@/src/assets/img/행성8.png") },
  { id: 3, name: "축구", image: require("@/src/assets/img/행성9.png") },
];

// 3. 백엔드에서 받아올 데이터 예시
const INITIAL_DIARIES: DiaryEntry[] = [
  {
    id: 101,
    emotion: "sad",
    date: "2025. 11. 7. MON",
    time: "8:25 PM",
    content:
      "와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네 ㅋㅋ...",
    author: "서연이",
  },
  {
    id: 102,
    emotion: "sad",
    date: "2025. 11. 8. TUE",
    time: "9:00 PM",
    content: "두 번째 슬픈 구슬의 내용입니다.",
    author: "서연이",
  },
  {
    id: 103,
    emotion: "anxious",
    date: "2025. 11. 9. WED",
    time: "10:30 PM",
    content: "시험 기간이라 너무 불안해요...",
    author: "서연이",
  },
];

export default function HomeScreen() {
  const navigation = useNavigation<Props["navigation"]>();
  const [currentIndex, setCurrentIndex] = useState(0);

  // 4. 상태 관리 최적화
  const [diaries, setDiaries] = useState<DiaryEntry[]>(INITIAL_DIARIES);
  const [selectedDiary, setSelectedDiary] = useState<DiaryEntry | null>(null);
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  const prevPlanet = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const nextPlanet = () => {
    if (currentIndex < DUMMY_PLANETS.length - 1)
      setCurrentIndex(currentIndex + 1);
  };

  const handleBubblePress = (diary: DiaryEntry) => {
    setSelectedDiary(diary);
  };

  const closeDiaryModal = () => {
    setSelectedDiary(null);
    setIsImageLoaded(false);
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

      {/* 5. 구슬 섹션 */}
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
                    source={EMOTION_IMAGES[item.emotion]}
                    style={{ width: 55, height: 55 }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </BubbleBox>
        </View>
      </View>

      {/* 6. 일기 팝업 */}
      <Modal
        animationType="fade"
        transparent
        visible={!!selectedDiary}
        onRequestClose={closeDiaryModal}
      >
        <View className="flex-1 bg-black/35 justify-center items-center px-6">
          <Pressable className="absolute inset-0" onPress={closeDiaryModal} />
          {selectedDiary && (
            <View
              style={{
                opacity: isImageLoaded ? 1 : 0,
                width: MODAL_WIDTH,
                aspectRatio: IMAGE_ASPECT_RATIO,
              }}
            >
              <ImageBackground
                source={require("@/src/assets/img/설렘+웃낌.png")}
                resizeMode="stretch"
                className="w-full h-full"
                onLoadEnd={() => setIsImageLoaded(true)}
              >
                <View className="absolute top-[4%] left-[7%] flex-row items-baseline gap-2">
                  <Text className="text-[16px] font-semibold text-[#111]">
                    {selectedDiary.date}
                  </Text>
                  <Text className="text-[11px] font-semibold text-[#222]">
                    {selectedDiary.time}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={closeDiaryModal}
                  className="absolute top-[3%] right-[5%] w-10 h-10 items-center justify-center"
                >
                  <Image
                    source={require("@/src/assets/img/cancel.png")}
                    style={{ width: "60%", height: "60%" }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>

                <View className="absolute top-[18%] left-[16%] right-[16%] bottom-[16%]">
                  <ScrollView showsVerticalScrollIndicator={false}>
                    <Text className="text-[14px] text-[#111] leading-[24px]">
                      {selectedDiary.content}
                    </Text>
                  </ScrollView>
                </View>

                <View className="absolute bottom-[5%] right-[7%]">
                  <Text className="text-[15px] font-semibold text-[#111]">
                    FROM. {selectedDiary.author}
                  </Text>
                </View>
              </ImageBackground>
            </View>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}
