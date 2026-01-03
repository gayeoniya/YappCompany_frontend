import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, BackHandler } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

export default function UploadCompleteScreen() {
  const navigation = useNavigation();

  const handleClose = () => {
    // 현재 UploadNavigator의 부모(RootStack)를 찾아서 뒤로가기 -> 모달 닫힘
    navigation.getParent()?.goBack();
  };

  // 안드로이드 하드웨어 뒤로가기 버튼 처리
  useEffect(() => {
    const backAction = () => {
      handleClose();
      return true; // 기본 동작 막음
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);

  return (
    <View className="flex-1 justify-center items-center bg-white">
      <Ionicons name="checkmark-circle" size={80} color="#5F51E8" />
      <Text className="text-xl font-bold mt-4 text-[#4A5086]">
        업로드 완료!
      </Text>
      <Text className="text-gray-400 mt-2">소중한 기억이 저장되었습니다.</Text>

      <TouchableOpacity
        onPress={handleClose}
        className="mt-10 bg-[#5F51E8] px-8 py-3 rounded-full"
      >
        <Text className="text-white font-bold text-lg">확인</Text>
      </TouchableOpacity>
    </View>
  );
}
