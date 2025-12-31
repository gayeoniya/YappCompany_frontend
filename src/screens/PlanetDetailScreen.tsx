import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

export default function PlanetDetailScreen({ route, navigation }: Props) {
  const { planetName, planetId } = route.params;

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* 상단 헤더 */}
      <View className="flex-row items-center px-6 py-4">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
                        source={require("@/src/assets/img/go_back.png")}
                        style={{ width: 37, height: 37 }}
                        resizeMode="contain"
                      />
        </TouchableOpacity>
        <Text className="flex-1 text-center text-[18px] font-bold">
          {planetName}
        </Text>
        <View style={{ width: 24 }} /> {/* 중앙 정렬을 위한 여백 */}
      </View>

      {/* 본문 (비어있음) */}
      <View className="flex-1 items-center justify-center">
        <Text className="text-gray-400">
          {planetName}에 저장된 기억들이 여기에 표시됩니다.
        </Text>
      </View>
    </SafeAreaView>
  );
}