import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";
import BubbleBox from "../components/ui/BubbleBox";

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

export default function PlanetDetailScreen({ route, navigation }: Props) {
  const { planetName, planetId } = route.params;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* 1. 상단 헤더 */}
      <View className="w-full flex-row justify-between items-center px-6 py-4 relative">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={require("@/src/assets/img/go_back.png")}
            style={{ width: 37, height: 37 }}
            resizeMode="contain"
          />
        </TouchableOpacity>

        <View
          pointerEvents="none"
          className="absolute left-0 right-0 items-center justify-center"
        >
          <Text className="text-[18px] font-bold">
            <Text className="text-[#A29AE8]">{planetName}</Text>
            <Text className="text-[#4A5086]"> 행성</Text>
          </Text>
        </View>

        <View className="flex-row items-center gap-x-3">
          <TouchableOpacity
            onPress={() => {
              navigation.navigate("PlanetAddModal", {
                isEdit: true,
                planetId: planetId,
                currentName: planetName,
                currentImageId: 2, // 현재 행성의 실제 ID로 대체 필요
              });
            }}
          >
            <Image
              source={require("@/src/assets/img/edit.png")}
              style={{ width: 24, height: 24 }}
              resizeMode="contain"
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => console.log("삭제 클릭")}>
            <Image
              source={require("@/src/assets/img/trash.png")}
              style={{ width: 25, height: 25 }}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. 중앙 행성 이미지 영역 (아직 예시 이미지 백엔드와 연결해야함)*/}
      <View className="flex-1 items-center justify-center">
        <Image
          source={require("@/src/assets/img/행성5.png")}
          style={{ width: 281, height: 211 }}
          resizeMode="contain"
        />
      </View>

      {/* 3. 구슬 박스 */}
      <View className="w-full bg-[#E6E8F0] pt-4" style={{ height: 450 }}>
        <Image
          source={require("@/src/assets/img/starball.png")}
          resizeMode="cover"
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
          }}
        />

        <View className="flex-1 items-center justify-center">
          <BubbleBox className="bg-[#FBFCFF] mb-6 self-center ml-[17px] mr-[17px]" />
          <BubbleBox className="bg-[#FBFCFF] mb-6 self-center ml-[17px] mr-[17px]" />
          <BubbleBox className="bg-[#FBFCFF] mb-6 self-center ml-[17px] mr-[17px]" />
          <BubbleBox className="bg-[#FBFCFF] mb-6 self-center ml-[17px] mr-[17px]" />
        </View>
      </View>
    </SafeAreaView>
  );
}
