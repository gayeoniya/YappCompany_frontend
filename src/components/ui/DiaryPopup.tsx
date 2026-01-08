import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Modal,
  Pressable,
  ImageBackground,
  ScrollView,
  Dimensions,
} from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const MODAL_WIDTH = SCREEN_WIDTH * 0.85;
const IMAGE_ASPECT_RATIO = 330 / 467;

// --- 데이터 타입 정의 ---
export interface DiaryData {
  id: number | string;
  date: string; // ISO string (e.g., "2023-10-27T10:20:00Z")
  content: string;
  emotion: number; // 감정 ID (0~27)
  time?: string;
  from?: string;
  diaryImage?: any;
  isFavorite?: boolean;
}

interface DiaryPopupProps {
  isVisible: boolean;
  onClose: () => void;
  data: DiaryData | null;
  isReceived?: boolean;
  onDelete?: (id: number | string) => void;
  onFavorite?: (id: number | string) => void;
  onSend?: (id: number | string) => void;
  hideDelete?: boolean;
}

// --- 유틸리티 함수 ---

/** 1. 날짜 및 시간 포맷팅 */
const formatDate = (dateStr: string) => {
  if (!dateStr) return { topDate: "", topTime: "" };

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

  return {
    topDate: `${y}. ${m}. ${d}. ${day}`,
    topTime: time,
  };
};

/** 2. 감정 ID에 따른 배경 이미지 매핑 */
const getMemoImage = (id: number) => {
  const memoImages: { [key: number]: any } = {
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
  return memoImages[id] || memoImages[0];
};

export default function DiaryPopup({
  isVisible,
  onClose,
  data,
  isReceived = false,
  onDelete,
  onFavorite,
  onSend,
  hideDelete = false,
}: DiaryPopupProps) {
  const [isBgLoaded, setIsBgLoaded] = useState(false);

  // 데이터 변경 시에만 계산되도록 useMemo 활용
  const { topDate, topTime, backgroundImage } = useMemo(() => {
    if (!data) return { topDate: "", topTime: "", backgroundImage: null };

    const imgId = typeof data.emotion === "number" ? data.emotion : 0;

    return {
      ...formatDate(data.date),
      backgroundImage: getMemoImage(imgId),
    };
  }, [data]);

  if (!data) return null;

  const handleClose = () => {
    setIsBgLoaded(false);
    onClose();
  };

  return (
    <Modal
      animationType="fade"
      transparent
      visible={isVisible}
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-black/35 justify-center items-center px-6">
        <Pressable className="absolute inset-0" onPress={handleClose} />

        <View
          style={{
            opacity: isBgLoaded ? 1 : 0,
            width: MODAL_WIDTH,
            aspectRatio: IMAGE_ASPECT_RATIO,
          }}
        >
          <ImageBackground
            source={backgroundImage}
            resizeMode="stretch"
            className="w-full h-full"
            onLoadEnd={() => setIsBgLoaded(true)}
          >
            {/* 1. 날짜 및 시간 헤더 */}
            <View className="absolute top-[4.5%] left-[8%] flex-row items-baseline gap-2">
              <Text className="text-[14px] font-bold text-[#111]">
                {topDate}
              </Text>
              <Text className="text-[10px] font-medium text-[#444]">
                {topTime}
              </Text>
            </View>

            {/* 2. 닫기 버튼 */}
            <TouchableOpacity
              onPress={handleClose}
              className="absolute top-[3%] right-[5%] w-10 h-10 items-center justify-center"
            >
              <Image
                source={require("@/src/assets/img/cancel.png")}
                style={{ width: "60%", height: "60%" }}
                resizeMode="contain"
              />
            </TouchableOpacity>

            {/* 3. 본문 영역 */}
            <View className="absolute top-[18%] left-[16%] right-[16%] bottom-[16%]">
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text className="text-[14px] text-[#111] leading-[24px]">
                  {data.content}
                </Text>

                {data.diaryImage && (
                  <View className="mt-4 w-full rounded-2xl overflow-hidden">
                    <Image
                      source={data.diaryImage}
                      style={{
                        width: "100%",
                        height: undefined,
                        aspectRatio: 4 / 3,
                      }}
                      resizeMode="cover"
                    />
                  </View>
                )}
              </ScrollView>
            </View>

            {/* 4. 푸터 영역 */}
            <View className="absolute bottom-[5.5%] left-[7%] right-[7%] items-center">
              {isReceived ? (
                /* 받은 일기: FROM 표시 */
                <View className="w-full items-end pr-4">
                  <Text className="text-[14px] font-bold text-[#111]">
                    FROM. {data.from}
                  </Text>
                </View>
              ) : (
                /* 내 일기: 액션 버튼 그룹 */
                <View className="flex-row items-center justify-center gap-x-8">
                  <TouchableOpacity onPress={() => onFavorite?.(data.id)}>
                    <Image
                      source={
                        data.isFavorite
                          ? require("@/src/assets/img/heart_fill.png")
                          : require("@/src/assets/img/heart_empty.png")
                      }
                      style={{ width: 22, height: 22 }}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>

                  {!hideDelete && (
                    <TouchableOpacity onPress={() => onDelete?.(data.id)}>
                      <Image
                        source={require("@/src/assets/img/diary_trash.png")}
                        style={{ width: 22, height: 22 }}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity onPress={() => onSend?.(data.id)}>
                    <Image
                      source={require("@/src/assets/img/send.png")}
                      style={{ width: 22, height: 22 }}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </ImageBackground>
        </View>
      </View>
    </Modal>
  );
}