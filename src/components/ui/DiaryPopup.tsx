import React, { useState } from "react";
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

import { MEMO_IMAGES } from "@/src/constants/memo";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const MODAL_WIDTH = SCREEN_WIDTH * 0.85;
const IMAGE_ASPECT_RATIO = 330 / 467;

export interface DiaryData {
  id: number | string;
  date: string;
  time: string;
  content: string;
  emotion?: string;
  from?: string;
  diaryImage?: any;
  isFavorite?: boolean;
  photoUrl?: string | null;
}

interface DiaryPopupProps {
  isVisible: boolean;
  onClose: () => void;
  data: DiaryData | null;
  isReceived?: boolean; // 받은 일기인지 여부
  onDelete?: (id: number | string) => void;
  onFavorite?: (id: number | string) => void;
  onSend?: (id: number | string) => void;
  hideDelete?: boolean;
}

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

  if (!data) return null;

  const handleClose = () => {
    setIsBgLoaded(false);
    onClose();
  };

  const memoKey = data.emotion ?? "default";
  const memoBg = MEMO_IMAGES[memoKey] ?? MEMO_IMAGES["default"];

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
            source={memoBg}
            resizeMode="stretch"
            className="w-full h-full"
            onLoadEnd={() => setIsBgLoaded(true)}
          >
            {/* 1. 날짜 및 시간 헤더 */}
            <View className="absolute top-[4%] left-[7%] flex-row items-baseline gap-2">
              <Text className="text-[16px] font-semibold text-[#111]">
                {data.date}
              </Text>
              <Text className="text-[11px] font-semibold text-[#222]">
                {data.time}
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

                {data.photoUrl && (
              <View className="mt-4 w-full rounded-2xl overflow-hidden">
                <Image
                  source={{ uri: data.photoUrl }}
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

            {/* 4. 푸터 영역 (조건부 렌더링) */}
            <View className="absolute bottom-[5%] left-[7%] right-[7%] items-center">
              {isReceived ? (
                /* 친구 일기일 경우: 기존 우측 하단 FROM 표시 */
                <View className="w-full items-end">
                  <Text className="text-[15px] font-semibold text-[#111]">
                    FROM. {data.from}
                  </Text>
                </View>
              ) : (
                /* 내 일기일 경우: 중앙 정렬된 아이콘 버튼 그룹 */
                <View className="flex-row items-center justify-center gap-x-8">
                  <TouchableOpacity onPress={() => onFavorite?.(data.id)}>
                    <Image
                      source={
                        // 디폴트 섬(planetId === 1)에서 보고 있다면 항상 채워진 하트 혹은
                        // 현재 데이터의 isFavorite 상태에 따라 결정
                        data.isFavorite
                          ? require("@/src/assets/img/heart_fill.png")
                          : require("@/src/assets/img/heart_empty.png")
                      }
                      style={{ width: 24, height: 24 }}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>

                  {!hideDelete && ( <TouchableOpacity onPress={() => onDelete?.(data.id)}>
                    <Image
                      source={require("@/src/assets/img/diary_trash.png")}
                      style={{ width: 24, height: 24 }}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                  )}

                  <TouchableOpacity onPress={() => onSend?.(data.id)}>
                    <Image
                      source={require("@/src/assets/img/send.png")}
                      style={{ width: 24, height: 24 }}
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