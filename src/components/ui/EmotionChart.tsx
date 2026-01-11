import React, { useEffect, useState, useRef } from "react";
import { View, Text, ActivityIndicator, Animated, Easing } from "react-native";
import Svg, { G, Path, Circle } from "react-native-svg";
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

const EMOTION_CONFIG: Record<string, { color: string; emoji: string }> = {
  기쁨: { color: "#FFF6A5", emoji: "😊" },
  슬픔: { color: "#CFE0FF", emoji: "😢" },
  웃김: { color: "#FFD1A5", emoji: "😂" },
  화남: { color: "#FBD0D0", emoji: "😡" },
  불안: { color: "#F1D8FF", emoji: "😰" },
  설렘: { color: "#D7F7FF", emoji: "😍" },
  놀람: { color: "#DFF5C8", emoji: "😲" },
};

const SIZE = 220;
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

export default function EmotionPieChart() {
  const [emotions, setEmotions] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const currentMonth = new Date().getMonth() + 1;

  useEffect(() => {
    const fetchEmotions = async () => {
      try {
        setLoading(true);

        const token = await SecureStore.getItemAsync("accessToken");

        if (!token) {
          console.error("토큰을 찾을 수 없습니다. 로그인이 필요합니다.");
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
        console.log("받은 데이터:", json);

        const rawData = Array.isArray(json) ? json : json.data || [];

        const formattedData = rawData
          .map((item: BackendEmotion) => ({
            label: item.label,
            value: item.count,
            color: EMOTION_CONFIG[item.label]?.color || "#EEEEEE",
          }))
          .filter((item: ChartData) => item.value > 0);

        setEmotions(formattedData);
      } catch (error) {
        console.error("차트 데이터 로딩 에러:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEmotions();
  }, []);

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

  return (
    <View className="items-center justify-center mt-7">
      <Text className="text-[20px] font-bold mb-3 text-[#4A5086]">
        {currentMonth}월의 감정
      </Text>
      <Text className="text-[15px] text-gray-500 mb-6 text-center">
        이번 달에 가장 많이 느낀 감정은{" "}
        <Text className="text-[#7B7CFF]">{dominantEmotion.label}</Text>
        이에요.
      </Text>

      <View className="items-center justify-center mt-5">
        <Svg width={SIZE} height={SIZE}>
          <G>
            {emotions.map((emotion, index) => {
              const angle = (emotion.value / total) * 360;
              const path = describeArc(currentAngle, currentAngle + angle);
              currentAngle += angle;
              return <Path key={index} d={path} fill={emotion.color} />;
            })}
            <Circle cx={CENTER} cy={CENTER} r={38} fill="white" />
          </G>
        </Svg>

        <View
          className="absolute items-center justify-center"
          style={{
            width: 100,
            height: 100,
            overflow: "visible",
          }}
        >
          <Text
            className="text-6xl"
            style={{
              includeFontPadding: false,
              textAlign: "center",
              textAlignVertical: "center",
              lineHeight: 65,
              height: 70,
              marginTop: 4,
              marginLeft: 2,
            }}
          >
            {EMOTION_CONFIG[dominantEmotion.label]?.emoji || "😶"}
          </Text>
        </View>
      </View>
    </View>
  );
}
