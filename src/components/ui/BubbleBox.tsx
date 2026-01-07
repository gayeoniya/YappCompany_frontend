import React from "react";
import { View, StyleSheet, ViewStyle, Dimensions } from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface BubbleBoxProps {
  children?: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  className?: string;
}

export default function BubbleBox({
  children,
  style,
  className,
}: BubbleBoxProps) {
  return (
    <View className={className} style={[styles.box, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: 50,
    width: "100%",
    height: 81,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
    justifyContent: "center",
  },
});
