import React from "react";
import { View, Text, Pressable, TouchableOpacity } from "react-native";

interface CustomHeaderProps {
  title?: React.ReactNode;

  left?: React.ReactNode;
  onLeftPress?: () => void;

  right?: React.ReactNode;
  onRightPress?: () => void;

  className?: string;
}

const CustomHeader = ({
  title,

  left,
  onLeftPress,

  right,
  onRightPress,

  className = "",
}: CustomHeaderProps) => {
  return (
    <View
      className={`w-full h-[50px] bg-white border-b border-gray-200 justify-center items-center relative ${className}`}
    >
      {left && (
        <TouchableOpacity
          activeOpacity={0.5}
          onPress={onLeftPress}
          className="absolute left-4 top-0 bottom-0 justify-center h-full z-10"
        >
          {left}
        </TouchableOpacity>
      )}

      {typeof title === "string" ? (
        <Text className="text-2xl font-bold text-[#4A5086] text-center">
          {title}
        </Text>
      ) : (
        title
      )}

      {right && (
        <TouchableOpacity
          activeOpacity={0.5}
          onPress={onRightPress}
          className="absolute right-4 top-0 bottom-0 justify-center h-full z-10"
        >
          {right}
        </TouchableOpacity>
      )}
    </View>
  );
};

export default CustomHeader;
