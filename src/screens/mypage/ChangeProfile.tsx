import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  Alert,
  Modal,
  TouchableWithoutFeedback,
  Animated,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Keyboard,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import CustomHeader from "../../components/ui/CustomHeader";
import { LeftArrowIcon } from "../../components/icons";
import { useAuth } from "@/src/context/AuthProvider";
import api from "@/src/api/api";
import Ionicons from "@expo/vector-icons/Ionicons";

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

  const [isNicknameFocused, setIsNicknameFocused] = useState(false);
  const [isIntroFocused, setIsIntroFocused] = useState(false);

  // --- 취소 확인 모달 상태 ---
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);

  // --- 모달 관련 ---
  const [modalVisible, setModalVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(300)).current;

  const openModal = () => {
    setModalVisible(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(slideAnim, {
      toValue: 300,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
    });
  };

  const handleProfileImagePress = () => {
    if (profileImage) openModal();
    else pickImage();
  };

  // --- 앨범 선택 함수 ---
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });

      if (!result.canceled) {
        setProfileImage(result.assets[0].uri);
        closeModal();
      }
    } catch (error) {
      Alert.alert("오류", "사진을 불러오지 못했습니다.");
    }
  };

  // --- 초기화 함수 ---
  const resetProfileImage = async () => {
    if (!profileImage) return;

    Alert.alert("프로필 삭제", "기본 이미지로 변경하시겠습니까?", [
      { text: "취소", style: "cancel" },
      {
        text: "확인",
        onPress: async () => {
          try {
            setLoading(true);
            await api.delete("/auth/profile/image");
            setProfileImage(null);
            await updateUserInfo();
          } catch (error) {
            console.error("이미지 삭제 실패:", error);
            Alert.alert("실패", "이미지 삭제 중 오류가 발생했습니다.");
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  // --- 변경 사항 확인 및 뒤로가기 핸들러 ---
  const handleBackPress = () => {
    const initialName = userInfo?.user_name || "";
    const initialIntro = userInfo?.intro || "";
    const initialImg = userInfo?.profile_img || null;

    const isChanged =
      nickname !== initialName ||
      intro !== initialIntro ||
      profileImage !== initialImg;

    if (isChanged) {
      setConfirmModalVisible(true);
    } else {
      navigation.goBack();
    }
  };

  // --- 프로필 저장 ---
  const handleUpdateProfile = async () => {
    if (!nickname.trim()) {
      Alert.alert("알림", "닉네임은 필수입니다.");
      return;
    }

    // 변경 사항이 있는지 먼저 확인
    const initialName = userInfo?.user_name || "";
    const initialIntro = userInfo?.intro || "";
    const initialImg = userInfo?.profile_img || null;

    const isChanged =
      nickname !== initialName ||
      intro !== initialIntro ||
      profileImage !== initialImg;

    // 변경된 게 없으면 로딩 없이 바로 뒤로 가기
    if (!isChanged) {
      navigation.goBack();
      return;
    }

    // --- 변경 사항이 있을 때만 아래 로직 실행 ---
    setLoading(true);
    try {
      if (profileImage && profileImage.startsWith("file://")) {
        const formData = new FormData();
        formData.append("file", {
          uri: profileImage,
          name: "profile_image.jpg",
          type: "image/jpeg",
        } as any);

        await api.post("/auth/profile/image", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      const requestBody = {
        user_name: nickname,
        intro: intro,
      };

      const response = await api.patch("/auth/profile/me", requestBody);

      if (response.status === 200) {
        await updateUserInfo();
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
        onLeftPress={handleBackPress}
        right={
          loading ? (
            <ActivityIndicator size="small" color="#4A5086" />
          ) : (
            <Text className="text-lg text-[#4A5086] font-semibold">저장</Text>
          )
        }
        onRightPress={loading ? undefined : handleUpdateProfile}
      />

      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="items-center mt-8">
          <TouchableOpacity
            onPress={handleProfileImagePress}
            activeOpacity={0.8}
          >
            <View className="w-28 h-28 rounded-full bg-gray-200 items-center justify-center overflow-hidden border border-gray-100">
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
              <View className="absolute bottom-0 right-0 w-full h-8 bg-black/20 items-center justify-center">
                <Ionicons name="camera" size={16} color="white" />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <View className="px-6 mt-10">
          {/* 닉네임 입력창 */}
          <Text className="text-[16px] text-[#4A5086] font-semibold px-2 mb-2">
            닉네임
          </Text>
          <View
            // 포커스 상태(isNicknameFocused)일 때만 더 진한 테두리색(#4A5086) 적용
            style={{ borderColor: isNicknameFocused ? "#675EB1" : "#B2AED7" }}
            className="border-2 rounded-2xl px-4 pt-3 pb-2 mb-6 h-24 justify-between bg-white"
          >
            <View>
              <TextInput
                value={nickname}
                onChangeText={setNickname}
                placeholder="닉네임을 입력해주세요"
                maxLength={12}
                onFocus={() => setIsNicknameFocused(true)}
                onBlur={() => setIsNicknameFocused(false)}
                style={{
                  paddingVertical: 0,
                  lineHeight: Platform.OS === "ios" ? 20 : 24,
                  minHeight: 30,
                  includeFontPadding: false,
                }}
                className="text-base font-medium text-black"
              />
            </View>
            <Text className="text-right text-gray-400 text-xs mt-1">
              {nickname.length}/12
            </Text>
          </View>

          {/* 자기소개 입력창 */}
          <Text className="text-[16px] text-[#4A5086] font-semibold px-2 mb-2">
            한 줄 소개
          </Text>
          <View
            style={{ borderColor: isIntroFocused ? "#675EB1" : "#B2AED7" }}
            className="border-2 rounded-2xl px-4 pt-4 pb-2 mb-6 h-40 justify-between bg-white"
          >
            <TextInput
              value={intro}
              onChangeText={setIntro}
              placeholder="자기소개를 입력해주세요"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={100}
              onFocus={() => setIsIntroFocused(true)}
              onBlur={() => setIsIntroFocused(false)}
              className="text-base h-[85%]"
            />
            <Text className="text-right text-gray-400 text-xs absolute bottom-2 right-4">
              {intro.length}/100
            </Text>
          </View>

          <Text className="mb-2 text-gray-400 font-medium">
            사용자 ID (변경 불가)
          </Text>
          <TextInput
            value={userId}
            editable={false}
            className="border border-gray-300 rounded-lg px-4 py-3 mb-6 text-gray-400 bg-gray-50"
          />
        </View>
      </ScrollView>

      {/* 기존 사진 선택 모달 */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        statusBarTranslucent={true}
        onRequestClose={closeModal}
      >
        <TouchableWithoutFeedback onPress={closeModal}>
          <View className="flex-1 justify-end bg-black/50">
            <TouchableWithoutFeedback>
              <Animated.View
                className="bg-white rounded-t-3xl p-6 pb-10 w-full"
                style={{ transform: [{ translateY: slideAnim }] }}
              >
                <Text className="text-lg font-bold mb-6 text-center text-gray-800 pt-2">
                  프로필 사진 설정
                </Text>

                <TouchableOpacity
                  onPress={pickImage}
                  className="flex-row items-center p-4 mb-2 bg-gray-100 rounded-xl"
                >
                  <Ionicons name="images-outline" size={24} color="#333" />
                  <Text className="text-base font-medium ml-3 text-gray-800">
                    앨범에서 사진 선택
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    resetProfileImage();
                    closeModal();
                  }}
                  className="flex-row items-center p-4 mb-2 bg-gray-100 rounded-xl"
                >
                  <Ionicons name="trash-outline" size={24} color="#DC5454" />
                  <Text className="text-base font-medium ml-3 text-[#DC5454]">
                    기본 이미지로 변경
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={closeModal} className="mt-2 p-3">
                  <Text className="text-center text-gray-500 font-medium text-base">
                    취소
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* 작성 취소 확인 모달 */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={confirmModalVisible}
        onRequestClose={() => setConfirmModalVisible(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-4">
          <View className="bg-white rounded-2xl p-6 items-center w-full">
            <Text className="text-lg font-bold text-[#4A5086] mb-2">
              프로필 수정을 취소할까요?
            </Text>
            <Text className="text-gray-500 text-sm mb-6 text-center">
              현재 수정된 정보는 저장되지 않아요.
            </Text>
            <View className="flex-row w-full gap-x-4">
              {/* 아니오 버튼 */}
              <TouchableOpacity
                onPress={() => setConfirmModalVisible(false)}
                className="flex-1 bg-gray-200 py-3.5 rounded-xl items-center justify-center"
              >
                <Text className="text-gray-600 font-semibold text-base">
                  아니오
                </Text>
              </TouchableOpacity>

              {/* 네 버튼 */}
              <TouchableOpacity
                onPress={() => {
                  setConfirmModalVisible(false);
                  navigation.goBack();
                }}
                className="flex-1 bg-[#A9A3F5] py-3.5 rounded-xl items-center justify-center"
              >
                <Text className="text-white font-semibold text-base">네</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
