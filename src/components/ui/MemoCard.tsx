import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
  Animated,
} from "react-native";
import {
  AddPlanetIcon,
  HeartEmptyIcon,
  HeartFullIcon,
  SendIcon,
  TrashIcon,
} from "@/src/components/icons";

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

const getMemoImage = (id: number) => {
  return MEMO_BG_IMAGES[id] || MEMO_BG_IMAGES[0];
};

// ------------------------------------------------------------------
// 2. Props 정의
// ------------------------------------------------------------------
interface MemoCardProps {
  // 데이터
  emotion: number;
  content: string;
  photo_url?: string;
  created_at: string;
  isLiked?: boolean;

  // 스타일
  className?: string;

  // Footer 제어
  customFooter?: React.ReactNode; // 커스텀 푸터 추가

  // 개별 버튼 숨김 옵션 (기본값: true)
  showHeart?: boolean;
  showPlanet?: boolean;
  showSend?: boolean;
  showTrash?: boolean;

  // 기능 핸들러
  onHeartPress?: () => void;
  onPlanetPress?: () => void;
  onSendPress?: () => void;
  onDeletePress?: () => void;
}

// ------------------------------------------------------------------
// 3. 컴포넌트 구현
// ------------------------------------------------------------------
export default function MemoCard({
  emotion,
  content,
  photo_url,
  created_at,
  isLiked: initialLiked = false,
  className,
  customFooter,
  showHeart = true,
  showPlanet = true,
  showSend = true,
  showTrash = true,
  onHeartPress,
  onPlanetPress,
  onSendPress,
  onDeletePress,
}: MemoCardProps) {
  const [isLiked, setIsLiked] = useState(initialLiked);
  const contentOpacity = useRef(new Animated.Value(0)).current;

  // Props 변경 시 내부 상태 동기화
  useEffect(() => {
    setIsLiked(initialLiked);
  }, [initialLiked]);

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
    });
    return { topDate: `${y}. ${m}. ${d}. ${day}`, topTime: time };
  }, [created_at]);

  const handleHeartToggle = () => {
    const next = !isLiked;
    setIsLiked(next);
    onHeartPress?.();
  };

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
    >
      <ImageBackground
        source={getMemoImage(emotion)}
        className="flex-1 w-full h-full relative"
        resizeMode="stretch"
        onLoadEnd={handleImageLoadEnd}
      >
        <Animated.View style={{ flex: 1, opacity: contentOpacity }}>
          {/* 상단 날짜 */}
          <View className="absolute top-[3%] left-[7%] flex-row items-end z-10">
            <Text className="text-lg font-medium text-[#252831]">
              {topDate}{" "}
              <Text className="text-xs text-[#252831]">{topTime}</Text>
            </Text>
          </View>

          {/* 본문 (스크롤) */}
          <View
            className="absolute self-center"
            style={{ width: "66.7%", height: "64.6%", top: "17.7%" }}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 10 }}
            >
              <Text className="text-base text-[#252831] leading-6 mb-4 font-[Pretendard-Regular]">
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

          {/* 하단 액션 버튼 (Footer) */}
          {customFooter ? (
            <View className="absolute bottom-[3.4%] w-full items-center justify-center">
              {customFooter}
            </View>
          ) : (
            <View className="absolute bottom-[3%] w-full flex-row items-center justify-center gap-x-5">
              {/* 1. 하트 */}
              {showHeart && (
                <TouchableOpacity
                  onPress={handleHeartToggle}
                  activeOpacity={0.7}
                >
                  {isLiked ? <HeartFullIcon /> : <HeartEmptyIcon />}
                </TouchableOpacity>
              )}

              {/* 2. 행성 담기 */}
              {showPlanet && (
                <TouchableOpacity onPress={onPlanetPress} activeOpacity={0.7}>
                  <AddPlanetIcon size={35} />
                </TouchableOpacity>
              )}

              {/* 3. 친구에게 보내기 */}
              {showSend && (
                <TouchableOpacity
                  onPress={onSendPress}
                  activeOpacity={0.7}
                  disabled={!onSendPress}
                  style={{ opacity: onSendPress ? 1 : 0.5 }}
                >
                  <SendIcon size={25} />
                </TouchableOpacity>
              )}

              {/* 4. 삭제 */}
              {showTrash && (
                <TouchableOpacity onPress={onDeletePress} activeOpacity={0.7}>
                  <TrashIcon size={25} />
                </TouchableOpacity>
              )}
            </View>
          )}
        </Animated.View>
      </ImageBackground>
    </View>
  );
}
