import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
  Pressable, // Pressable 사용
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "@/src/navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";
import { UploadNavigationProp } from "./uploadTypes";
import { useNavigation } from "@react-navigation/native";
import clsx from "clsx";
import AlarmModal from "@/src/components/ui/AlarmModal";

type Props = NativeStackScreenProps<RootStackParamList, "Upload">;

export default function UploadScreen() {
  const [text, setText] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const navigation = useNavigation<UploadNavigationProp>();

  // [1] 포커스 상태를 추적하기 위한 State
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);

  // 모달 상태 관리
  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleGoBack = () => {
    if (text.trim().length > 0 || image) {
      setIsModalVisible(true);
    } else {
      navigation.goBack();
    }
  };

  const handleUploadStart = () => {
    Keyboard.dismiss();
    // 유효성 검사 후 업로딩 화면으로 이동!
    if (!text.trim()) {
      Alert.alert("안내", "내용을 입력해주세요.");
      return;
    }

    navigation.navigate("Uploading", { text, image });
  };

  const handleAddImage = () => {
    Keyboard.dismiss();
    Alert.alert("사진 추가", "방법을 선택해주세요.", [
      { text: "사진 촬영", onPress: pickFromCamera },
      { text: "앨범에서 선택", onPress: pickFromGallery },
      { text: "취소", style: "cancel" },
    ]);
  };

  const pickFromGallery = async () => {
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
      setImage(result.assets[0].uri);
    }
  };

  const pickFromCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted")
      return Alert.alert("권한 필요", "카메라 접근 권한이 필요합니다.");
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        {/* === 헤더 영역 === */}
        <View className="flex-row items-center px-4 py-2 border-b border-gray-100 bg-white">
          <View className="w-20 items-start">
            <TouchableOpacity
              onPress={handleGoBack}
              className="flex-row items-center p-2 -ml-2"
            >
              <Ionicons name="chevron-back" size={24} color="#4A5086" />
              <Text className="text-md color-[#4A5086]">돌아가기</Text>
            </TouchableOpacity>
          </View>

          <Text className="flex-1 text-xl font-bold text-[#4A5086] text-center">
            새 기억 추가하기
          </Text>

          <View className="w-20 items-end">
            <TouchableOpacity onPress={handleUploadStart} className="p-2 -mr-2">
              <Text className="text-lg font-bold text-[#4A5086]">완료</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* === 메인 컨텐츠 영역 === */}
        <Pressable className="flex-1 p-6 pb-4" onPress={Keyboard.dismiss}>
          <View className="flex-1 bg-[#e9e9f9] rounded-3xl overflow-hidden flex-col">
            {/* 1. 이미지 미리보기 */}
            {image && (
              <View className="px-5 pt-5 shrink-0">
                <View
                  style={{ width: 208, height: 208 }}
                  className="rounded-xl overflow-hidden shadow-sm relative self-center"
                >
                  <Image
                    source={{ uri: image }}
                    style={{ width: "100%", height: "100%" }}
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    onPress={() => setImage(null)}
                    className="absolute top-2 right-2 bg-black/50 rounded-full p-1 z-20"
                  >
                    <Ionicons name="close" size={20} color="white" />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* 2. 스크롤 영역 */}
            <ScrollView
              className="flex-1"
              contentContainerStyle={{
                flexGrow: 1,
                paddingHorizontal: 24,
                paddingTop: image ? 4 : 12,
                paddingBottom: 0,
              }}
              keyboardDismissMode="interactive"
              keyboardShouldPersistTaps="handled" // 투명 방패 작동을 위해 handled 유지
              showsVerticalScrollIndicator={true}
            >
              {/* TextInput + 투명 방패 */}
              <View className="flex-1 relative min-h-[100px]">
                <TextInput
                  ref={inputRef}
                  className="text-lg text-gray-800 leading-relaxed flex-1"
                  placeholder="내용을 입력해주세요."
                  placeholderTextColor="#7c82a1ff"
                  multiline
                  textAlignVertical="top"
                  value={text}
                  onChangeText={setText}
                  maxLength={500}
                  scrollEnabled={false}
                  // 포커스 상태 추적
                  onFocus={() => setIsFocused(true)}
                  onEndEditing={() => setIsFocused(false)}
                />

                {/* 투명 방패 (스크롤 시 키보드 방지용) */}
                {!isFocused && (
                  <Pressable
                    style={StyleSheet.absoluteFill}
                    onPress={() => inputRef.current?.focus()}
                  />
                )}
              </View>
            </ScrollView>

            {/* 3. 카메라 버튼 영역 */}
            <Pressable
              onPress={handleAddImage}
              style={{ position: "absolute", left: 18, bottom: 16, zIndex: 50 }}
              hitSlop={10}
            >
              <Ionicons name="image-outline" size={26} color="#4A5086" />
            </Pressable>
          </View>

          {/* 4. 글자 수 표시 */}
          <View className="items-end mt-2 mr-4">
            {/* [수정 2] 글자 수 색상 로직 적용 */}
            <Text
              className={clsx(
                "text-xs",
                text.length >= 500
                  ? "text-red-500" // 500자: 빨강
                  : text.length >= 350
                  ? "text-orange-400" // 350자: 주황
                  : "text-gray-400" // 기본: 회색
              )}
            >
              {text.length}/500
            </Text>
          </View>
        </Pressable>
      </KeyboardAvoidingView>
      <AlarmModal
        isVisible={isModalVisible}
        onClose={() => setIsModalVisible(false)} 
        onConfirm={() => {
          setIsModalVisible(false);
          navigation.goBack();
        }}
        title={`기록을 중단하고나갈까요?`} 
        description="작성된 내용은 저장되지 않습니다."
        confirmText="그만하기"
        cancelText="취소"
      />
    </SafeAreaView>
  );
}
