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
import { TrashIcon } from "@/src/components/icons"; // ✅ TrashIcon Import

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
// 2. Props 정의 (기능 위임 구조)
// ------------------------------------------------------------------
interface MemoCardProps {
  // 데이터
  emotion: number;
  content: string;
  photo_url?: string;
  created_at: string;
  isLiked?: boolean; // 하트 상태도 외부에서 제어 가능하도록 (선택)

  // 스타일/설정
  className?: string;

  // Footer 제어 (개별 숨김 옵션)
  showHeart?: boolean;
  showPlanet?: boolean;
  showSend?: boolean;
  showTrash?: boolean;

  // 기능 (상위 컴포넌트에서 주입)
  onHeartPress?: () => void;
  onPlanetPress?: () => void;
  onSendPress?: () => void;
  onDeletePress?: () => void;
}

// ------------------------------------------------------------------
// 3. 컴포넌트 구현
// ------------------------------------------------------------------
const MemoCard = ({
  emotion,
  content,
  photo_url,
  created_at,
  isLiked: initialLiked = false, // 외부에서 안 주면 내부 state 사용
  className,

  // 기본값: 모든 버튼 보임
  showHeart = true,
  showPlanet = true,
  showSend = true,
  showTrash = true,

  onHeartPress,
  onPlanetPress,
  onSendPress,
  onDeletePress,
}: MemoCardProps) => {
  // 내부적 하트 상태 (낙관적 업데이트용)
  const [isLiked, setIsLiked] = useState(initialLiked);

  // Props로 상태가 바뀌면 동기화
  useEffect(() => {
    setIsLiked(initialLiked);
  }, [initialLiked]);

  const contentOpacity = useRef(new Animated.Value(0)).current;

  // 날짜 포맷팅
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
    onHeartPress?.(); // 상위에 알림 (API 호출 등은 상위에서)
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
      // 그림자 옵션 일단 제거
      // style={{
      //   shadowColor: "#000",
      //   shadowOffset: { width: 2, height: 4 },
      //   shadowOpacity: 0.19,
      //   shadowRadius: 6,
      //   elevation: 5,
      // }}
    >
      <ImageBackground
        source={getMemoImage(emotion)}
        className="flex-1 w-full h-full relative"
        resizeMode="stretch"
        onLoadEnd={handleImageLoadEnd}
      >
        <Animated.View style={{ flex: 1, opacity: contentOpacity }}>
          {/* 상단 날짜 */}
          <View className="absolute top-[4%] left-[10%] flex-row items-end z-10">
            <Text className="text-base font-normal text-[#4A5086]">
              {topDate} <Text className="text-xs opacity-70">{topTime}</Text>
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

          {/* 하단 액션 버튼 (Footer) */}
          <View className="absolute bottom-[3%] w-full flex-row items-center justify-center gap-x-6">
            {/* 1. 하트 */}
            {showHeart && (
              <TouchableOpacity onPress={handleHeartToggle} activeOpacity={0.7}>
                <Image
                  source={
                    isLiked
                      ? require("@/src/assets/memo/HeartFilled.png")
                      : require("@/src/assets/memo/Heart.png")
                  }
                  className="w-[26px] h-[26px]"
                  style={{ tintColor: "#4A5086" }}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            )}

            {/* 2. 행성 담기 */}
            {showPlanet && (
              <TouchableOpacity onPress={onPlanetPress} activeOpacity={0.7}>
                <Image
                  // 임시: Send 아이콘 (추후 행성 아이콘으로 교체 권장)
                  source={require("@/src/assets/img/plus_planet.png")}
                  className="w-[28px] h-[28px]"
                  resizeMode="contain"
                />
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
                <Image
                  source={require("@/src/assets/memo/Send.png")}
                  className="w-[26px] h-[26px]"
                  resizeMode="contain"
                  style={{ tintColor: "#4A5086" }}
                />
              </TouchableOpacity>
            )}

            {/* 4. 삭제 (TrashIcon 컴포넌트 사용) */}
            {showTrash && (
              <TouchableOpacity onPress={onDeletePress} activeOpacity={0.7}>
                <TrashIcon size={24} color="#4A5086" />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      </ImageBackground>
    </View>
  );
};

export default React.memo(MemoCard);
