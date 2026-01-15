import React, { useState, useRef, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { View, Text, Image, TouchableOpacity, Animated } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { RootStackParamList } from "@/src/navigation/types";
import EmotionDonutChart from "../../components/ui/EmotionChart";
import { useAuth } from "@/src/context/AuthProvider"; // 경로 수정 (useAuth 위치 확인 필요)
import CustomHeader from "../../components/ui/CustomHeader";
import { LogoIcon, SettingIcon } from "../../components/icons";
import EmotionBarChart from "@/src/components/ui/EmotionBarChart";
import HeaderAlarmButton from "@/src/components/ui/HeaderAlarmButton";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function MyPageScreen() {
  const [dominantEmotion, setDominantEmotion] = useState({
    label: "...",
    color: "#7B7CFF",
    count: 0,
  });

  const navigation = useNavigation<NavigationProp>();
  const { userInfo } = useAuth();
  const intro = userInfo?.intro || "";
  const currentMonth = new Date().getMonth() + 1;

  const [showBarChart, setShowBarChart] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useFocusEffect(
    useCallback(() => {
      setShowBarChart(false);
      fadeAnim.setValue(1);
    }, [])
  );

  const profileimg = userInfo?.profile_img
    ? { uri: userInfo.profile_img }
    : require("@/src/assets/img/noneprofile.png");

  const toggleChart = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setShowBarChart(!showBarChart);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });
  };
  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* 커스텀 헤더 */}
      <CustomHeader
        left={
          <View className="ml-1">
            <HeaderAlarmButton />
          </View>
        }
        title={<LogoIcon size={75} />}
        right={<SettingIcon size={27} />}
        onRightPress={() => navigation.navigate("SettingScreen")}
      />

      {/* 프로필 섹션 */}
      <View className="bg-[#F3F4FF] px-6 pt-10 pb-10">
        <View className="flex-row items-center">
          {/* 프로필 이미지 */}
          <View className="w-16 h-16 rounded-full bg-gray-300 items-center justify-center overflow-hidden">
            <Image
              source={profileimg}
              className="w-full h-full"
              resizeMode="cover"
            />
          </View>

          {/* 이름 및 수정 버튼 */}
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

        {/* 말풍선 영역 */}
        <View className="mt-6 relative">
          {/* 말풍선 꼬리 (외곽선 - Gray) 
            border-left/right: transparent, border-bottom: gray-600
          */}
          <View
            className="absolute left-[22px] -top-[14px] w-0 h-0 
            border-l-[10px] border-r-[10px] border-b-[14px] 
            border-l-transparent border-r-transparent border-b-gray-600 z-10"
          />

          <View
            className="absolute left-[23px] -top-[10px] w-0 h-0 
            border-l-[9px] border-r-[9px] border-b-[12px] 
            border-l-transparent border-r-transparent border-b-white z-20"
          />

          {/* 말풍선 본체 */}
          <View className="p-6 w-full bg-white border-2 border-gray-600 rounded-3xl">
            <Text
              className={`text-[15px] font-bold leading-5 ${
                intro ? "text-gray-700" : "text-gray-400"
              }`}
            >
              {intro.trim() !== ""
                ? intro
                : "프로필 수정에서 자기소개를 입력해주세요"}
            </Text>
          </View>
        </View>
      </View>

      <View className="items-center justify-center mt-8 px-6">
        <Text className="text-[20px] font-bold mb-3 text-[#4A5086]">
          {currentMonth}월의 감정
        </Text>
        <Text className="text-[15px] text-gray-500 mb-2 text-center">
          이번 달에 가장 많이 느낀 감정은{" "}
          <Text className="text-[#7B7CFF]">{dominantEmotion.label}</Text>
          이에요.
        </Text>
        <Text className="text-[12px] text-gray-400">
          그래프를 클릭하면 형태가 바뀌어요
        </Text>
      </View>

      <TouchableOpacity
        activeOpacity={1}
        onPress={toggleChart}
        className="mt-2 items-center px-6 w-full"
      >
        <Animated.View style={{ opacity: fadeAnim, width: "100%" }}>
          {showBarChart ? (
            <EmotionBarChart onDataLoaded={setDominantEmotion} /> // 데이터 전달받기
          ) : (
            <EmotionDonutChart onDataLoaded={setDominantEmotion} /> // 데이터 전달받기
          )}
        </Animated.View>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
