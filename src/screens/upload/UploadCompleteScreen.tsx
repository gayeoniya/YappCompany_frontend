import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, BackHandler } from "react-native";
import { useNavigation } from "@react-navigation/native";
import MemoCard from "@/src/components/memo";
import { SafeAreaView } from "react-native-safe-area-context";

export default function UploadCompleteScreen() {
  const navigation = useNavigation();

  const handleClose = () => {
    navigation.getParent()?.goBack();
  };

  useEffect(() => {
    const backAction = () => {
      handleClose();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);

  // 임시 데이터
  const memoryData = {
    emotion: 0,
    emotionLabel: "기쁨",
    content: "와 진짜 오늘 농구 찢었따ㅏ 던지기만 하면 3점슛이 들어가네 ㅋㅋ",
    photo_url:
      "https://cdn.royalcanin-weshare-online.io/uD_H93oBRYZmsWpcK7dZ/v5/bp-lot-1-shiba-couleur-human",
    created_at: new Date().toISOString(),
  };

  return (
    // justify-between으로 상/중/하 요소를 균등 배치
    <SafeAreaView
      edges={["top", "bottom"]}
      className="flex-1 bg-white px-6 justify-between"
    >
      {/* 1. 상단 텍스트 영역 (높이의 약 15~20% 차지하도록 자연스럽게 배치) */}
      <View className="items-center pt-10">
        <Text className="text-2xl font-bold text-[#4A5086] text-center">
          이 찰나에서 느껴진 감정은{"\n"}
          <Text className="text-[#A29AE8]">{`'${memoryData.emotionLabel}'`}</Text>
          이에요.
        </Text>

        <TouchableOpacity className="mt-3 py-2">
          <Text className="text-2sm text-[#989898] underline">
            이 감정이 맞지 않나요?
          </Text>
        </TouchableOpacity>
      </View>

      {/* 2. 중앙 메모지 영역 (남은 공간을 유연하게 차지하며 중앙 정렬) */}
      <View className="flex-1 justify-center items-center w-full">
        {/* w-full: 부모 패딩(px-6) 안에서 가득 차게 
           aspect-[0.8]: 메모지 비율 유지 (4:5 비율)
           shadow-lg: 입체감 추가 (선택사항)
        */}
        <View className="w-full -mt-4">
          <MemoCard
            emotion={memoryData.emotion}
            content={memoryData.content}
            photo_url={memoryData.photo_url}
            created_at={memoryData.created_at}
          />
        </View>
      </View>

      {/* 3. 하단 확인 버튼 */}
      <View className="pb-4">
        <TouchableOpacity
          onPress={handleClose}
          className="bg-[#A29AE8] w-full py-4 rounded-2xl items-center shadow-sm active:bg-[#9086e0]"
        >
          <Text className="text-white text-lg font-bold">확인</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
