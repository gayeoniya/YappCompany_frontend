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

  // --- 모달 관련 ---
  const [modalVisible, setModalVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(300)).current; 

  const openModal = () => {
      setModalVisible(true);
      Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
  };
  
  const closeModal = () => {
    Animated.timing(slideAnim, { toValue: 300, duration: 200, useNativeDriver: true }).start(() => {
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
        mediaTypes: ImagePicker.MediaTypeOptions.Images, // 최신 문법 적용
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

  // --- 프로필 저장 ---
  const handleUpdateProfile = async () => {
    if (!nickname.trim()) {
      Alert.alert("알림", "닉네임은 필수입니다.");
      return;
    }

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
        onLeftPress={() => navigation.goBack()}
        right={
           loading ? (
             <ActivityIndicator size="small" color="#4A5086" />
           ) : (
             <Text className="text-lg text-[#4A5086] font-semibold">저장</Text>
           )
        }
        onRightPress={loading ? undefined : handleUpdateProfile}
      />

      <View className="items-center mt-8">
        <TouchableOpacity onPress={handleProfileImagePress} activeOpacity={0.8}>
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

      {/* 모달 */}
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
                  <Text className="text-lg font-bold mb-6 text-center text-gray-800 pt-2">프로필 사진 설정</Text>

                  <TouchableOpacity 
                    onPress={pickImage} 
                    className="flex-row items-center p-4 mb-2 bg-gray-100 rounded-xl"
                  >
                    <Ionicons name="images-outline" size={24} color="#333" />
                    <Text className="text-base font-medium ml-3 text-gray-800">앨범에서 사진 선택</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    onPress={() => {
                      resetProfileImage();
                      closeModal();
                    }}
                    className="flex-row items-center p-4 mb-2 bg-gray-100 rounded-xl"
                  >
                    <Ionicons name="trash-outline" size={24} color="#DC5454" />
                    <Text className="text-base font-medium ml-3 text-[#DC5454]">기본 이미지로 변경</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={closeModal} className="mt-2 p-3">
                    <Text className="text-center text-gray-500 font-medium text-base">취소</Text>
                  </TouchableOpacity>
                </Animated.View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
    </SafeAreaView>
  );
}