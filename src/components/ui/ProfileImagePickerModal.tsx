// src/components/ui/ProfileImagePickerModal.tsx
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import BottomSheetModal from "./BottomSheetModal";

interface ProfileImagePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onPickImage: () => void;
  onResetImage: () => void;
}

export default function ProfileImagePickerModal({
  visible,
  onClose,
  onPickImage,
  onResetImage,
}: ProfileImagePickerModalProps) {
  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="프로필 사진 설정"
    >
      <View className="pb-4">
        <TouchableOpacity
          onPress={onPickImage}
          className="flex-row items-center p-4 mb-2 bg-gray-100 rounded-xl"
        >
          <Ionicons name="images-outline" size={24} color="#333" />
          <Text className="text-base font-medium ml-3 text-gray-800">
            앨범에서 사진 선택
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onResetImage}
          className="flex-row items-center p-4 mb-2 bg-gray-100 rounded-xl"
        >
          <Ionicons name="trash-outline" size={24} color="#DC5454" />
          <Text className="text-base font-medium ml-3 text-[#DC5454]">
            기본 이미지로 변경
          </Text>
        </TouchableOpacity>
      </View>
    </BottomSheetModal>
  );
}
