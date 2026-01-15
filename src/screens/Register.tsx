// src/screens/Register.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Keyboard,
  Pressable,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { RootStackParamList } from "../navigation/types";
import api from "../api/api";
import { useAuth } from "../context/AuthProvider";
import "@/global.css";

// ✅ 라이브러리 import
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Toast from "react-native-toast-message"; // Toast 추가

// Components & Icons
import CustomHeader from "../components/ui/CustomHeader";
import ProfileImagePickerModal from "../components/ui/ProfileImagePickerModal"; // 분리된 모달 import
import { LeftArrowIcon } from "../components/icons";
import Ionicons from "@expo/vector-icons/Ionicons";

// ✅ Type Definition: 업로드할 이미지 파일 타입 정의
interface UploadFile {
  uri: string;
  name: string;
  type: string;
}

export default function Register() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { login } = useAuth();
  const route = useRoute<RouteProp<RootStackParamList, "Register">>();

  const registrationToken = route.params?.registrationToken;
  const initialProfileImg = route.params?.profileImg || null;

  // --- 상태 관리 ---
  const [nickname, setNickname] = useState("");
  const [userId, setUserId] = useState("");
  const [intro, setIntro] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(
    initialProfileImg
  );

  const [modalVisible, setModalVisible] = useState(false);

  // Focus 상태
  const [isNicknameFocused, setIsNicknameFocused] = useState(false);
  const [isUserIdFocused, setIsUserIdFocused] = useState(false);
  const [isIntroFocused, setIsIntroFocused] = useState(false);

  const [userIdError, setUserIdError] = useState<
    null | "short" | "duplicate" | "invalid_format"
  >(null);
  const [isCheckingId, setIsCheckingId] = useState(false);
  const [loading, setLoading] = useState(false);

  const isDisabled =
    !nickname || !userId || loading || userIdError !== null || isCheckingId;

  // --- 모달 로직 ---
  const openModal = () => setModalVisible(true);
  const closeModal = () => setModalVisible(false);

  // --- 이미지 로직 ---
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
      closeModal();
    }
  };

  const resetProfileImage = () => {
    setProfileImage(null);
    closeModal();
  };

  const handleProfileImagePress = () => {
    if (profileImage) openModal();
    else pickImage();
  };

  // --- ID 유효성 검사 ---
  const checkUserId = async (id: string) => {
    if (id.length < 3) {
      setUserIdError("short");
      return;
    }
    const regex = /^[a-zA-Z0-9_]+$/;
    if (!regex.test(id)) {
      setUserIdError("invalid_format");
      return;
    }

    setIsCheckingId(true);
    try {
      const response = await api.get("/auth/check-id", {
        params: { user_ID: id },
      });
      if (response.data.isAvailable) setUserIdError(null);
      else setUserIdError("duplicate");
    } catch (error) {
      setUserIdError("duplicate");
    } finally {
      setIsCheckingId(false);
    }
  };

  // --- 회원가입 ---
  const handleRegister = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("registration_token", String(registrationToken || ""));
      formData.append("user_ID", userId);
      formData.append("user_name", nickname);
      formData.append("intro", intro);

      if (profileImage && profileImage !== initialProfileImg) {
        const filename = profileImage.split("/").pop();
        const match = /\.(\w+)$/.exec(filename || "");
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        // ✅ Type Safety: 타입 단언을 사용하여 안전하게 formData에 추가
        const fileData: UploadFile = {
          uri: profileImage,
          name: filename || "profile.jpg",
          type: type,
        };
        formData.append("file", fileData as unknown as Blob);
      }

      const response = await api.post("/auth/register", formData, {
        headers: { Accept: "application/json" },
        transformRequest: (data) => data,
      });

      // ✅ 성공 시 토스트 메시지
      Toast.show({
        type: "success",
        text1: "회원가입 완료! 🎉",
        text2: "환영합니다! 로그인을 진행해주세요.",
        position: "bottom",
        visibilityTime: 2000,
      });

      // 잠시 대기 후 이동
      setTimeout(async () => {
        await login(response.data.access_token);
      }, 1000);
    } catch (error: any) {
      const errorData = error.response?.data;
      const errorMessage = errorData?.detail || "오류가 발생했습니다.";

      // ✅ 에러 시 토스트 메시지
      Toast.show({
        type: "error",
        text1: "회원가입 실패",
        text2:
          typeof errorMessage === "string"
            ? errorMessage
            : "다시 시도해주세요.",
        position: "bottom",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <CustomHeader
        left={<LeftArrowIcon />}
        onLeftPress={() => {
          if (navigation.canGoBack()) navigation.goBack();
          else navigation.navigate("Login");
        }}
        title={
          <Image
            source={require("@/src/assets/img/logo_puple.png")}
            className="w-32 h-10"
            resizeMode="contain"
          />
        }
      />

      {/* ✅ Style Optimization: ScrollView 설정 개선 */}
      <KeyboardAwareScrollView
        className="flex-1"
        contentContainerClassName="px-6 pb-10" // Padding 통일
        enableOnAndroid={true}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        // extraScrollHeight 제거됨
      >
        <Pressable className="flex-1" onPress={Keyboard.dismiss}>
          {/* 프로필 이미지 */}
          <View className="items-center mt-5 mb-8">
            <TouchableOpacity
              onPress={handleProfileImagePress}
              activeOpacity={0.8}
            >
              <View className="w-28 h-28 rounded-full bg-gray-200 items-center justify-center overflow-hidden border border-gray-100 relative">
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
                <View className="absolute bottom-0 right-0 w-full h-8 bg-black/30 items-center justify-center">
                  <Ionicons name="camera" size={16} color="white" />
                </View>
              </View>
            </TouchableOpacity>
          </View>

          {/* ID 입력창 */}
          <Text className="text-[16px] font-semibold mb-2 text-[#252831]">
            ID를 설정해주세요
          </Text>
          <View className="mb-6">
            <View
              className={`border-2 rounded-2xl px-4 py-3 flex-row items-center justify-between ${
                userIdError
                  ? "border-red-500"
                  : isUserIdFocused || userId.length > 0
                  ? "border-[#5B5F9D]"
                  : "border-[#C8C9E8]"
              }`}
            >
              <View className="flex-1">
                <View className="flex-row">
                  <Text className="py-1 text-[#5B5F9D] font-semibold text-xs">
                    사용자 ID
                  </Text>
                  <Text className="py-1 text-[#DC5454] font-semibold text-xs ml-1">
                    (변경 불가)
                  </Text>
                </View>
                <TextInput
                  value={userId}
                  onChangeText={(text) => {
                    setUserId(text);
                    setUserIdError(null);
                  }}
                  placeholder="ID를 입력해주세요"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="none"
                  maxLength={20}
                  returnKeyType="next"
                  onFocus={() => setIsUserIdFocused(true)}
                  onBlur={() => {
                    setIsUserIdFocused(false);
                    if (userId) checkUserId(userId);
                  }}
                  className="text-base text-black p-0 m-0 leading-5"
                />
              </View>
              {isCheckingId ? (
                <ActivityIndicator size="small" color="#5B5F9D" />
              ) : userIdError ? (
                <Ionicons name="close-circle" size={20} color="#EF4444" />
              ) : userId.length > 0 ? (
                <Ionicons name="checkmark-circle" size={20} color="#5B5F9D" />
              ) : null}
            </View>
            {userIdError === "short" && (
              <Text className="text-red-500 text-sm mt-1 ml-1">
                아이디는 3글자 이상이어야 합니다.
              </Text>
            )}
            {userIdError === "duplicate" && (
              <Text className="text-red-500 text-sm mt-1 ml-1">
                이미 사용 중인 아이디입니다.
              </Text>
            )}
            {userIdError === "invalid_format" && (
              <Text className="text-red-500 text-sm mt-1 ml-1">
                영문, 숫자, 밑줄(_)만 사용할 수 있습니다.
              </Text>
            )}
            {userId.length > 0 && !userIdError && !isCheckingId && (
              <Text className="text-[#5B5F9D] text-sm mt-1 ml-1">
                사용 가능한 아이디입니다.
              </Text>
            )}
          </View>

          {/* 닉네임 입력창 */}
          <Text className="text-[16px] font-semibold mb-2 text-[#252831]">
            닉네임을 설정해주세요
          </Text>
          <View
            className={`border-2 rounded-2xl px-4 py-3 mb-6 ${
              isNicknameFocused || nickname.length > 0
                ? "border-[#5B5F9D]"
                : "border-[#C8C9E8]"
            }`}
          >
            <Text className="py-1 text-[#5B5F9D] font-semibold text-xs">
              닉네임
            </Text>
            <TextInput
              value={nickname}
              onChangeText={setNickname}
              placeholder="닉네임을 입력해주세요"
              placeholderTextColor="#9CA3AF"
              maxLength={12}
              returnKeyType="next"
              onFocus={() => setIsNicknameFocused(true)}
              onBlur={() => setIsNicknameFocused(false)}
              className="text-base text-black p-0 m-0 leading-5"
            />
          </View>

          {/* 한 줄 소개 입력창 */}
          <Text className="text-[16px] font-semibold mb-2 text-[#252831]">
            한 줄 소개
          </Text>
          <View
            className={`border-2 rounded-2xl px-4 py-3 mb-8 h-32 relative ${
              isIntroFocused || intro.length > 0
                ? "border-[#5B5F9D]"
                : "border-[#C8C9E8]"
            }`}
          >
            <TextInput
              value={intro}
              onChangeText={setIntro}
              placeholder="한 줄 소개를 입력해주세요"
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={50}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
              blurOnSubmit={true}
              onFocus={() => setIsIntroFocused(true)}
              onBlur={() => setIsIntroFocused(false)}
              className="text-base text-black h-[85%]"
            />
            <Text className="text-right text-gray-400 text-xs absolute bottom-3 right-4">
              {intro.length}/50
            </Text>
          </View>

          {/* ✅ 버튼 위치 수정: mt-auto 제거 -> mt-4로 입력창 바로 아래 배치 */}
          <TouchableOpacity
            disabled={isDisabled}
            onPress={handleRegister}
            className={`h-14 rounded-2xl items-center justify-center mt-4 mb-6 ${
              isDisabled ? "bg-gray-300" : "bg-[#5B5F9D]"
            }`}
          >
            {loading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text className="text-white text-[16px] font-semibold">완료</Text>
            )}
          </TouchableOpacity>
        </Pressable>
      </KeyboardAwareScrollView>

      {/* ✅ 분리된 모달 컴포넌트 사용 */}
      <ProfileImagePickerModal
        visible={modalVisible}
        onClose={closeModal}
        onPickImage={pickImage}
        onResetImage={resetProfileImage}
      />
    </SafeAreaView>
  );
}
