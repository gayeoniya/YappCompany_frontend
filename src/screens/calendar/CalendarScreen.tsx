import React, { useState, useCallback } from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { CalendarList, LocaleConfig, DateData } from "react-native-calendars";
import { SafeAreaView } from "react-native-safe-area-context";
import { DayProps } from "react-native-calendars/src/calendar/day";
import moment from "moment";
import { Ionicons } from "@expo/vector-icons";

import CustomHeader from "@/src/components/ui/CustomHeader";
import { BellIcon } from "@/src/components/icons";
import DiaryPopup, { DiaryData } from "@/src/components/ui/DiaryPopup";
import { getBubbleImage } from "@/src/constants/bubble";

// 1. 한국어 설정
LocaleConfig.locales["ko"] = {
  monthNames: [
    "1월",
    "2월",
    "3월",
    "4월",
    "5월",
    "6월",
    "7월",
    "8월",
    "9월",
    "10월",
    "11월",
    "12월",
  ],
  monthNamesShort: [
    "1월",
    "2월",
    "3월",
    "4월",
    "5월",
    "6월",
    "7월",
    "8월",
    "9월",
    "10월",
    "11월",
    "12월",
  ],
  dayNames: [
    "일요일",
    "월요일",
    "화요일",
    "수요일",
    "목요일",
    "금요일",
    "토요일",
  ],
  dayNamesShort: ["일", "월", "화", "수", "목", "금", "토"],
  today: "오늘",
};
LocaleConfig.defaultLocale = "ko";

// 2. 더미 데이터
const DUMMY_DIARIES: Record<string, DiaryData> = {
  "2025-01-01": {
    id: 1,
    date: "2025-01-01",
    content: "새해 첫날!",
    emotion: 0,
  },
  "2025-01-03": { id: 2, date: "2025-01-03", content: "우울해...", emotion: 1 },
  "2025-01-05": { id: 3, date: "2025-01-05", content: "ㅋㅋㅋ", emotion: 2 },
  "2025-01-11": { id: 4, date: "2025-01-11", content: "설렌다!", emotion: 5 },
};

// 기본 이미지
const NONE_IMAGE = require("@/src/assets/bubble/없음.png");

// 3. [NEW] 요일 커스텀 헤더 컴포넌트
const WEEK_DAYS = ["일", "월", "화", "수", "목", "금", "토"];

const WeekDaysHeader = () => {
  return (
    // 배경색이나 패딩 등 레이아웃 자유롭게 수정 가능
    <View className="flex-row justify-between items-center py-2 px-4 bg-white">
      {WEEK_DAYS.map((day, index) => {
        // 요일별 색상 커스텀 로직
        let textColorClass = "text-[#0F0F0F]"; // 평일 (회색)

        if (day === "일") textColorClass = "text-[#FF6B6B]"; // 일요일 (빨강)
        else if (day === "토") textColorClass = "text-[#5F51E8]"; // 토요일 (보라/파랑)

        return (
          <View key={index} className="flex-1 items-center justify-center">
            <Text className={`text-md font-semibold ${textColorClass}`}>
              {day}
            </Text>
          </View>
        );
      })}
    </View>
  );
};

// 4. CustomDay 컴포넌트 (Memoization)
const CustomDay = React.memo(
  ({
    date,
    state,
    diary,
    isSelected,
    onPress,
  }: {
    date?: DateData;
    state?: string;
    diary?: DiaryData;
    isSelected: boolean;
    onPress: (date: DateData) => void;
  }) => {
    if (!date) return <View style={{ width: 45, height: 50 }} />;

    const isToday = state === "today";

    return (
      <TouchableOpacity
        onPress={() => onPress(date)}
        activeOpacity={0.7}
        className="w-[45px] items-center justify-center pb-2"
      >
        <View className="w-12 h-12 mb-1 relative justify-center items-center">
          <Image
            source={NONE_IMAGE}
            className="w-full h-full absolute"
            resizeMode="contain"
          />
          {diary && (
            <Image
              source={getBubbleImage(diary.emotion)}
              className="w-full h-full absolute z-10"
              resizeMode="contain"
            />
          )}
        </View>

        <Text
          className={`text-sm font-medium ${
            state === "disabled"
              ? "text-gray-300"
              : isSelected
              ? "text-[#5F51E8] font-bold"
              : isToday
              ? "text-[#5F51E8] font-bold"
              : "text-[#4A5086]"
          }`}
        >
          {date.day}
        </Text>
      </TouchableOpacity>
    );
  },
  (prev, next) => {
    const isSameDate = prev.date?.dateString === next.date?.dateString;
    const isSameState = prev.state === next.state;
    const isSameSelection = prev.isSelected === next.isSelected;
    const prevDiaryId = prev.diary?.id;
    const nextDiaryId = next.diary?.id;
    const prevEmotion = prev.diary?.emotion;
    const nextEmotion = next.diary?.emotion;
    const isSameDiary =
      prevDiaryId === nextDiaryId && prevEmotion === nextEmotion;

    return isSameDate && isSameState && isSameSelection && isSameDiary;
  }
);

