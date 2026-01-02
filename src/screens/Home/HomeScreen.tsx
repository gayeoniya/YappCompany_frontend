import React, { useState } from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import BubbleBox from "@/src/components/ui/BubbleBox";
import { RootStackParamList } from "@/src/navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Main">;

// 임시 데이터 구조 (나중에 서버에서 받아올 데이터) -> 백엔드 연결 후 수정 필요
const DUMMY_PLANETS = [
  { id: 1, name: "똥개", image: require("@/src/assets/img/행성5.png") },
  { id: 2, name: "농구", image: require("@/src/assets/img/행성8.png") },
];

export default function HomeScreen() {
  const navigation = useNavigation<Props["navigation"]>();

  // 현재 보고 있는 섬의 인덱스 상태
  const [currentIndex, setCurrentIndex] = useState(0);

  // 이전 섬으로 이동
  const prevPlanet = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // 다음 섬으로 이동
  const nextPlanet = () => {
    if (currentIndex < DUMMY_PLANETS.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const currentPlanet = DUMMY_PLANETS[currentIndex];

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* 상단바 */}
      <View className="w-full flex-row justify-between items-center pt-3 px-6 mb-2">
        <TouchableOpacity onPress={() => navigation.navigate("Alarm")}>
          <Image
            source={require("@/src/assets/img/Bell.png")}
            style={{ width: 30, height: 30 }}
            resizeMode="contain"
          />
        </TouchableOpacity>
        <View
          pointerEvents="none"
          className="absolute left-0 right-0 items-center justify-center pt-3"
          style={{ zIndex: -1 }}
        >
          <Image
            source={require("@/src/assets/img/logo_color.png")}
            style={{ width: 67.37, height: 35 }}
            resizeMode="contain"
          />
        </View>
        <TouchableOpacity onPress={() => navigation.navigate("PlanetAddModal")}>
          <Image
            source={require("@/src/assets/img/plus_planet.png")}
            style={{ width: 49, height: 35 }}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

      {/* 본문 - 섬 전환 영역 */}
      <View className="flex-1 items-center justify-center">
        <Text className="text-[22px] font-extrabold mb-4 mt-8 ">
          <Text className="text-[#A29AE8]">{currentPlanet.name}</Text>
          <Text className="text-[#4A5086]"> 행성</Text>
        </Text>

        <View className="flex-row items-center justify-between w-full px-4">
          {/* 왼쪽 화살표 */}
          <TouchableOpacity onPress={prevPlanet} disabled={currentIndex === 0}>
            <Image
              source={require("@/src/assets/img/go_back.png")}
              style={{
                width: 37,
                height: 37,
                opacity: currentIndex === 0 ? 0.2 : 1,
              }}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate("PlanetDetail", {
                planetId: currentPlanet.id,
                planetName: currentPlanet.name,
              })
            }
          >
            <Image
              source={currentPlanet.image}
              style={{
                width: 300,
                height: 300,
                shadowColor: "#A29AE8",
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.4,
                shadowRadius: 15,
              }}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {/* 오른쪽 화살표 */}
          <TouchableOpacity
            onPress={nextPlanet}
            disabled={currentIndex === DUMMY_PLANETS.length - 1}
          >
            <Image
              source={require("@/src/assets/img/right_arrow.png")}
              style={{
                width: 37,
                height: 37,
                opacity: currentIndex === DUMMY_PLANETS.length - 1 ? 0.2 : 1,
              }}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* 하단 기억 구슬 섹션 */}
      <View className="w-full px-6 mb-[38px]">
        <Text className="font-bold text-[15px] mb-3 ml-[26px]">
          오늘의 기억 구슬들
        </Text>
        <BubbleBox className="bg-[#E9E9FA] mt-2 self-center ml-[19px] mr-[16px]" />
      </View>
    </SafeAreaView>
  );
}
