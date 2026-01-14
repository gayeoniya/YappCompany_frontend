// src/components/ui/CustomHeader.tsx

import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

interface CustomHeaderProps {
  title?: React.ReactNode;

  left?: React.ReactNode;
  onLeftPress?: () => void;

  right?: React.ReactNode;
  onRightPress?: () => void; // 이게 없으면 감싸지 않음

  className?: string;
}

const CustomHeader = ({
  title,
  left,
  onLeftPress,
  right,
  onRightPress,
}: CustomHeaderProps) => {
  return (
    <View
      style={{ backgroundColor: "white" }}
      className="w-full h-[50px] justify-center items-center relative"
    >
      {/* Left: 기존 로직 유지 (보통 뒤로가기 하나뿐이므로) */}
      {left && (
        <TouchableOpacity
          activeOpacity={0.5}
          onPress={onLeftPress}
          className="absolute left-4 top-0 bottom-0 justify-center h-full z-10"
        >
          {left}
        </TouchableOpacity>
      )}

      {/* Title */}
      {typeof title === "string" ? (
        <Text className="text-2xl font-bold text-[#4A5086] text-center">
          {title}
        </Text>
      ) : (
        title
      )}

      {/* ✅ Right: 로직 개선 */}
      {right && (
        <View className="absolute right-4 top-0 bottom-0 justify-center h-full z-10">
          {onRightPress ? (
            // 1. 단일 버튼이고 이벤트 핸들러가 넘어온 경우 (기존 호환)
            <TouchableOpacity activeOpacity={0.5} onPress={onRightPress}>
              {right}
            </TouchableOpacity>
          ) : (
            // 2. 핸들러 없이 컴포넌트 뭉치만 넘어온 경우 (버튼 2개 등)
            // Touchable로 감싸지 않고 그냥 렌더링 -> 내부에서 각자 Touchable 사용
            right
          )}
        </View>
      )}
    </View>
  );
};

export default CustomHeader;
