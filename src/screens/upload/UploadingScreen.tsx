import React, { useEffect } from "react";
import { View, Text, ActivityIndicator, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { UploadStackParamList } from "./uploadTypes";

type Props = NativeStackScreenProps<UploadStackParamList, "Uploading">;

export default function UploadingScreen({ navigation, route }: Props) {
  const { text, image } = route.params;

  useEffect(() => {
    const uploadData = async () => {
      try {
        // == 여기에 실제 서버 API 호출 로직 작성 ==
        console.log("업로드 시작:", text, image);

        // (예시) 2초 지연 시뮬레이션
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // [성공 시]: 현재 화면(Uploading)을 Complete 화면으로 '교체'
        // 이렇게 하면 Complete에서 뒤로가기 했을 때 Uploading이 아닌 Input도 아닌 스택 종료 처리가 쉬워짐
        navigation.replace("Complete");
      } catch (error) {
        // [실패 시]: 알림 띄우고 이전 화면(Input)으로 복귀
        Alert.alert("업로드 실패", "다시 시도해주세요.", [
          { text: "확인", onPress: () => navigation.goBack() },
        ]);
      }
    };

    uploadData();
  }, []);

  return (
    <View className="flex-1 justify-center items-center bg-white">
      <ActivityIndicator size="large" color="#5F51E8" />
      <Text className="mt-4 text-gray-500 font-bold">
        기억을 저장하고 있어요...
      </Text>
    </View>
  );
}
