import React from "react";
import { View, Text } from "react-native";
import Svg, { G, Path, Circle } from "react-native-svg";

type Emotion = {
    label: string;
    value: number;
    color: string;
};

//백엔드 연결 전에 테스트를 위한 임시 값임
    const EMOTIONS: Emotion[] = [
    { label: "기쁨", value: 30, color: "#FFF6A5" },
    { label: "평온", value: 20, color: "#DFF5C8" },
    { label: "설렘", value: 15, color: "#D7F7FF" },
    { label: "슬픔", value: 15, color: "#CFE0FF" },
    { label: "분노", value: 50, color: "#FBD0D0" },
    { label: "불안", value: 10, color: "#F1D8FF" },
    ];

//높은 감정 비율에 따라 바뀜. 지금은 이모지로 해놨는데 나중에 이미지로 바꾸든지 자유롭게
const EMOTION_EMOJI: Record<string, string> = {
    기쁨: "😊",
    평온: "😌",
    설렘: "😍",
    슬픔: "😢",
    분노: "😡",
    불안: "😰",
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

const currentMonth = new Date().getMonth() + 1;


export default function EmotionPieChart() {
    const dominantEmotion = EMOTIONS.reduce((prev, current) =>
    current.value > prev.value ? current : prev
    );

    const total = EMOTIONS.reduce((s, e) => s + e.value, 0);
    let currentAngle = 0;

    return (
        <View className="items-center justify-center mt-7">
        <Text className="text-[20px] font-bold mb-3 text-[#4A5086]">
            {currentMonth}월의 감정
        </Text>
        <Text className="text-[15px] text-gray-500 mb-6 text-center">
            이번 달에 가장 많이 느낀 감정은{" "}
            <Text className="text-[#7B7CFF]">
            {dominantEmotion.label}
            </Text>
            이에요.
        </Text>

        <View className="items-center justify-center mt-5">
            <Svg width={SIZE} height={SIZE}>
            <G>
                {EMOTIONS.map((emotion, index) => {
                const angle = (emotion.value / total) * 360;
                const path = describeArc(currentAngle, currentAngle + angle);
                currentAngle += angle;

                return <Path key={index} d={path} fill={emotion.color} />;
                })}

                <Circle cx={CENTER} cy={CENTER} r={32} fill="white" />
            </G>
            </Svg>

            <View className="absolute items-center justify-center">
            <Text className="text-2xl">
                {EMOTION_EMOJI[dominantEmotion.label]}
            </Text>
            </View>
        </View>
        </View>
    );
    }