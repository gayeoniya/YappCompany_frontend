import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { RootStackParamList } from "@/src/navigation/types";
import { TextInput } from "react-native-gesture-handler";
import EmotionDonutChart from "./EmotionChart";

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList
>;

export default function MyPageScreen() {
  const navigation = useNavigation<NavigationProp>();

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <View className="w-full h-[50px] flex-row justify-between items-center px-6 bg-white">
        <View className="w-[30px]" />

        <View
          pointerEvents="none"
          className="absolute left-0 right-0 items-center justify-center"
        >
          <Image
            source={require("@/src/assets/img/logo_color.png")}
            style={{ width: 67.37, height: 35 }}
            resizeMode="contain"
          />
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate("SettingScreen")}
          activeOpacity={0.7}
        >
          <Image
            source={require("@/src/assets/img/set.png")}
            style={{ width: 24, height: 24 }}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

  {/* ================= 프로필 영역 ================= */}
  <View className="bg-[#F3F4FF] px-6 pt-10 pb-10 mt-4">
    {/* 프로필 정보 */}
    <View className="flex-row items-center -mt-2">
      {/* 프로필 이미지 */}
      <View className="w-16 h-16 rounded-full bg-gray-300 items-center justify-center">
            <Image
              source={require("@/src/assets/img/noneprofile.png")}
              style={{ width: 60, height: 60 }}
              resizeMode="contain"
            />
      </View>

      {/* 이름 + 프로필 수정 */}
      <View className="ml-4">
        <Text className="text-lg font-semibold text-[#2E2E2E]">
          김가연
        </Text>
        <TouchableOpacity activeOpacity={0.7}>
          <Text className="text-sm text-gray-500 mt-1">
            프로필 수정 &gt;
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  {/* ================= 말풍선 자기소개 ================= */}
  <View className="mt-4 items-start">
    <View className="relative">
      {/* 말풍선 이미지 */}
      <Image
        source={require("@/src/assets/img/introduce.png")} // 네가 올린 말풍선 이미지
        style={{ width: 350, height: 90 }}
        resizeMode="stretch"
      />

      {/* 말풍선 안 TextInput */}
      <TextInput
        placeholder="한 줄로 나를 소개해보세요"
        placeholderTextColor="#9CA3AF"
        multiline
        numberOfLines={2}
        maxLength={50}
        className="absolute left-6 right-6 top-5 text-sm text-gray-700"
        style={{
          lineHeight: 18,
        }}
      />
    </View>
  </View>
</View>

  <View className="mt-8 items-center px-6">
    <EmotionDonutChart />
  </View>
    </SafeAreaView>
  );
}
