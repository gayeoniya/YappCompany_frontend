import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { useProfile } from "../../context/ProfileContext";
import CustomHeader from "../../components/ui/CustomHeader";
import { LeftArrowIcon } from "../../components/icons";
import { useAuth } from "@/src/context/AuthProvider";
import api from "@/src/api/api";

export default function ChangeProfileScreen() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const { userInfo, updateUserInfo } = useAuth();
  const [profileImage, setProfileImage] = useState<string | null>(
    userInfo?.profile_img || null
  );
  const [nickname, setNickname] = useState(userInfo?.user_name || "");
  const [intro, setIntro] = useState(userInfo?.intro || "");
  const userId = userInfo?.user_ID || "정보 없음";

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("권한 필요", "사진 접근 권한이 필요해요.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const handleUpdateProfile = async () => {
    if (!nickname.trim()) {
      Alert.alert("알림", "닉네임은 필수입니다.");
      return;
    }

    setLoading(true);
    try {
      // -------------------------------------------------------------
      // 1. 사진이 변경되었는지 확인 (file:// 로 시작하는지)
      // -------------------------------------------------------------
      if (profileImage && profileImage.startsWith("file://")) {
        console.log("새 이미지 감지 -> 업로드 시작");
        
        const formData = new FormData();
        
        // React Native에서 파일 보낼 때의 약속된 포맷
        formData.append("file", {
          uri: profileImage,
          name: "profile_image.jpg", // 파일명 (확장자 중요)
          type: "image/jpeg",        // MIME 타입 (중요)
        } as any); // TypeScript 에러 방지용 as any

        // 사진 전용 업로드 API 호출 (POST /auth/profile/image)
        await api.post("/auth/profile/image", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        
        console.log("이미지 업로드 완료");
      }

      // -------------------------------------------------------------
      // 2. 텍스트 정보 수정 (닉네임, 소개글)
      // -------------------------------------------------------------
      const requestBody = {
        user_name: nickname,
        intro: intro,
      };

      console.log("텍스트 정보 수정 요청");
      const response = await api.patch("/auth/profile/me", requestBody);

      if (response.status === 200) {
        await updateUserInfo(); // 유저 정보 갱신 (서버에서 바뀐 GCS 주소 받아옴)
        // Alert.alert("성공", "프로필이 수정되었습니다.");
        navigation.goBack();
      }
    } catch (error: any) {
      console.error("프로필 수정 에러:", error.response?.data || error.message);
      Alert.alert("실패", "프로필 수정 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <CustomHeader
        left={<LeftArrowIcon size={23} />}
        title={"프로필 수정"}
        onLeftPress={() => navigation.goBack()}
        right={
          <Text className="text-lg text-[#4A5086] font-semibold">저장</Text>
        }
        onRightPress={handleUpdateProfile}
      />

      <View className="items-center mt-8">
        <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
          <View className="w-28 h-28 rounded-full bg-gray-200 items-center justify-center overflow-hidden">
            {profileImage ? (
              <Image
                source={{ uri: profileImage }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <Image
                source={require("@/src/assets/img/noneprofile.png")}
                className="w-full h-full"
                resizeMode="cover"
              />
            )}
          </View>
        </TouchableOpacity>
      </View>

      <View className="px-6 mt-10">
        <Text className="mb-2 text-[#4A5086] font-medium">닉네임</Text>
        <TextInput
          value={nickname}
          onChangeText={setNickname}
          className="border border-[#A9A3F5] rounded-lg px-4 py-3 mb-6"
        />

        <Text className="mb-2 text-[#4A5086] font-medium">한 줄 소개</Text>
        <TextInput
          value={intro}
          onChangeText={setIntro}
          placeholder="자기소개를 입력해주세요"
          className="border border-[#A9A3F5] rounded-lg px-4 py-3 mb-6"
        />

        <Text className="mb-2 text-gray-400 font-medium">
          사용자 ID (변경 불가)
        </Text>
        <TextInput
          value={userId}
          editable={false}
          className="border border-gray-300 rounded-lg px-4 py-3 mb-6 text-gray-400 bg-gray-50"
        />
      </View>
    </SafeAreaView>
  );
}
