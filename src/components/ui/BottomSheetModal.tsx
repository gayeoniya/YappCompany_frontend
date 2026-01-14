// components/ui/BottomSheetModal.tsx
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Animated,
  PanResponder,
} from "react-native";

interface BottomSheetModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string; // 타이틀은 공통으로 쓰니까 prop으로 받음
  children: React.ReactNode; // 핵심: 여기에 알맹이가 들어감
  height?: number; // 필요하다면 높이 조절
}

export default function BottomSheetModal({
  visible,
  onClose,
  title,
  children,
}: BottomSheetModalProps) {
  const panY = useRef(new Animated.Value(500)).current;

  // 1. 등장 애니메이션
  useEffect(() => {
    if (visible) {
      panY.setValue(500); // 초기화
      Animated.spring(panY, {
        toValue: 0,
        useNativeDriver: true,
        bounciness: 4,
      }).start();
    }
  }, [visible]);

  // 2. 퇴장 애니메이션 + 닫기 실행
  const closeWithAnimation = () => {
    Animated.timing(panY, {
      toValue: 500,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      onClose(); // 애니메이션이 끝난 후 부모에게 닫혔음을 알림
    });
  };

  // 3. 제스처
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) panY.setValue(gestureState.dy);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 100) closeWithAnimation();
        else {
          Animated.spring(panY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  if (!visible) return null; // or keep Modal mounted depending on preference

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={closeWithAnimation}
    >
      <TouchableOpacity
        className="flex-1 bg-black/50 justify-end"
        activeOpacity={1}
        onPress={closeWithAnimation}
      >
        <TouchableOpacity activeOpacity={1} onPress={() => {}}>
          <Animated.View
            style={{ transform: [{ translateY: panY }] }}
            className="bg-white rounded-t-3xl pt-2 pb-10 px-6"
          >
            {/* 핸들바 (제스처 영역) */}
            <View
              {...panResponder.panHandlers}
              className="w-full h-8 items-center justify-center bg-transparent" // 터치 영역 확보
            >
              <View className="w-12 h-2 mb-4 bg-gray-300 rounded-full" />
            </View>

            {/* 타이틀 (있으면 렌더링) */}
            {title && (
              <Text className="text-2xl font-medium text-[#4A5086] mb-4 text-left pl-2">
                {title}
              </Text>
            )}

            {/* 알맹이가 들어갈 자리 */}
            {children}
          </Animated.View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
