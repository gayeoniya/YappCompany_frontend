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
      0: require("../assets/memo/happy.png"),
      // ... (이미지 매핑 동일)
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

        {/* 3. Footer (아이콘): 하단 여백 영역에 배치 
             bottom-[8%] : 하단 17.7% 여백의 중간쯤 위치
        */}
        <View className="absolute bottom-[5.5%] w-full flex-row justify-center items-center gap-4 z-10">
          <MaterialCommunityIcons
            name="heart-outline"
            size={24}
            color="#4A5086"
          />
          <MaterialCommunityIcons
            name="delete-outline"
            size={24}
            color="#4A5086"
          />
          <MaterialCommunityIcons
            name="send-outline"
            size={24}
            color="#4A5086"
          />
        </View>
      </ImageBackground>
    </View>
  );
};

export default MemoCard;
