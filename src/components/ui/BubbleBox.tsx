import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";

interface BubbleBoxProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
}

export default function BubbleBox({ children, style }: BubbleBoxProps) {
  return <View style={[styles.box, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: "#E9E9FA", 
    borderRadius: 50,
    marginBottom : 37,
    width : 342,
    height : 81,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
});
