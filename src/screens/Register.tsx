import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
  Pressable,
} from "react-native";
import AntDesign from '@expo/vector-icons/AntDesign';
import * as ImagePicker from "expo-image-picker";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import api from "../api/api";
import { useAuth } from "../context/AuthProvider";
import { processFontWeight } from "react-native-reanimated/lib/typescript/css/native";

export default function Register() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { login } = useAuth();

  const route = useRoute<RouteProp<RootStackParamList, "Register">>();
  const registrationToken = route.params?.registrationToken;

  const initialEmail = route.params?.email || "";
  const initialProfileImg = route.params?.profileImg || null;

  const [nickname, setNickname] = useState("");
  const [userId, setUserId] = useState("");
  const [intro, setIntro] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(initialProfileImg);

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

      formData.append("registration_token", String(registrationToken || ""));
      formData.append("user_ID", userId);
      formData.append("user_name", nickname);
      formData.append("intro", intro);

      // 2. 이미지 데이터 추가 (있는 경우만)
      if (profileImage && profileImage !== initialProfileImg) {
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
      const response = await api.post("/auth/register", formData, {
        headers: {
          Accept: "application/json",
        },
        // transformRequest를 추가해서 Axios가 FormData를 건드리지 않게 합니다.
        transformRequest: (data, headers) => {
            return data;
        },
      });

      console.log("성공", "회원가입이 완료되었습니다.");
      await login(response.data.access_token);
    } catch (error: any) {
      console.error("Register Error:", error);

      // Axios 에러 메시지 추출
      const errorData = error.response?.data;
      const errorMessage =
        typeof errorData?.detail === "string"
          ? errorData.detail
          : errorData?.detail?.[0]?.msg || "회원가입 중 오류가 발생했습니다.";

      Alert.alert("실패", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    // 키보드 화면 가림 방지
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 bg-white">
        {/* 빈 배경 터치 시 키보드 내림 */}
        <Pressable 
          className="flex-1 px-6 pt-12 pb-10"
          onPress={Keyboard.dismiss}>
          <View className="flex-1 bg-white">
            {/* 뒤로가기 */}
            <TouchableOpacity onPress={() => navigation.navigate("Login")} className="w-10 h-10 justify-center">
              <Image source={require("@/src/assets/img/go_back.png")} className="w-6 h-6" resizeMode="contain" />
            </TouchableOpacity>

            {/* 로고 */}
            <View className="items-center mt-6 mb-10">
              <Image source={require("@/src/assets/img/logo_puple.png")} className="w-32 h-10" resizeMode="contain" />
            </View>
            {/* 스크롤 및 터치 유지 설정 */}
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={true}
            >
            {/* 프로필 이미지 */}
            {/*<Text className="text-[16px] font-semibold mb-2 text-center">프로필 사진</Text>*/}
            <TouchableOpacity
              onPress={pickImage}
              className=" rounded-xl h-28 items-center justify-center mb-8"
            >
              {profileImage ? (
                <Image source={{ uri: profileImage }} className="border-2 border-[#5B5F9D] w-24 h-24 rounded-full" />
              ) : (
                <View
                className="border-2 border-[#5B5F9D] w-24 h-24 rounded-full bg-gray-100 justify-center items-center"
                >
                <AntDesign name="camera" size={24} color="gray" />
                </View>
              )}
            </TouchableOpacity>
            {/* 닉네임 */}
            <Text className="text-[16px] font-semibold mb-2">닉네임을 설정해주세요</Text>
            <View
              className="border-2 border-[#5B5F9D] rounded-xl px-4 py-3 mb-6">
              <Text
              className="py-1"
              >닉네임</Text>
              <TextInput
                value={nickname}
                onChangeText={setNickname}
                placeholder="닉네임을 입력해주세요"
                />
            </View>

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


            {/* 완료 버튼 */}
            <TouchableOpacity
              disabled={isDisabled}
              onPress={handleRegister}
              className={`h-14 rounded-xl items-center justify-center ${isDisabled ? "bg-gray-300" : "bg-[#5B5F9D]"}`}
            >
              <Text className="text-white text-[16px] font-semibold">완료</Text>
            </TouchableOpacity>
          </ScrollView>
          </View>
        </Pressable>
    </KeyboardAvoidingView>
  );
}
