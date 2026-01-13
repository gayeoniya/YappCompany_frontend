import React, { useState, useMemo, useRef } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
  Animated,
} from "react-native";

// ------------------------------------------------------------------
// 1. 이미지 매핑 (상수로 분리)
// ------------------------------------------------------------------
const MEMO_BG_IMAGES: { [key: number]: any } = {
  0: require("@/src/assets/memo/기쁨.png"),
  1: require("@/src/assets/memo/슬픔.png"),
  2: require("@/src/assets/memo/웃김.png"),
  3: require("@/src/assets/memo/화남.png"),
  4: require("@/src/assets/memo/불안.png"),
  5: require("@/src/assets/memo/설렘.png"),
  6: require("@/src/assets/memo/놀람.png"),
  7: require("@/src/assets/memo/기쁨슬픔.png"),
  8: require("@/src/assets/memo/기쁨웃김.png"),
  9: require("@/src/assets/memo/기쁨화남.png"),
  10: require("@/src/assets/memo/기쁨불안.png"),
  11: require("@/src/assets/memo/기쁨설렘.png"),
  12: require("@/src/assets/memo/기쁨놀람.png"),
  13: require("@/src/assets/memo/슬픔웃김.png"),
  14: require("@/src/assets/memo/슬픔화남.png"),
  15: require("@/src/assets/memo/슬픔불안.png"),
  16: require("@/src/assets/memo/슬픔설렘.png"),
  17: require("@/src/assets/memo/슬픔놀람.png"),
  18: require("@/src/assets/memo/웃김화남.png"),
  19: require("@/src/assets/memo/웃김불안.png"),
  20: require("@/src/assets/memo/웃김설렘.png"),
  21: require("@/src/assets/memo/웃김놀람.png"),
  22: require("@/src/assets/memo/화남불안.png"),
  23: require("@/src/assets/memo/화남설렘.png"),
  24: require("@/src/assets/memo/화남놀람.png"),
  25: require("@/src/assets/memo/불안설렘.png"),
  26: require("@/src/assets/memo/불안놀람.png"),
  27: require("@/src/assets/memo/설렘놀람.png"),
};

// 안전하게 이미지를 가져오는 헬퍼 함수
const getMemoImage = (id: number) => {
  return MEMO_BG_IMAGES[id] || MEMO_BG_IMAGES[0];
};

// ------------------------------------------------------------------
// 2. Props 정의
// ------------------------------------------------------------------
interface MemoCardProps {
  emotion: number;
  content: string;
  photo_url?: string;
  created_at: string;
  className?: string;
  hideActions?: boolean;
  onHeartPress?: (isLiked: boolean) => void;
  onPlanetPress?: () => void;
  onSendPress?: () => void;
  memoImage?: any;
}

// ------------------------------------------------------------------
// 3. 컴포넌트 구현
// ------------------------------------------------------------------
const MemoCard = ({
  emotion,
  content,
  photo_url,
  created_at,
  className,
  hideActions = false,
  onHeartPress,
  onPlanetPress,
  onSendPress,
}: MemoCardProps) => {
  const [isLiked, setIsLiked] = useState(false);

  // 페이드인 애니메이션 값 (초기값 0 = 투명)
  const contentOpacity = useRef(new Animated.Value(0)).current;

  // 날짜 포맷팅 (useMemo로 최적화)
  const { topDate, topTime } = useMemo(() => {
    const date = new Date(created_at);
    const dayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    const day = dayNames[date.getDay()];

    const time = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      // timeZone: "Asia/Seoul",
    });
    return { topDate: `${y}. ${m}. ${d}. ${day}`, topTime: time };
  }, [created_at]);

  const handleHeartToggle = () => {
    const next = !isLiked;
    setIsLiked(next);
    onHeartPress?.(next);
  };

  // 이미지가 로드되었을 때 실행 -> 투명도 0에서 1로
  const handleImageLoadEnd = () => {
    Animated.timing(contentOpacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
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
        onLoadEnd={handleImageLoadEnd} // 로딩 완료 감지
      >
        {/* 애니메이션 뷰: 로딩 전엔 안 보이다가 로딩 후 페이드인 */}
        <Animated.View style={{ flex: 1, opacity: contentOpacity }}>
          {/* 상단 날짜 */}
          <View className="absolute top-[4%] left-[10%] flex-row items-end z-10">
            <Text className="text-base font-normal text-[#4A5086]">
              {topDate} <Text className="text-xs opacity-70">{topTime}</Text>
            </Text>
          </View>

          {/* 본문 (스크롤 가능) */}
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

          {/* 하단 액션 버튼 */}
          {!hideActions && (
            <View className="absolute bottom-[3%] flex-row self-center items-center justify-center gap-x-[20px]">
              {/* 하트 */}
              <TouchableOpacity onPress={handleHeartToggle} activeOpacity={0.7}>
                <Image
                  source={
                    isLiked
                      ? require("@/src/assets/img/heart_fill.png") // 경로 수정 필요시 변경
                      : require("@/src/assets/img/heart_empty.png")
                  }
                  className="w-[24.88px] h-[24.88px]"
                  style={{ tintColor: "#4A5086" }}
                  resizeMode="contain"
                />
              </TouchableOpacity>

              {/* 행성에 담기 (PlanetPress) */}
              <TouchableOpacity onPress={onPlanetPress} activeOpacity={0.7}>
                <Image
                  // 임시: Send 아이콘 (필요 시 starball.png 등으로 교체 고려)
                  source={require("@/src/assets/memo/Send.png")}
                  className="w-[24.88px] h-[24.88px]"
                  resizeMode="contain"
                  style={{ tintColor: "#4A5086" }}
                />
              </TouchableOpacity>

              {/* 친구에게 보내기 (SendPress) */}
              <TouchableOpacity
                onPress={onSendPress}
                activeOpacity={0.7}
                disabled={!onSendPress}
                style={{ opacity: onSendPress ? 1 : 0.35 }}
              >
                <Image
                  source={require("@/src/assets/memo/Send.png")}
                  className="w-[24.88px] h-[24.88px]"
                  resizeMode="contain"
                  style={{ tintColor: "#4A5086" }}
                />
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
      </ImageBackground>
    </View>
  );
};

// React.memo로 감싸서 export
export default React.memo(MemoCard);
