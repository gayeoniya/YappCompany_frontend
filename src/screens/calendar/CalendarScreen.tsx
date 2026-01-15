import React, { useState, useCallback, useEffect, useMemo } from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "@/src/navigation/types";
import { CalendarList, LocaleConfig, DateData } from "react-native-calendars";
import { SafeAreaView } from "react-native-safe-area-context";
import { DayProps } from "react-native-calendars/src/calendar/day";
import moment from "moment";
import { Ionicons } from "@expo/vector-icons";

import CustomHeader from "@/src/components/ui/CustomHeader";
import { LogoIcon } from "@/src/components/icons";
import { MemoData } from "@/src/screens/memory/MemoPopupScreen";
import DatePickerModal from "@/src/components/ui/DatePickerModal";

import { getBubbleImage } from "@/src/constants/bubble";
import { getMemoryMonth } from "@/src/api/calendar";

import HeaderAlarmButton from "@/src/components/ui/HeaderAlarmButton";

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

const WEEK_DAYS = ["일", "월", "화", "수", "목", "금", "토"];
const WeekDaysHeader = () => {
  return (
    <View className="flex-row justify-between items-center px-4 py-2 bg-white">
      {WEEK_DAYS.map((day, index) => {
        let textColorClass = "text-gray-400";
        if (day === "일") textColorClass = "text-red-400";
        else if (day === "토") textColorClass = "text-indigo-500";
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

// ----------------------------------------------------------------------
// CustomDay: 선택됨(isSelected) or 오늘(isToday) -> 연보라색 배경
// ----------------------------------------------------------------------
const CustomDay = React.memo(
  ({ date, state, diary, isSelected, onPress }: any) => {
    if (!date) return <View className="w-14 h-12" />;

    const isToday = state === "today";
    const bubbleSource = diary ? getBubbleImage(diary.emotion) : null;

    return (
      <TouchableOpacity
        onPress={() => onPress(date)}
        activeOpacity={0.7}
        // 선택된 경우에만 전체 배경(연보라) 적용
        className={`w-14 items-center justify-center py-1 ${isSelected ? "bg-[#EEECF9] rounded-2xl" : ""
          }`}
      >
        {/* 오늘 날짜인 경우 숫자를 감싸는 작은 원(진한 보라) 추가 */}
        <View
          className={`items-center justify-center w-6 h-6 rounded-full ${isToday ? "bg-[#5F51E8]" : "bg-transparent"
            }`}
        >
          <Text
            className={`text-sm font-medium ${state === "disabled"
              ? "text-gray-300"
              : isToday
                ? "text-white font-bold" // 오늘은 흰색 글씨
                : isSelected
                  ? "text-[#5F51E8] font-bold" // 선택된 날은 보라색 글씨
                  : "text-gray-600"
              }`}
          >
            {date.day}
          </Text>
        </View>
        {/* 구슬 이미지 영역 */}
        <View className="w-9 h-9 mb-1 relative justify-center items-center">
          {diary && bubbleSource ? (
            <Image
              source={bubbleSource}
              className="w-full h-full"
              resizeMode="contain"
              fadeDuration={0}
            />
          ) : (
            <View className="w-full h-full" />
          )}
        </View>
      </TouchableOpacity>
    );
  },
  (prev, next) => {
    return (
      prev.date?.dateString === next.date?.dateString &&
      prev.state === next.state &&
      prev.isSelected === next.isSelected &&
      prev.diary?.emotion === next.diary?.emotion
    );
  }
);

export default function CalendarScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [currentDate, setCurrentDate] = useState(moment().format("YYYY-MM-DD"));
  const [headerDate, setHeaderDate] = useState(moment().format("YYYY-MM-DD"));
  const [calendarKey, setCalendarKey] = useState(0);

  const [diaries, setDiaries] = useState<Record<string, MemoData>>({});
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [isPickerVisible, setPickerVisible] = useState(false);

  // 선택된 날짜 마킹 (화면 갱신용)
  const markedDates = useMemo(() => {
    const marks: any = {};
    if (selectedDate) {
      marks[selectedDate] = { selected: true };
    }
    return marks;
  }, [selectedDate]);

  const fetchMonthData = useCallback(async (dateString: string) => {
    try {
      // 1. API 호출용 포맷 (예: "2026-1")
      const monthStr = moment(dateString).format("YYYY-M");

      // 2. State 청소용 키 (예: "2026-01") - 이 달의 기존 데이터 삭제를 위해 필요
      const targetMonthKey = moment(dateString).format("YYYY-MM");

      const data = await getMemoryMonth(monthStr);
      const fetchedMemories: any[] = Array.isArray(data)
        ? data
        : data.memories || [];

      const processedDiaries: Record<string, MemoData> = {};

      fetchedMemories.forEach((memory) => {
        const rawDate = memory.created_at || memory.date;
        if (!rawDate) return;

        const dateKey = rawDate.split("T")[0];
        const emotionVal = Number(memory.emotion);

        processedDiaries[dateKey] = {
           id: -1, 
           date: dateKey,
           content: "", 
           emotion: isNaN(emotionVal) ? 0 : emotionVal, 
           isFavorite: false,
           diaryImage: null
        };
      });

      setDiaries((prev) => {
        const nextState = { ...prev };

        // 1. 기존 데이터(nextState) 중에서 현재 달(targetMonthKey)에 해당하는 건 다 지움
        Object.keys(nextState).forEach((key) => {
          if (key.startsWith(targetMonthKey)) {
            delete nextState[key];
          }
        });

        // 2. 그 다음 최신 서버 데이터(processedDiaries)를 덮어씌움
        return { ...nextState, ...processedDiaries };
      });
    } catch (error) {
      console.error("Month fetch error:", error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchMonthData(headerDate);
    }, [headerDate, fetchMonthData])
  );

  const moveToDate = (targetDate: string, forceRemount = false) => {
    if (targetDate === currentDate && !forceRemount) return;
    setHeaderDate(targetDate);
    setTimeout(() => {
      setCurrentDate(targetDate);
      if (forceRemount) {
        setCalendarKey((prev) => prev + 1);
      }
    }, 50);
  };

  const handleDayPress = useCallback(
    (day: DateData) => {
      setSelectedDate(day.dateString); // 하이라이트 갱신

      const diary = diaries[day.dateString];
      if (diary) {
        // 애니메이션 없이 바로 이동 (빠름)
        navigation.navigate("DailyMemory", { date: day.dateString });
      }
    },
    [navigation, diaries]
  );

  const renderDay = useCallback(
    ({ date, state }: DayProps & { date?: DateData }) => {
      const dateStr = date?.dateString || "";
      return (
        <CustomDay
          date={date}
          state={state}
          diary={diaries[dateStr]}
          isSelected={selectedDate === dateStr}
          onPress={handleDayPress}
        />
      );
    },
    [selectedDate, handleDayPress, diaries]
  );

  const addMonth = (val: number) => {
    const newDate = moment(headerDate).add(val, "months").format("YYYY-MM-DD");
    moveToDate(newDate, false);
  };

  const handlePickerConfirm = (year: number, month: number) => {
    const newDate = moment(`${year}-${month}-01`, "YYYY-M-D").format(
      "YYYY-MM-DD"
    );
    setPickerVisible(false);
    if (moment(newDate).isSame(headerDate, "month")) return;
    moveToDate(newDate, true);
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <CustomHeader left={
                <View className="ml-1">
                  <TouchableOpacity onPress={() => navigation.navigate("Alarm")}>
                    <BellIcon />
                  </TouchableOpacity>
                </View>
              }
              title={<LogoIcon size={75} />} />

      <View className="flex-1 relative overflow-hidden">
        <View className="flex-row justify-between items-center px-4 py-4 bg-white mt-4 mb-2">
          <TouchableOpacity
            onPress={() => addMonth(-1)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-back" size={24} color="#4A5086" />
          </TouchableOpacity>
          <View className="flex-row items-center space-x-2 gap-1">
            <Text className="text-2xl font-bold text-[#4A5086]">
              {moment(headerDate).format("YYYY년 MM월")}
            </Text>
            <TouchableOpacity onPress={() => setPickerVisible(true)}>
              <Ionicons name="caret-down" size={24} color="#4A5086" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            onPress={() => addMonth(1)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-forward" size={24} color="#4A5086" />
          </TouchableOpacity>
        </View>

        <WeekDaysHeader />

        <CalendarList
          key={calendarKey}
          current={currentDate}
          dayComponent={renderDay}
          markedDates={markedDates}
          horizontal={true}
          pagingEnabled={true}
          removeClippedSubviews={false}
          windowSize={10}
          initialNumToRender={10}
          pastScrollRange={24}
          futureScrollRange={23}
          scrollEnabled={true}
          showScrollIndicator={false}
          renderHeader={() => null}
          hideArrows={true}
          hideDayNames={true}
          onVisibleMonthsChange={(months) => {
            if (months && months.length > 0) {
              setHeaderDate(months[0].dateString);
            }
          }}
          monthFormat={""}
          theme={{
            backgroundColor: "#FFFFFF",
            calendarBackground: "#FFFFFF",
            todayTextColor: "#5F51E8",
            dayTextColor: "#2d4150",
            textDisabledColor: "#d9e1e8",
            textDayFontWeight: "600",
            textDayFontSize: 16,
            monthTextColor: "transparent",
            textMonthFontSize: 0,
            textSectionTitleColor: "transparent",
          }}
        />
      </View>

      <DatePickerModal
        visible={isPickerVisible}
        currentDate={headerDate}
        onClose={() => setPickerVisible(false)}
        onConfirm={handlePickerConfirm}
      />
    </SafeAreaView>
  );
}
