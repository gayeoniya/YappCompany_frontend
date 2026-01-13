// components/modals/DatePickerModal.tsx
// (이름은 그대로지만 내부는 훨씬 가벼워짐)

import React, { useState, useEffect } from "react";
import { View, TouchableOpacity, Text, Platform } from "react-native";
import { Picker } from "@react-native-picker/picker";
import moment from "moment";
import BottomSheetModal from "@/src/components/ui/BottomSheetModal"; // 껍데기 가져오기

// Props는 그대로 유지 (부모는 바뀐 걸 모르게 함)
interface DatePickerModalProps {
  visible: boolean;
  currentDate: string;
  onClose: () => void;
  onConfirm: (year: number, month: number) => void;
}

export default function DatePickerModal({
  visible,
  currentDate,
  onClose,
  onConfirm,
}: DatePickerModalProps) {
  const years = Array.from({ length: 11 }, (_, i) => 2020 + i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  const [selectedYear, setSelectedYear] = useState(2025);
  const [selectedMonth, setSelectedMonth] = useState(1);

  useEffect(() => {
    if (visible) {
      const m = moment(currentDate);
      setSelectedYear(m.year());
      setSelectedMonth(m.month() + 1);
    }
  }, [visible, currentDate]);

  const handleConfirm = () => {
    onConfirm(selectedYear, selectedMonth);
    onClose(); // 여기선 그냥 닫기만 호출하면 껍데기가 애니메이션 처리함
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="다른 날짜 구슬 보기"
    >
      {/* 여기서부터는 순수 컨텐츠(알맹이)만 작성 */}
      <View className="flex-row justify-between mb-4 space-x-3">
        <View className="flex-1 rounded-xl overflow-hidden justify-center h-[150px]">
          <Picker
            selectedValue={selectedYear}
            onValueChange={setSelectedYear}
            style={{ height: Platform.OS === "ios" ? 150 : 50 }}
            itemStyle={{ color: "#4A5086", fontSize: 18, fontWeight: "600" }}
          >
            {years.map((y) => (
              <Picker.Item key={y} label={`${y}년`} value={y} />
            ))}
          </Picker>
        </View>

        <View className="flex-1 rounded-xl overflow-hidden justify-center h-[150px]">
          <Picker
            selectedValue={selectedMonth}
            onValueChange={setSelectedMonth}
            style={{ height: Platform.OS === "ios" ? 150 : 50 }}
            itemStyle={{ color: "#4A5086", fontSize: 18, fontWeight: "600" }}
          >
            {months.map((m) => (
              <Picker.Item key={m} label={`${m}월`} value={m} />
            ))}
          </Picker>
        </View>
      </View>

      <TouchableOpacity
        onPress={handleConfirm}
        className="w-full bg-[#A29AE8] py-4 rounded-xl items-center"
      >
        <Text className="text-white font-bold text-lg">선택</Text>
      </TouchableOpacity>
    </BottomSheetModal>
  );
}
