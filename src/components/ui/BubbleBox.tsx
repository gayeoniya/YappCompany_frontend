import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";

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
    width: 342,
    height: 81,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
});
