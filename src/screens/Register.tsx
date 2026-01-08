import React, { useState, useRef } from "react";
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
  Keyboard,
  Platform,
  Pressable,
  Modal,
  TouchableWithoutFeedback,
  Animated,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import api from "../api/api";
import { useAuth } from "../context/AuthProvider";
import "@/global.css";

export default function Register() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { login } = useAuth();
  const route = useRoute<RouteProp<RootStackParamList, "Register">>();

  const registrationToken = route.params?.registrationToken;
  const initialProfileImg = route.params?.profileImg || null;

  // --- 상태 관리 ---
  const [nickname, setNickname] = useState("");
  const [userId, setUserId] = useState("");
  const [intro, setIntro] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(initialProfileImg);

  const [modalVisible, setModalVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(300)).current; 

  const [isNicknameFocused, setIsNicknameFocused] = useState(false);
  const [isUserIdFocused, setIsUserIdFocused] = useState(false);
  const [isIntroFocused, setIsIntroFocused] = useState(false);

  // ▼▼▼ [수정됨] 에러 타입에 'invalid_format' 추가 ▼▼▼
  const [userIdError, setUserIdError] = useState<null | "short" | "duplicate" | "invalid_format">(null);
  const [isCheckingId, setIsCheckingId] = useState(false);
  const [loading, setLoading] = useState(false);

  const isDisabled = !nickname || !userId || loading || userIdError !== null || isCheckingId;

  // --- 모달 ---
  const openModal = () => {
    setModalVisible(true);
    Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
  };

  const closeModal = () => {
    Animated.timing(slideAnim, { toValue: 300, duration: 200, useNativeDriver: true }).start(() => {
      setModalVisible(false);
    });
  };

  // --- 이미지 ---
  const pickImage = async () => {
    closeModal();
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) setProfileImage(result.assets[0].uri);
  };

  const resetProfileImage = () => {
    setProfileImage(null);
    closeModal();
  };

  const handleProfileImagePress = () => {
    if (profileImage) openModal();
    else pickImage();
  };

  // --- ID 유효성 검사 로직 강화 ---
  const checkUserId = async (id: string) => {
    // 1. 길이 검사
    if (id.length < 3) {
      setUserIdError("short");
      return;
    }

    // 2. 형식 검사 (정규식: 영문, 숫자, _ 만 허용)
    const regex = /^[a-zA-Z0-9_]+$/;
    if (!regex.test(id)) {
      setUserIdError("invalid_format"); // 한글, 공백, 특수문자 들어오면 여기서 걸림
      return;
    }

    // 3. 중복 검사 (서버 통신)
    setIsCheckingId(true);
    try {
      const response = await api.get("/auth/check-id", { params: { user_ID: id } });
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
        formData.append("file", { uri: profileImage, name: filename, type: type } as any);
      }

      const response = await api.post("/auth/register", formData, {
        headers: { Accept: "application/json" },
        transformRequest: (data) => data,
      });

      await login(response.data.access_token);
    } catch (error: any) {
      const errorData = error.response?.data;
      const errorMessage = errorData?.detail || "오류가 발생했습니다.";
      Alert.alert("실패", typeof errorMessage === "string" ? errorMessage : JSON.stringify(errorMessage));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 bg-white">
      <Pressable className="flex-1 px-6 pt-12 pb-10" onPress={Keyboard.dismiss}>
        <View className="flex-1 bg-white">
          <TouchableOpacity 
            onPress={() => {
              if (navigation.canGoBack()) navigation.goBack();
              else navigation.navigate("Login");
            }} 
            className="w-10 h-10 justify-center"
          >
            <Image source={require("@/src/assets/img/go_back.png")} className="w-6 h-6" resizeMode="contain" />
          </TouchableOpacity>

          <View className="items-center mt-6 mb-10">
            <Image source={require("@/src/assets/img/logo_puple.png")} className="w-32 h-10" resizeMode="contain" />
          </View>

          <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {/* 프로필 이미지 */}
            <TouchableOpacity onPress={handleProfileImagePress} className="relative w-24 h-24 self-center mb-8">
              {profileImage ? (
                <Image source={{ uri: profileImage }} className="w-full h-full rounded-full border-2 border-[#5B5F9D]" resizeMode="cover"/>
              ) : (
                <Image source={require("@/src/assets/img/noneprofile.png")} className="w-full h-full rounded-full border-2 border-[#5B5F9D]" resizeMode="cover" />
              )}
               <View className="absolute bottom-0 right-0 bg-white rounded-full p-1.5 border border-gray-300 shadow-sm">
                 <Ionicons name="camera" size={18} color="#5B5F9D" />
               </View>
            </TouchableOpacity>

            {/* 닉네임 입력창 */}
            <Text className="text-[16px] font-semibold mb-2">닉네임을 설정해주세요</Text>
            <View className={`border-2 rounded-2xl px-4 py-3 mb-6 ${isNicknameFocused || nickname.length > 0 ? "border-[#5B5F9D]" : "border-[#C8C9E8]"}`}>
              <Text className="py-1 text-[#5B5F9D] font-semibold">닉네임</Text>
              <TextInput 
                value={nickname} 
                onChangeText={setNickname} 
                placeholder="닉네임을 입력해주세요" 
                maxLength={12} 
                onFocus={() => setIsNicknameFocused(true)} 
                onBlur={() => setIsNicknameFocused(false)} 
                className="text-base" 
              />
            </View>

            {/* ID 입력창*/}
            <Text className="text-[16px] font-semibold mb-2">ID를 설정해주세요</Text>
            <View className="mb-6">
              <View className={`border-2 rounded-2xl px-4 py-3 flex-row items-center justify-between ${userIdError ? "border-red-500" : isUserIdFocused || userId.length > 0 ? "border-[#5B5F9D]" : "border-[#C8C9E8]"}`}>
                <View className="flex-1">
                  <View className="flex-row">
                    <Text className="py-1 text-[#5B5F9D] font-semibold">사용자 ID</Text>
                    <Text className="py-1 text-[#DC5454] font-semibold"> (필수)</Text>
                  </View>
                  <TextInput 
                    value={userId} 
                    onChangeText={(text) => { setUserId(text); setUserIdError(null); }} 
                    placeholder="ID를 입력해주세요" 
                    autoCapitalize="none" 
                    maxLength={20} 
                    onFocus={() => setIsUserIdFocused(true)} 
                    onBlur={() => { setIsUserIdFocused(false); if (userId) checkUserId(userId); }} 
                    className="text-base" 
                  />
                </View>
                {/* 상태 아이콘 표시 로직 */}
                {isCheckingId ? (
                  <ActivityIndicator size="small" color="#5B5F9D" />
                ) : userIdError ? ( 
                  // 에러가 있으면(짧거나, 중복이거나, 형식이 틀리거나) 빨간 X
                  <Ionicons name="close-circle" size={20} color="red" />
                ) : userId.length > 0 ? (
                  // 값이 있고 에러가 없으면 파란 체크
                  <Ionicons name="checkmark-circle" size={20} color="#5B5F9D" />
                ) : null}
              </View>

              {/* ▼▼▼ 에러 메시지 분기 처리 ▼▼▼ */}
              {userIdError === "short" && <Text className="text-red-500 text-sm mt-1 ml-1">아이디는 3글자 이상이어야 합니다.</Text>}
              {userIdError === "duplicate" && <Text className="text-red-500 text-sm mt-1 ml-1">이미 사용 중인 아이디입니다.</Text>}
              {userIdError === "invalid_format" && <Text className="text-red-500 text-sm mt-1 ml-1">영문, 숫자, 밑줄(_)만 사용할 수 있습니다.</Text>}
              
              {/* 성공 메시지 */}
              {userId.length > 0 && !userIdError && !isCheckingId && <Text className="text-[#5B5F9D] text-sm mt-1 ml-1">사용 가능한 아이디입니다.</Text>}
            </View>

            {/* 자기소개 입력창 */}
            <Text className="text-[16px] font-semibold mb-2">자기소개</Text>
            <View className={`border-2 rounded-2xl px-4 py-3 mb-6 h-32 ${isIntroFocused || intro.length > 0 ? "border-[#5B5F9D]" : "border-[#C8C9E8]"}`}>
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

            {/* 완료 버튼 */}
            <TouchableOpacity disabled={isDisabled} onPress={handleRegister} className={`h-14 rounded-2xl items-center justify-center ${isDisabled ? "bg-gray-300" : "bg-[#5B5F9D]"}`}>
              {loading ? <ActivityIndicator size="small" color="white" /> : <Text className="text-white text-[16px] font-semibold">완료</Text>}
            </TouchableOpacity>
          </ScrollView>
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

                  <TouchableOpacity onPress={pickImage} className="flex-row items-center p-4 mb-2 bg-gray-100 rounded-xl">
                    <Ionicons name="images-outline" size={24} color="#333" />
                    <Text className="text-base font-medium ml-3 text-gray-800">앨범에서 사진 선택</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={resetProfileImage} className="flex-row items-center p-4 mb-2 bg-gray-100 rounded-xl">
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

      </Pressable>
    </KeyboardAvoidingView>
  );
}