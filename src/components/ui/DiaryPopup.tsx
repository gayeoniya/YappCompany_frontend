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

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const MODAL_WIDTH = SCREEN_WIDTH * 0.85;
const IMAGE_ASPECT_RATIO = 330 / 467;

export interface DiaryData {
  date: string;
  time: string;
  content: string;
  from?: string; 
  diaryImage?: any; 
}

interface DiaryModalProps {
  isVisible: boolean;
  onClose: () => void;
  data: DiaryData | null;
  isReceived?: boolean; 
}

export default function DiaryModal({
  isVisible,
  onClose,
  data,
  isReceived = false,
}: DiaryModalProps) {
  const [isBgLoaded, setIsBgLoaded] = useState(false);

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
            source={require("@/src/assets/img/설렘+웃낌.png")}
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

            {/* 3. 본문 영역 (텍스트 + 이미지) */}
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

            {/* 4. 푸터: 받은 일기일 때만 FROM 표시 */}
            {isReceived && data.from && (
              <View className="absolute bottom-[5%] right-[7%]">
                <Text className="text-[15px] font-semibold text-[#111]">
                  FROM. {data.from}
                </Text>
              </View>
            )}
          </ImageBackground>
        </View>
      </View>
    </Modal>
  );
}
