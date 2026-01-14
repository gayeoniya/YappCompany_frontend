// src/components/ui/EmotionPickerSheet.tsx

import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Pressable,
  ScrollView,
} from "react-native";
import BottomSheetModal from "@/src/components/ui/BottomSheetModal";

// 감정 데이터 (상수로 분리)
// 필요하다면 src/constants/emotions.ts 로 빼도 좋음
export const EMOTIONS = [
  { id: 0, label: "기쁨", source: require("@/src/assets/planet/joy_orb.png") },
  { id: 1, label: "슬픔", source: require("@/src/assets/planet/sad_orb.png") },
  {
    id: 2,
    label: "웃김",
    source: require("@/src/assets/planet/laugh_orb.png"),
  },
  {
    id: 3,
    label: "화남",
    source: require("@/src/assets/planet/angry_orb.png"),
  },
  { id: 4, label: "불안", source: require("@/src/assets/planet/fear_orb.png") },
  {
    id: 5,
    label: "설렘",
    source: require("@/src/assets/planet/romantic_orb.png"),
  },
  {
    id: 6,
    label: "놀람",
    source: require("@/src/assets/planet/surprise_orb.png"),
  },
];

interface Props {
  visible: boolean;
  onClose: () => void;
  selectedIds: number[];
  onToggle: (id: number) => void;
  onConfirm: () => void;
}

export default function EmotionPickerModal({
  visible,
  onClose,
  selectedIds,
  onToggle,
  onConfirm,
}: Props) {
  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View className="pb-6">
        {/* 헤더 */}
        <View className="items-center mb-6">
          <Text className="text-[#495B89] text-xl font-bold text-center">
            원하는 감정 구슬을 선택해주세요.
          </Text>
          <Text className="text-[#9A9A9A] text-sm text-center mt-2">
            최대 두 개까지 선택 가능해요.
          </Text>
        </View>

        {/* 감정 그리드 */}
        <View className="mb-8">
          {/* 1열: 4개 */}
          <View className="flex-row justify-between mb-4">
            {EMOTIONS.slice(0, 4).map((e) => {
              const isOn = selectedIds.includes(e.id);
              return (
                <EmotionItem
                  key={e.id}
                  item={e}
                  isOn={isOn}
                  onPress={() => onToggle(e.id)}
                />
              );
            })}
          </View>
          {/* 2열: 3개 (중앙 정렬) */}
          <View className="flex-row justify-center gap-x-4">
            {EMOTIONS.slice(4, 7).map((e) => {
              const isOn = selectedIds.includes(e.id);
              return (
                <EmotionItem
                  key={e.id}
                  item={e}
                  isOn={isOn}
                  onPress={() => onToggle(e.id)}
                />
              );
            })}
          </View>
        </View>

        {/* 확인 버튼 */}
        <TouchableOpacity
          onPress={onConfirm}
          disabled={selectedIds.length === 0}
          className={`w-full py-4 rounded-2xl items-center ${
            selectedIds.length === 0 ? "bg-[#D7D3F3]" : "bg-[#A29AE8]"
          }`}
        >
          <Text className="text-white text-lg font-bold">선택</Text>
        </TouchableOpacity>
      </View>
    </BottomSheetModal>
  );
}

// 개별 아이템 컴포넌트 (내부용)
function EmotionItem({
  item,
  isOn,
  onPress,
}: {
  item: (typeof EMOTIONS)[0];
  isOn: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`items-center justify-center py-3 rounded-[20px] w-[23%] ${
        isOn ? "bg-black/5" : "bg-transparent"
      }`}
    >
      <Image source={item.source} className="w-14 h-14" resizeMode="contain" />
      <Text className="mt-2 text-xs font-bold text-[#4B4B4B]">
        {item.label}
      </Text>
    </Pressable>
  );
}
