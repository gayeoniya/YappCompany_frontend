import React from "react";
import { Modal, View, Text, TouchableOpacity, Pressable } from "react-native";

interface AlarmModalProps {
  isVisible: boolean;
  onClose: () => void; // 아니오/취소 버튼
  onConfirm: () => void; // 네/확인 버튼
  title: React.ReactNode;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  hideCancel?: boolean;
}

export default function AlarmModal({
  isVisible,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "확인",
  cancelText = "취소",
  hideCancel = false,
}: AlarmModalProps) {
  return (
    <Modal
      animationType="fade"
      transparent
      visible={isVisible}
      onRequestClose={onClose}
    >
      {/* 1. 모달 오버레이 (배경) */}
      <View className="flex-1 justify-center items-center bg-black/40">
        <Pressable className="absolute w-full h-full" onPress={onClose} />

        {/* 2. 모달 컨텐츠 박스 */}
        {/* width: SCREEN_WIDTH * 0.8 -> w-4/5 (80%) */}
        {/* borderRadius: 15 -> rounded-2xl (16px) */}
        <View className="w-4/5 bg-white rounded-2xl p-5 items-center">
          {/* 타이틀 영역 */}
          <View className="mb-3">
            <Text
              allowFontScaling={false}
              className="text-lg font-bold text-center text-[#252831] leading-7"
            >
              {title}
            </Text>
          </View>

          {/* 설명 텍스트 (옵션) */}
          {description && (
            <Text
              allowFontScaling={false}
              className="text-[13px] text-[#B2B2B2] text-center mb-5 font-bold"
            >
              {description}
            </Text>
          )}

          {/* 버튼 컨테이너 */}
          <View className="flex-row w-full gap-3">
            {!hideCancel && (
              <TouchableOpacity
                className="flex-1 h-12 rounded-2xl justify-center items-center bg-[#F2F2F2]"
                onPress={() => {
                  onConfirm();
                  onClose();
                }}
                activeOpacity={0.7}
              >
                <Text
                  allowFontScaling={false}
                  className="text-[13px] font-bold text-black"
                >
                  {cancelText}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              className="flex-1 h-12 rounded-2xl justify-center items-center bg-[#A29AE8]"
              onPress={onConfirm}
              activeOpacity={0.7}
            >
              <Text
                allowFontScaling={false}
                className="text-[13px] font-bold text-white"
              >
                {confirmText}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
