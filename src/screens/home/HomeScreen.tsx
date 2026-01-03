import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Dimensions,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import BubbleBox from "@/src/components/ui/BubbleBox";
import { RootStackParamList } from "@/src/navigation/types";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { BellIcon, LogoIcon, PlusPlanetIcon } from "@/src/components/icons";

type Props = NativeStackScreenProps<RootStackParamList, "Main">;

// 1. 기기 너비 가져오기
const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PLANET_SIZE = SCREEN_WIDTH * 0.75;

const DUMMY_PLANETS = [
  { id: 1, name: "똥개", image: require("@/src/assets/img/행성5.png") },
  { id: 2, name: "농구", image: require("@/src/assets/img/행성8.png") },
  { id: 3, name: "축구", image: require("@/src/assets/img/행성9.png") },
];

export default function HomeScreen() {
  const navigation = useNavigation<Props["navigation"]>();
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevPlanet = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const nextPlanet = () => {
    if (currentIndex < DUMMY_PLANETS.length - 1)
      setCurrentIndex(currentIndex + 1);
  };

  const currentPlanet = DUMMY_PLANETS[currentIndex];

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-white">
      {/* 헤더 */}
      <CustomHeader
        left={<BellIcon />}
        onLeftPress={() => navigation.navigate("Alarm")}
        title={<LogoIcon size={75} />}
        right={<PlusPlanetIcon />}
        onRightPress={() => navigation.navigate("PlanetAddModal")}
      />

      {/* 본문 - 섬 전환 영역 */}
      <View className="flex-1 items-center justify-center">
        <Text
          allowFontScaling={false}
          className="text-[24px] font-extrabold mb-6"
        >
          <Text className="text-[#A29AE8]">{currentPlanet.name}</Text>
          <Text className="text-[#4A5086]"> 행성</Text>
        </Text>

        <View className="flex-row items-center w-full px-4">
          {/* 왼쪽 화살표 */}
          <View style={{ width: 48, alignItems: "center" }}>
            <TouchableOpacity
              onPress={prevPlanet}
              disabled={currentIndex === 0}
              hitSlop={8}
            >
              <Image
                source={require("@/src/assets/img/go_back.png")}
                style={{
                  width: 32,
                  height: 32,
                  opacity: currentIndex === 0 ? 0.1 : 1,
                }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
          {/* 중앙 행성 이미지 */}
          <View style={{ flex: 1, alignItems: "center" }}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate("PlanetDetail", {
                  planetId: currentPlanet.id,
                  planetName: currentPlanet.name,
                })
              }
            >
              <View
                style={{
                  width: PLANET_SIZE,
                  height: PLANET_SIZE,
                  ...Platform.select({
                    ios: {
                      shadowColor: "#A29AE8",
                      shadowOffset: { width: 0, height: 10 },
                      shadowOpacity: 0.3,
                      shadowRadius: 20,
                    },
                    android: {
                      elevation: 10,
                    },
                  }),
                }}
              >
                <Image
                  source={currentPlanet.image}
                  style={{ width: "100%", height: "100%" }}
                  resizeMode="contain"
                />
              </View>
            </TouchableOpacity>
          </View>

          {/* 오른쪽 화살표 */}
          <View style={{ width: 48, alignItems: "center" }}>
            <TouchableOpacity
              onPress={nextPlanet}
              disabled={currentIndex === DUMMY_PLANETS.length - 1}
              hitSlop={8}
            >
              <Image
                source={require("@/src/assets/img/right_arrow.png")}
                style={{
                  width: 32,
                  height: 32,
                  opacity: currentIndex === DUMMY_PLANETS.length - 1 ? 0.1 : 1,
                }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 하단 기억 구슬 섹션 */}
      <View className="w-full px-6 pb-10">
        <Text
          allowFontScaling={false}
          className="font-bold text-[16px] mb-4 ml-2 text-[#333]"
        >
          오늘의 기억 구슬들
        </Text>

        <View className="items-center">
          <BubbleBox className="bg-[#E9E9FA]" />
        </View>
      </View>
    </SafeAreaView>
  );
}
