import React, { useEffect, useRef } from "react";
import { View, Text, ActivityIndicator, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { UploadStackParamList } from "./uploadTypes";
import { geminiEmotion } from "@/src/api/gemini";

type Props = NativeStackScreenProps<UploadStackParamList, "Uploading">;

export default function UploadingScreen({ navigation, route }: Props) {
  const { text, image } = route.params;

  // 개발모드(StrictMode)에서 useEffect 2번 도는 것 방지
  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;

    const run = async () => {
      try {
        console.log("감정분석 시작:", text);

        // 1) 감정분류 라우터 호출 (POST /gemini/emotion, body: { content: text })
        const { emotion_code, emotion_labels } = await geminiEmotion(text);

        console.log("감정분석 완료:", emotion_code, emotion_labels);

        // 2) 최종 화면으로 text + image + emotion 모두 전달
        navigation.replace("Complete", {
          text,
          image,
          emotion_code,
          emotion_labels,
        });
      } catch (error: any) {
        console.log("감정분석 실패:", error?.response?.data ?? error);

        Alert.alert(
          "업로드 실패",
          "감정 분석에 실패했습니다. 다시 시도해주세요.",
          [{ text: "확인", onPress: () => navigation.goBack() }]
        );
      }
    };

    run();
  }, [navigation, text, image]);

  return (
    <View className="flex-1 justify-center items-center bg-white">
      <ActivityIndicator size="large" color="#5F51E8" />
      <Text className="mt-4 text-gray-500 font-bold">
        기억을 저장하고 있어요...
      </Text>
    </View>
  );
}
