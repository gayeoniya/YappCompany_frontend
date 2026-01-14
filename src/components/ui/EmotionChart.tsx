import React, { useEffect, useState, useRef, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
} from "react-native";
import Svg, { G, Path } from "react-native-svg";
import * as SecureStore from "expo-secure-store";

type BackendEmotion = {
  label: string;
  count: number;
};

type ChartData = {
  label: string;
  value: number;
  color: string;
};

interface EmotionPieChartProps {
  onDataLoaded?: (data: {
    label: string;
    color: string;
    count: number;
  }) => void;
}

const EMOTION_CONFIG: Record<string, { color: string }> = {
  기쁨: { color: "#FFFBB1" },
  슬픔: { color: "#D4E7FF" },
  웃김: { color: "#E7FBD7" },
  화남: { color: "#FFC3C3" },
  불안: { color: "#FEE8C9" },
  설렘: { color: "#FFDAF9" },
  놀람: { color: "#D7FAFF" },
};

const SIZE = 260;
const RADIUS = SIZE / 2;
const CENTER = SIZE / 2;

function polarToCartesian(cx: number, cy: number, r: number, angle: number) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(startAngle: number, endAngle: number) {
  const start = polarToCartesian(CENTER, CENTER, RADIUS, endAngle);
  const end = polarToCartesian(CENTER, CENTER, RADIUS, startAngle);
  const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

  return `
    M ${CENTER} ${CENTER}
    L ${start.x} ${start.y}
    A ${RADIUS} ${RADIUS} 0 ${largeArcFlag} 0 ${end.x} ${end.y}
    Z
  `;
}

export default function EmotionPieChart({
  onDataLoaded,
}: EmotionPieChartProps) {
  const [emotions, setEmotions] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const moveAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const fetchEmotions = async () => {
    try {
      const token = await SecureStore.getItemAsync("accessToken");

      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(
        "http://43.201.98.107:8000/memory/emotionStatics",
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const json = await response.json();
      const rawData = Array.isArray(json) ? json : json.data || [];

      const formattedData = rawData
        .map((item: BackendEmotion) => ({
          label: item.label,
          value: item.count,
          color: EMOTION_CONFIG[item.label]?.color || "#EEEEEE",
        }))
        .filter((item: ChartData) => item.value > 0);

      setEmotions(formattedData);

      if (formattedData.length > 0) {
        const dominant = formattedData.reduce(
          (prev: ChartData, current: ChartData) => {
            return current.value > prev.value ? current : prev;
          }
        );
        if (onDataLoaded) {
          onDataLoaded({
            label: dominant.label,
            color: dominant.color,
            count: dominant.value,
          });
        }
      }
    } catch (error) {
      console.error("차트 데이터 로딩 에러:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- 화면 포커스 시마다 데이터 갱신 ---
  useFocusEffect(
    useCallback(() => {
      fetchEmotions();
    }, [])
  );

  useEffect(() => {
    // 그래프 뒷부분 블러 모션
    Animated.loop(
      Animated.sequence([
        Animated.timing(moveAnim, {
          toValue: 1,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(moveAnim, {
          toValue: 0,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.03,
          duration: 1500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const translateY = moveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-20, 20],
  });
  const translateX = moveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-10, 10],
  });

  if (loading) {
    return (
      <View className="items-center justify-center mt-7">
        <ActivityIndicator size="large" color="#7B7CFF" />
      </View>
    );
  }

  if (emotions.length === 0) {
    return (
      <View className="items-center justify-center mt-7">
        <Text className="text-gray-400">이번 달 기록된 감정이 없습니다.</Text>
      </View>
    );
  }

  const dominantEmotion = emotions.reduce((prev, current) =>
    current.value > prev.value ? current : prev
  );

  const total = emotions.reduce((s, e) => s + e.value, 0);
  let currentAngle = 0;

  const blurColor = dominantEmotion.color;

  return (
    <View className="items-center justify-center mt-2">
      <View
        className="items-center justify-center mt-5"
        style={{ width: SIZE, height: SIZE }}
      >
        <Animated.View
          style={[
            styles.blurBackground,
            {
              backgroundColor: blurColor,
              shadowColor: blurColor,
              transform: [{ translateX }, { translateY }],
            },
          ]}
        />
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Svg width={SIZE} height={SIZE}>
            <G>
              {emotions.map((emotion, index) => {
                const angle = (emotion.value / total) * 360;
                const path = describeArc(currentAngle, currentAngle + angle);
                currentAngle += angle;
                return <Path key={index} d={path} fill={emotion.color} />;
              })}
            </G>
          </Svg>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  blurBackground: {
    position: "absolute",
    width: SIZE * 0.8,
    height: SIZE * 0.8,
    borderRadius: (SIZE * 0.8) / 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 50,
    elevation: 20, // 안드로이드용
    zIndex: -1,
  },
});
