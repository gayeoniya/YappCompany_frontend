import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Animated,
  PanResponder,
  Platform,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import moment from "moment";

interface DatePickerModalProps {
  visible: boolean;
  currentDate: string; // "YYYY-MM-DD"
  onClose: () => void;
  onConfirm: (year: number, month: number) => void;
}

export default function DatePickerModal({
  visible,
  currentDate,
  onClose,
  onConfirm,
}: DatePickerModalProps) {
  // 애니메이션 값 (0: 화면 아래 숨김, 1: 화면 노출)
  // panY: 제스처 이동 거리 + 등장 애니메이션 제어
  const panY = useRef(new Animated.Value(500)).current; // 초기값 500 (화면 아래)

  // 1. 등장 애니메이션 (Slide Up)
  useEffect(() => {
    if (visible) {
      // 모달이 열리면 panY를 0으로 만듦 (위로 올라옴)
      Animated.spring(panY, {
        toValue: 0,
        useNativeDriver: true,
        bounciness: 4, // 약간의 탄성
      }).start();
    }
  }, [visible]);

  // 2. 퇴장 애니메이션 (Slide Down)
  const closeWithAnimation = () => {
    Animated.timing(panY, {
      toValue: 500, // 다시 아래로 내림
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      onClose(); // 애니메이션 끝나면 실제 모달 닫기
    });
  };

  // 3. 제스처 핸들러 (Swipe Down to Close)
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        // 아래로 당길 때만(dy > 0) 움직임 허용
        if (gestureState.dy > 0) {
          panY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        // 100px 이상 당기면 닫기
        if (gestureState.dy > 100) {
          closeWithAnimation();
        } else {
          // 아니면 원위치
          Animated.spring(panY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  // 데이터 준비
  const years = Array.from({ length: 11 }, (_, i) => 2020 + i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  const currentMoment = moment(currentDate);
  const [selectedYear, setSelectedYear] = useState(currentMoment.year());
  const [selectedMonth, setSelectedMonth] = useState(currentMoment.month() + 1);

  // 모달 열릴 때 선택값 초기화
  useEffect(() => {
    if (visible) {
      const m = moment(currentDate);
      setSelectedYear(m.year());
      setSelectedMonth(m.month() + 1);
    }
  }, [visible, currentDate]);

  return (
    <Modal
      visible={visible}
      transparent={true} // 투명 배경
      animationType="fade" // 배경은 페이드 효과
      onRequestClose={closeWithAnimation}
    >
      {/* 배경 오버레이 (클릭 시 닫기) */}
      <TouchableOpacity
        className="flex-1 bg-black/50 justify-end"
        activeOpacity={1}
        onPress={closeWithAnimation}
      >
        {/* 모달 컨텐츠 (터치 전파 방지) */}
        <TouchableOpacity activeOpacity={1} onPress={() => {}}>
          <Animated.View
            style={{ transform: [{ translateY: panY }] }}
            className="bg-white rounded-t-3xl pt-2 pb-10 px-6"
          >
            {/* 핸들바 */}
            <View
              {...panResponder.panHandlers}
              className="w-full h-8 items-center justify-center"
            >
              <View className="w-12 h-1 mb-4 bg-gray-300 rounded-full" />
            </View>

            {/* 타이틀 */}
            <Text className="text-2xl font-medium text-[#4A5086] mb-4 text-left pl-2">
              다른 날짜 구슬 보기
            </Text>

            {/* Native Picker 영역 */}
            <View className="flex-row justify-between mb-4 space-x-3">
              {/* 년도 피커 */}
              <View className="flex-1 rounded-xl overflow-hidden justify-center h-[150px]">
                <Picker
                  selectedValue={selectedYear}
                  onValueChange={(itemValue) => setSelectedYear(itemValue)}
                  style={{
                    width: "100%",
                    height: Platform.OS === "ios" ? 150 : 50,
                  }}
                  itemStyle={{
                    color: "#4A5086",
                    fontSize: 18,
                    fontWeight: "600",
                  }} // iOS 스타일
                  dropdownIconColor="#4A5086" // Android 아이콘 색상
                >
                  {years.map((year) => (
                    <Picker.Item
                      key={year}
                      label={`${year}년`}
                      value={year}
                      color="#4A5086" // Android 텍스트 색상
                    />
                  ))}
                </Picker>
              </View>

              {/* 월 피커 */}
              <View className="flex-1 rounded-xl overflow-hidden justify-center h-[150px]">
                <Picker
                  selectedValue={selectedMonth}
                  onValueChange={(itemValue) => setSelectedMonth(itemValue)}
                  style={{
                    width: "100%",
                    height: Platform.OS === "ios" ? 150 : 50,
                  }}
                  itemStyle={{
                    color: "#4A5086",
                    fontSize: 18,
                    fontWeight: "600",
                  }}
                  dropdownIconColor="#4A5086"
                >
                  {months.map((month) => (
                    <Picker.Item
                      key={month}
                      label={`${month}월`}
                      value={month}
                      color="#4A5086"
                    />
                  ))}
                </Picker>
              </View>
            </View>

            {/* 선택 버튼 */}
            <TouchableOpacity
              onPress={() => {
                onConfirm(selectedYear, selectedMonth);
                closeWithAnimation(); // 확인 후 닫기
              }}
              className="w-full bg-[#A29AE8] py-4 rounded-xl items-center"
            >
              <Text className="text-white font-bold text-lg">선택</Text>
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
