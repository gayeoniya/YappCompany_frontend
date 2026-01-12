import React, { useState, useCallback } from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { CalendarList, LocaleConfig, DateData } from "react-native-calendars";
import { SafeAreaView } from "react-native-safe-area-context";
import { DayProps } from "react-native-calendars/src/calendar/day";
import moment from "moment";
import { Ionicons } from "@expo/vector-icons";

import CustomHeader from "@/src/components/ui/CustomHeader";
import { BellIcon, LogoIcon } from "@/src/components/icons";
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

// 3. 요일 헤더 컴포넌트 (리팩토링: 표준 클래스 사용)
const WEEK_DAYS = ["일", "월", "화", "수", "목", "금", "토"];
const WeekDaysHeader = () => {
  return (
    <View className="flex-row justify-between items-center px-4 py-2 bg-white">
      {WEEK_DAYS.map((day, index) => {
        let textColorClass = "text-gray-400"; // 기본 회색 (Tailwind color)
        if (day === "일") textColorClass = "text-red-400"; // 일요일
        else if (day === "토") textColorClass = "text-indigo-500"; // 토요일 (보라색 계열)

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

// 4. CustomDay 컴포넌트 (리팩토링: 표준 클래스 사용)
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
    if (!date) return <View className="w-11 h-12" />;

    const isToday = state === "today";
    const [isImageLoaded, setIsImageLoaded] = useState(false);

    return (
      <TouchableOpacity
        onPress={() => onPress(date)}
        activeOpacity={0.7}
        className="w-11 items-center justify-center"
      >
        <View className="w-11 h-11 mb-1 relative justify-center items-center">
          {diary ? (
            <>
              {/* 스켈레톤 */}
              {!isImageLoaded && (
                <View className="absolute w-full h-full bg-gray-200 rounded-full animate-pulse" />
              )}
              {/* 실제 이미지 */}
              <Image
                source={getBubbleImage(diary.emotion)}
                className="w-full h-full"
                resizeMode="contain"
                onLoadEnd={() => setIsImageLoaded(true)}
              />
            </>
          ) : (
            // 빈 공간 (Empty State)
            <View className="w-full h-full" />
          )}
        </View>

        <Text
          className={`text-sm font-medium ${
            state === "disabled"
              ? "text-gray-300"
              : isSelected
              ? "text-indigo-600 font-bold"
              : isToday
              ? "text-indigo-600 font-bold"
              : "text-gray-600"
          }`}
        >
          {date.day}
        </Text>
      </TouchableOpacity>
    );
  },
  (prev, next) => {
    return (
      prev.date?.dateString === next.date?.dateString &&
      prev.state === next.state &&
      prev.isSelected === next.isSelected &&
      prev.diary?.id === next.diary?.id &&
      prev.diary?.emotion === next.diary?.emotion
    );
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
      <CustomHeader title={<LogoIcon size={75} />} />

      <View className="flex-1">
        <View className="flex-row justify-between items-center px-4 py-4 bg-white mt-4 mb-2">
          <TouchableOpacity
            onPress={() => addMonth(-1)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-back" size={24} color="#4A5086" />
          </TouchableOpacity>

          <Text className="text-2xl font-bold text-[#4A5086]">
            {moment(currentMonth).format("YYYY년 MM월")}
          </Text>

          <TouchableOpacity
            onPress={() => addMonth(1)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-forward" size={24} color="#4A5086" />
          </TouchableOpacity>
        </View>

        {/* 요일 헤더 */}
        <WeekDaysHeader />

        {/* 캘린더 리스트 */}
        <CalendarList
          current={currentMonth}
          dayComponent={renderDay}
          horizontal={true}
          pagingEnabled={true}
          pastScrollRange={24}
          futureScrollRange={24}
          initialNumToRender={5}
          maxToRenderPerBatch={5}
          windowSize={5}
          removeClippedSubviews={true}
          scrollEnabled={true}
          showScrollIndicator={false}
          renderHeader={() => null}
          hideArrows={true}
          hideDayNames={true}
          onVisibleMonthsChange={(months) => {
            if (months && months.length > 0) {
              setCurrentMonth(months[0].dateString);
            }
          }}
          // [수정] 불필요한 패딩 초기화 코드 삭제
          // 기본 패딩을 유지하고 theme 색상만 지정
          theme={{
            backgroundColor: "#FFFFFF",
            calendarBackground: "#FFFFFF",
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
