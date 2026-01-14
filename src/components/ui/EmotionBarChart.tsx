import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Image,
  Animated,
  Easing,
} from "react-native";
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

interface EmotionBarChartProps {
  // 부모의 setDominantEmotion 상태 변경 함수를 받을 타입을 정의합니다.
  onDataLoaded?: (data: {
    label: string;
    color: string;
    count: number;
  }) => void;
}

const EMOTION_CONFIG: Record<string, { color: string; image: any }> = {
  기쁨: {
    color: "#FFFBB1",
    image: require("@/src/assets/planet/joy_orb.png"),
  },
  슬픔: {
    color: "#D4E7FF",
    image: require("@/src/assets/planet/sad_orb.png"),
  },
  웃김: {
    color: "#E7FBD7",
    image: require("@/src/assets/planet/laugh_orb.png"),
  },
  화남: {
    color: "#FFC3C3",
    image: require("@/src/assets/planet/angry_orb.png"),
  },
  불안: {
    color: "#FEE8C9",
    image: require("@/src/assets/planet/fear_orb.png"),
  },
  설렘: {
    color: "#FFDAF9",
    image: require("@/src/assets/planet/romantic_orb.png"),
  },
  놀람: {
    color: "#D7FAFF",
    image: require("@/src/assets/planet/surprise_orb.png"),
  },
};

export default function EmotionBarChart({
  onDataLoaded,
}: EmotionBarChartProps) {
  const [emotions, setEmotions] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const currentMonth = new Date().getMonth() + 1;

  const moveAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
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

    const fetchEmotions = async () => {
      try {
        setLoading(true);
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
          .map((item: BackendEmotion) => {
            // 1. 혹시 모를 타입 오류 방지를 위해 숫자로 강제 변환
            const countValue = Number(item.count) || 0;

            return {
              label: item.label,
              value: countValue,
              color: EMOTION_CONFIG[item.label]?.color || "#EEEEEE",
            };
          })
          .filter((item: ChartData) => item.value > 0)
          .sort((a: ChartData, b: ChartData) => b.value - a.value);

        setEmotions(formattedData);
        if (formattedData.length > 0) {
          const dominant = formattedData[0]; // 이미 위에서 sort했으므로 첫 번째가 가장 큰 값입니다.

          // 부모 컴포넌트의 setDominantEmotion을 호출합니다.
          onDataLoaded?.({
            label: dominant.label,
            color: dominant.color,
            count: dominant.value,
          });
        }
      } catch (error) {
        console.error("막대 그래프 데이터 로딩 에러:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEmotions();
  }, []);

  const translateY = moveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-15, 15],
  });
  const translateX = moveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-10, 10],
  });

  if (loading || emotions.length === 0) return null;

  const dominantEmotion = emotions.reduce((prev, current) =>
    current.value > prev.value ? current : prev
  );

  const maxVal = Math.max(...emotions.map((e) => e.value));

  return (
    <View className="w-full px-6 py-4 bg-white rounded-3xl mt-8 items-center">
      {/* 막대 그래프 리스트 */}
      <View className="w-full">
        {emotions.map((item, index) => {
          const barWidth = (item.value / dominantEmotion.value) * 100;

          return (
            <View key={index} className="flex-row items-center mb-6">
              <View className="flex-row items-center w-14">
                <Image
                  source={EMOTION_CONFIG[item.label]?.image}
                  style={{ width: 22, height: 22 }}
                  resizeMode="contain"
                />
                <Text className="text-[14px] text-gray-600 font-medium ml-1">
                  {item.label}
                </Text>
              </View>

              <View className="flex-1 h-6 bg-gray-100 rounded-full ml-3 overflow-hidden">
                <View
                  style={{
                    width: `${barWidth}%`,
                    backgroundColor: item.color,
                    height: "100%",
                  }}
                  className="rounded-full"
                />
              </View>

              <Text className="text-[13px] text-gray-400 ml-3 w-6 text-right font-semibold">
                {item.value}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const AnimatedBar = ({ width, color }: { width: number; color: string }) => (
  <View
    style={{
      width: `${width}%`,
      backgroundColor: color,
      height: "100%",
    }}
    className="rounded-full"
  />
);
