import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { RootStackParamList } from "@/src/navigation/types";
import EmotionDonutChart from "../../components/ui/EmotionChart";
import { useProfile } from "../../context/ProfileContext";
import CustomHeader from "../../components/ui/CustomHeader";
import { LogoIcon, SettingIcon } from "../../components/icons";
import { useAuth } from "@/src/context/AuthProvider";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function MyPageScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { userInfo } = useAuth();
  const intro = userInfo?.intro || "";

  const profileimg = userInfo?.profile_img
    ? { uri: userInfo.profile_img }
    : require("@/src/assets/img/noneprofile.png");

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* 커스텀 헤더 사용 */}
      <CustomHeader
        title={<LogoIcon size={75} />}
        right={<SettingIcon size={27} />}
        onRightPress={() => navigation.navigate("SettingScreen")}
      />

      <View className="bg-[#F3F4FF] px-6 pt-10 pb-10">
        <View className="flex-row items-center">
          <View
            className="w-16 h-16 rounded-full bg-gray-300 items-center justify-center"
            style={{ overflow: "hidden" }}
          >
            <Image
              source={profileimg}
              style={{ width: "100%", height: "100%" }}
              resizeMode="cover"
            />
          </View>

          <View className="ml-4">
            <Text className="text-lg font-semibold text-[#2E2E2E]">
              {userInfo?.user_name || "사용자"}
            </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => navigation.navigate("ChangeProfile")}
            >
              <Text className="text-sm text-gray-500 mt-1">
                프로필 수정 &gt;
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View className="mt-6 items-start">
          <View className="p-5 w-full bg-white border-2 border-gray-600 rounded-2xl">
            <Text
              className="text-md"
              style={{ color: intro ? "#374151" : "#9CA3AF" }}
            >
              {intro.trim() !== ""
                ? intro
                : "프로필 수정에서 자기소개를 입력해주세요"}
            </Text>
          </View>
        </View>
      </View>

      <View className="mt-8 items-center px-6">
        <EmotionDonutChart />
      </View>
    </SafeAreaView>
  );
}
