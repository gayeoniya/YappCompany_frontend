import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
} from "react-native";

interface MemoCardProps {
  emotion: number;
  content: string;
  photo_url?: string;
  created_at: string;
  className?: string;

  // 아이콘 숨기기 (친구에게 받은 구슬 모달에서 true)
  hideActions?: boolean;

  onHeartPress?: (isLiked: boolean) => void;
  onPlanetPress?: () => void;
  onSendPress?: () => void;
}

const MemoCard: React.FC<MemoCardProps> = ({
  emotion,
  content,
  photo_url,
  created_at,
  className,
  hideActions = false,
  onHeartPress,
  onPlanetPress,
  onSendPress,
}) => {
  const [isLiked, setIsLiked] = useState(false);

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
      7: require("../assets/memo/기쁨슬픔.png"),
      8: require("../assets/memo/기쁨웃김.png"),
      9: require("../assets/memo/기쁨화남.png"),
      10: require("../assets/memo/기쁨불안.png"),
      11: require("../assets/memo/기쁨설렘.png"),
      12: require("../assets/memo/기쁨놀람.png"),
      13: require("../assets/memo/슬픔웃김.png"),
      14: require("../assets/memo/슬픔화남.png"),
      15: require("../assets/memo/슬픔불안.png"),
      16: require("../assets/memo/슬픔설렘.png"),
      17: require("../assets/memo/슬픔놀람.png"),
      18: require("../assets/memo/웃김화남.png"),
      19: require("../assets/memo/웃김불안.png"),
      20: require("../assets/memo/웃김설렘.png"),
      21: require("../assets/memo/웃김놀람.png"),
      22: require("../assets/memo/화남불안.png"),
      23: require("../assets/memo/화남설렘.png"),
      24: require("../assets/memo/화남놀람.png"),
      25: require("../assets/memo/불안설렘.png"),
      26: require("../assets/memo/불안놀람.png"),
      27: require("../assets/memo/설렘놀람.png"),
    };
    return memoImages[id] || memoImages[0];
  };

  const handleHeartToggle = () => {
    const next = !isLiked;
    setIsLiked(next);
    onHeartPress?.(next);
  };

  return (
    <View
      className={`w-full aspect-[1368/1916] bg-transparent ${className ?? ""}`}
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 2, height: 4 },
        shadowOpacity: 0.19,
        shadowRadius: 6,
        elevation: 5,
      }}
    >
      <ImageBackground
        source={getMemoImage(emotion)}
        className="flex-1 w-full h-full relative"
        resizeMode="stretch"
      >
        {/* 상단 날짜 */}
        <View className="absolute top-[4%] left-[10%] flex-row items-end z-10">
          <Text className="text-base font-normal text-[#4A5086]">
            {topDate} <Text className="text-xs opacity-70">{topTime}</Text>
          </Text>
        </View>

        {/* 본문 */}
        <View
          className="absolute self-center"
          style={{ width: "66.7%", height: "64.6%", top: "17.7%" }}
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

        {!hideActions && (
          <View className="absolute bottom-[3%] flex-row self-center items-center justify-center gap-x-[20px]">
            {/* 하트 */}
            <TouchableOpacity onPress={handleHeartToggle} activeOpacity={0.7}>
              <Image
                source={
                  isLiked
                    ? require("../assets/memo/HeartFilled.png")
                    : require("../assets/memo/Heart.png")
                }
                className="w-[24.88px] h-[24.88px]"
                style={{ tintColor: "#4A5086" }}
                resizeMode="contain"
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={onPlanetPress} activeOpacity={0.7}>
              <Image
                source={require("../assets/memo/Send.png")}
                className="w-[24.88px] h-[24.88px]"
                resizeMode="contain"
                style={{ tintColor: "#4A5086" }}
              />
            </TouchableOpacity>

            {/* Send */}
            <TouchableOpacity
              onPress={onSendPress}
              activeOpacity={0.7}
              disabled={!onSendPress}
              style={{ opacity: onSendPress ? 1 : 0.35 }}
            >
              <Image
                source={require("../assets/memo/Send.png")}
                className="w-[24.88px] h-[24.88px]"
                resizeMode="contain"
                style={{ tintColor: "#4A5086" }}
              />
            </TouchableOpacity>
          </View>
        )}
      </ImageBackground>
    </View>
  );
};

export default MemoCard;
