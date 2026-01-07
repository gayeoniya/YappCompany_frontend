import React from "react";
import { View, Text, Image, ScrollView, ImageBackground } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface MemoCardProps {
  emotion: number;
  content: string;
  photo_url?: string;
  created_at: string;
  className?: string;
}

const MemoCard: React.FC<MemoCardProps> = ({
  emotion,
  content,
  photo_url,
  created_at,
  className,
}) => {
  // ... (날짜 포맷 함수 동일)
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    const day = dayNames[date.getDay()];
    const time = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Seoul",
    });
    return { topDate: `${y}. ${m}. ${d}. ${day}`, topTime: time };
  };
  const { topDate, topTime } = formatDate(created_at);

  const getMemoImage = (id: number) => {
    const memoImages: { [key: number]: any } = {
      0: require("../assets/memo/기쁨.png"),
      1: require("../assets/memo/슬픔.png"),
      2: require("../assets/memo/웃김.png"),
      3: require("../assets/memo/화남.png"),
      4: require("../assets/memo/불안.png"),
      5: require("../assets/memo/설렘.png"),
      6: require("../assets/memo/놀람.png"),
      // 7: require("../assets/memo/기쁨슬픔.png"),
      // 8: require("../assets/memo/기쁨웃김.png"),
      // 9: require("../assets/memo/기쁨화남.png"),
      // 10: require("../assets/memo/기쁨불안.png"),
      // 11: require("../assets/memo/기쁨설렘.png"),
      // 12: require("../assets/memo/기쁨놀람.png"),
      // 13: require("../assets/memo/슬픔웃김.png"),
      // 14: require("../assets/memo/슬픔화남.png"),
      // 15: require("../assets/memo/슬픔불안.png"),
      // 16: require("../assets/memo/슬픔설렘.png"),
      // 17: require("../assets/memo/슬픔놀람.png"),
      // 18: require("../assets/memo/웃김화남.png"),
      // 19: require("../assets/memo/웃김불안.png"),
      // 20: require("../assets/memo/웃김설렘.png"),
      // 21: require("../assets/memo/웃김놀람.png"),
      // 22: require("../assets/memo/화남불안.png"),
      // 23: require("../assets/memo/화남설렘.png"),
      // 24: require("../assets/memo/화남놀람.png"),
      // 25: require("../assets/memo/불안설렘.png"),
      // 26: require("../assets/memo/불안놀람.png"),
      // 27: require("../assets/memo/설렘놀람.png"),      
    };
    return memoImages[id] || memoImages[0];
  };

  return (
    <View className={`w-full aspect-[1368/1916] shadow-sm ${className}`}>
      <ImageBackground
        source={getMemoImage(emotion)}
        className="flex-1 w-full h-full relative" // relative 필수 (자식들 absolute 기준점)
        resizeMode="stretch"
      >
        {/* 1. Header (날짜): 상단 여백 영역에 배치 
             top-[8%] : 상단 17.7% 여백의 중간쯤 위치하도록 조정 (필요시 수치 조절)
             left-[16.6%] : 좌측 라인에 맞춤
        */}
        <View className="absolute top-[4%] left-[10%] flex-row justify-between items-end z-10">
          <Text className="text-base font-normal text-[#4A5086]">
            {topDate} <Text className="text-xs opacity-70">{topTime}</Text>
          </Text>
        </View>

        {/* 2. ScrollView (본문): 정확히 중앙 913x1239 영역 차지 
             width: 913 / 1368 ≈ 66.7%
             height: 1239 / 1916 ≈ 64.6%
             top: 17.7% (상단 여백만큼 띄움)
        */}
        <View
          className="absolute self-center"
          style={{
            width: "66.7%", // 913px
            height: "64.6%", // 1239px
            top: "17.7%", // 상단 여백 시작점
          }}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 10 }}
          >
            <Text className="text-base text-[#333] leading-6 mb-4 font-[Pretendard-Regular]">
              {content}
            </Text>

            {photo_url && (
              <Image
                source={{ uri: photo_url }}
                className="w-full aspect-square rounded-lg bg-gray-200 mb-2"
                resizeMode="cover"
              />
            )}
          </ScrollView>
        </View>
      </ImageBackground>
    </View>
  );
};

export default MemoCard;
