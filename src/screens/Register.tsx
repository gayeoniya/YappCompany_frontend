import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";

export default function Register() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const route = useRoute<RouteProp<RootStackParamList, "Register">>();
  const registrationToken = route.params?.registrationToken;

  const [nickname, setNickname] = useState("");
  const [userId, setUserId] = useState("");
  const [intro, setIntro] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);

  const isDisabled = !nickname || !userId || loading;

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

  // 완료 버튼 핸들러
  const handleRegister = async () => {
    setLoading(true);
    try {
      const formData = new FormData();

      // 1. 텍스트 데이터 추가 (API 명세서 기준 필드명 확인)
      // registration_token은 로그인 단계에서 받아온 토큰이 필요할 수 있습니다.
      // 현재는 명세서에 맞춰 구성합니다.
      formData.append("registration_token", String(registrationToken || ""));
      formData.append("user_ID", userId);
      formData.append("user_name", nickname);
      formData.append("intro", intro);

      // 2. 이미지 데이터 추가 (있는 경우만)
      if (profileImage) {
        const filename = profileImage.split("/").pop();
        const match = /\.(\w+)$/.exec(filename || "");
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        formData.append("file", {
          uri: profileImage,
          name: filename,
          type: type,
        } as any);
      } else {
      }

      // 3. API 호출
      const response = await fetch("http://43.201.98.107:8000/auth/register", {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      });

      if (response.status === 200) {
        console.log("성공", "회원가입이 완료되었습니다.");
        navigation.replace("Main"); // 성공 시 메인으로 이동
      } else {
        const errorData = await response.json();
        console.log("서버 응답 에러 전체:", JSON.stringify(errorData, null, 2));
        const errorMessage =
          typeof errorData.detail === "string"
            ? errorData.detail
            : errorData.detail?.[0]?.msg || "회원가입 중 오류가 발생했습니다.";

        Alert.alert("실패", errorMessage);
      }
    } catch (error) {
      console.error("Register Error:", error);
      console.log("오류", "서버와 통신할 수 없습니다.");
    } finally {
      setLoading(false);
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
          source={require("@/src/assets/img/go_back.png")}
          className="w-6 h-6"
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
        onPress={handleRegister}
        className={`h-14 rounded-xl items-center justify-center ${
          isDisabled ? "bg-gray-300" : "bg-[#5B5F9D]"
        }`}
      >
        <Text className="text-white text-[16px] font-semibold">완료</Text>
      </TouchableOpacity>
    </View>
  );
}
