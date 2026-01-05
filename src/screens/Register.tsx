import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Image } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";

export default function Register() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [nickname, setNickname] = useState("");
  const [userId, setUserId] = useState("");
  const [intro, setIntro] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);

  const isDisabled = !nickname || !userId;

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  return (
    <View className="flex-1 bg-white px-6 pt-12">
      {/* 뒤로가기 */}
      <TouchableOpacity
        onPress={() => navigation.navigate("Login")}
        className="w-10 h-10 justify-center"
      >
        <Image
          source={require("@/src/assets/img/go_back.png")} // 직접 경로 입력 시
          // 또는 위에서 import한 변수 사용 시: source={BackIcon}
          className="w-6 h-6" // 이미지 크기 조절
          resizeMode="contain"
        />
      </TouchableOpacity>

      {/* 로고 */}
      <View className="items-center mt-6 mb-10">
        <Image
          source={require("@/src/assets/img/logo_puple.png")}
          className="w-32 h-10"
          resizeMode="contain"
        />
      </View>

      {/* 닉네임 */}
      <Text className="text-[16px] font-semibold mb-2">
        닉네임을 설정해주세요
      </Text>
      <TextInput
        value={nickname}
        onChangeText={setNickname}
        placeholder="닉네임을 입력해주세요"
        className="border-2 border-[#5B5F9D] rounded-xl px-4 py-3 mb-6"
      />

      {/* ID */}
      <Text className="text-[16px] font-semibold mb-2">ID를 설정해주세요</Text>
      <TextInput
        value={userId}
        onChangeText={setUserId}
        placeholder="ID를 입력해주세요"
        className="border-2 border-[#C8C9E8] rounded-xl px-4 py-3 mb-6"
      />

      {/* 자기소개 */}
      <Text className="text-[16px] font-semibold mb-2">자기소개</Text>
      <TextInput
        value={intro}
        onChangeText={setIntro}
        placeholder="자기소개를 입력해주세요"
        multiline
        numberOfLines={4}
        textAlignVertical="top"
        className="border-2 border-[#C8C9E8] rounded-xl px-4 py-3 mb-6 h-28"
      />

      {/* 프로필 이미지 */}
      <Text className="text-[16px] font-semibold mb-2">프로필 사진</Text>
      <TouchableOpacity
        onPress={pickImage}
        className="border-2 border-dashed border-[#C8C9E8] rounded-xl h-28 items-center justify-center mb-8"
      >
        {profileImage ? (
          <Image
            source={{ uri: profileImage }}
            className="w-24 h-24 rounded-full"
          />
        ) : (
          <Text className="text-gray-400">사진을 선택해주세요</Text>
        )}
      </TouchableOpacity>

      {/* 완료 버튼 */}
      <TouchableOpacity
        disabled={isDisabled}
        className={`h-14 rounded-xl items-center justify-center ${
          isDisabled ? "bg-gray-300" : "bg-[#5B5F9D]"
        }`}
      >
        <Text className="text-white text-[16px] font-semibold">완료</Text>
      </TouchableOpacity>
    </View>
  );
}
