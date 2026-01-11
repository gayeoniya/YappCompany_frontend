import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const EDGE = 14;
const C_STRONG = "rgba(154,159,205,0.30)";
const C_NONE = "rgba(154,159,205,0)";


interface BubbleBoxProps {
  children?: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  className?: string;
  innerShadow?: boolean;
}

export default function BubbleBox({
  children,
  style,
  className,
  innerShadow = true,
}: BubbleBoxProps) {
  return (
    <View className={className} style={[styles.box, style]}>
      {innerShadow && (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {/* top */}
          <LinearGradient
            colors={[C_STRONG, C_NONE]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[styles.edge, { top: 0, left: 0, right: 0, height: EDGE }]}
          />

          {/* bottom */}
          <LinearGradient
            colors={[C_NONE, C_STRONG]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[
              styles.edge,
              { bottom: 0, left: 0, right: 0, height: EDGE },
            ]}
          />

          {/* left */}
          <LinearGradient
            colors={[C_STRONG, C_NONE]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={[styles.edge, { top: 0, bottom: 0, left: 0, width: EDGE }]}
          />

          {/* right */}
          <LinearGradient
            colors={[C_NONE, C_STRONG]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={[styles.edge, { top: 0, bottom: 0, right: 0, width: EDGE }]}
          />
        </View>
      )}

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: 50,
    width: "100%",
    minHeight: 81,
    justifyContent: "center",
    overflow: "hidden",
  },

  edge: {
    position: "absolute",
    borderRadius: 50,
  },
  top: {
    top: 0,
    left: 0,
    right: 0,
    height: 18,
  },
  bottom: {
    bottom: 0,
    left: 0,
    right: 0,
    height: 16,
  },
  left: {
    top: 0,
    bottom: 0,
    left: 0,
    width: 14,
  },
  right: {
    top: 0,
    bottom: 0,
    right: 0,
    width: 14,
  },
});