export default function CalendarScreen() {
  const [currentMonth, setCurrentMonth] = useState(
    moment().format("YYYY-MM-DD")
  );
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  const handleDayPress = useCallback((day: DateData) => {
    const diary = DUMMY_DIARIES[day.dateString];
    if (diary) {
      setSelectedDiary(diary);
      setIsPopupVisible(true);
    } else {
      setSelectedDate(day.dateString);
    }
  }, []);

  const renderDay = useCallback(
    ({ date, state }: DayProps & { date?: DateData }) => {
      const dateStr = date?.dateString || "";
      return (
        <CustomDay
          date={date}
          state={state}
          diary={DUMMY_DIARIES[dateStr]}
          isSelected={selectedDate === dateStr}
          onPress={handleDayPress}
        />
      );
    },
    [selectedDate, handleDayPress]
  );

  const addMonth = (val: number) => {
    const newDate = moment(currentMonth)
      .add(val, "months")
      .format("YYYY-MM-DD");
    setCurrentMonth(newDate);
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <CustomHeader
        title="캘린더"
        right={<BellIcon size={24} color="#4A5086" />}
        onRightPress={() => console.log("알림 클릭")}
      />

      <View className="flex-1">
        {/* 1. 년/월 네비게이션 헤더 */}
        <View className="flex-row justify-between items-center px-6 py-4 bg-white my-2">
          <TouchableOpacity
            onPress={() => addMonth(-1)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-back" size={24} color="#5F51E8" />
          </TouchableOpacity>

          <Text className="text-2xl font-bold text-[#4A5086]">
            {moment(currentMonth).format("YYYY년 MM월")}
          </Text>

          <TouchableOpacity
            onPress={() => addMonth(1)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-forward" size={24} color="#5F51E8" />
          </TouchableOpacity>
        </View>

        {/* 2. [NEW] 커스텀 요일 헤더 (여기 추가됨) */}
        <WeekDaysHeader />

        {/* 3. 캘린더 리스트 */}
        <CalendarList
          current={currentMonth}
          dayComponent={renderDay}
          horizontal={true}
          pagingEnabled={true}
          pastScrollRange={12}
          futureScrollRange={12}
          scrollEnabled={true}
          showScrollIndicator={false}
          renderHeader={() => null}
          hideArrows={true}
          // [중요] 기본 요일 헤더 숨기기
          hideDayNames={true}
          onVisibleMonthsChange={(months) => {
            if (months && months.length > 0) {
              setCurrentMonth(months[0].dateString);
            }
          }}
          theme={{
            backgroundColor: "#FFFFFF",
            calendarBackground: "#FFFFFF",
            // textSectionTitleColor 등은 커스텀 헤더 사용으로 인해 무시됨
            todayTextColor: "#5F51E8",
            dayTextColor: "#2d4150",
            textDisabledColor: "#d9e1e8",
            textDayFontWeight: "600",
            textDayFontSize: 16,
          }}
        />
      </View>

      <DiaryPopup
        isVisible={isPopupVisible}
        onClose={() => setIsPopupVisible(false)}
        data={selectedDiary}
        onFavorite={(id) => console.log("좋아요:", id)}
        onDelete={(id) => console.log("삭제:", id)}
      />
    </SafeAreaView>
  );
}
