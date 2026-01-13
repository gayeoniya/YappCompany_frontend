import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "@/src/navigation/types";
import { CalendarList, LocaleConfig, DateData } from "react-native-calendars";
import { SafeAreaView } from "react-native-safe-area-context";
import { DayProps } from "react-native-calendars/src/calendar/day";
import moment from "moment";
import { Ionicons } from "@expo/vector-icons";

import CustomHeader from "@/src/components/ui/CustomHeader";
import { LogoIcon } from "@/src/components/icons";
import DiaryPopup, { DiaryData } from "@/src/components/ui/DiaryPopup";
import { getBubbleImage } from "@/src/constants/bubble";
import DatePickerModal from "@/src/components/ui/DatePickerModal";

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

// 3. 요일 헤더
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

// 4. CustomDay (최적화 버전)
const CustomDay = React.memo(
  ({ date, state, diary, isSelected, onPress }: any) => {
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
              {!isImageLoaded && (
                <View className="absolute w-full h-full bg-gray-200 rounded-full animate-pulse" />
              )}
              <Image
                source={getBubbleImage(diary.emotion)}
                className="w-full h-full"
                resizeMode="contain"
                onLoadEnd={() => setIsImageLoaded(true)}
              />
            </>
          ) : (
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
      prev.diary?.id === next.diary?.id
    );
  }
);

export default function CalendarScreen() {
  // [State 1] 캘린더 제어용
  const [currentDate, setCurrentDate] = useState(moment().format("YYYY-MM-DD"));

  // [State 2] 헤더 표시용
  const [headerDate, setHeaderDate] = useState(moment().format("YYYY-MM-DD"));

  // [State 3] 로딩 커튼 (초기 진입 시 true)
  const [isLoading, setIsLoading] = useState(true);

  // [State 4] 캘린더 강제 리마운트 키 (범위 이탈 방지용)
  const [calendarKey, setCalendarKey] = useState(0);

  // UI 상태들
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);
  const [isPickerVisible, setPickerVisible] = useState(false);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // 1. 공통 이동 로직
  // forceRemount: 먼 거리 이동(피커) 시 true로 설정하여 캘린더를 새로고침
  const moveToDate = (targetDate: string, forceRemount = false) => {
    if (targetDate === currentDate && !forceRemount) return;

    setIsLoading(true);
    setHeaderDate(targetDate);

    setTimeout(() => {
      setCurrentDate(targetDate);
      if (forceRemount) {
        // 키를 변경하여 강제 리마운트 (범위 재설정)
        setCalendarKey((prev) => prev + 1);
      }
    }, 50);
  };

  const handleDayPress = useCallback(
    (day: DateData) => {
      const diary = DUMMY_DIARIES[day.dateString];

      if (diary) {
        // 1. 기억이 있으면 -> DailyMemory 스크린으로 이동
        navigation.navigate("DailyMemory", { date: day.dateString });
      } else {
        // 2. 기억이 없으면 -> 아무 행동도 하지 않음 (return)
        return;
      }
    },
    [navigation]
  ); // navigation은 의존성에 포함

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

  // 화살표 이동 (1달 차이 -> 리마운트 없이 스크롤 이동)
  const addMonth = (val: number) => {
    const newDate = moment(headerDate).add(val, "months").format("YYYY-MM-DD");
    moveToDate(newDate, false);
  };

  // 피커 이동 (먼 거리 가능성 높음 -> 안전하게 리마운트)
  const handlePickerConfirm = (year: number, month: number) => {
    const newDate = moment(`${year}-${month}-01`, "YYYY-M-D").format(
      "YYYY-MM-DD"
    );
    setPickerVisible(false);

    // 현재 보고 있는 달과 같으면 무시
    if (moment(newDate).isSame(headerDate, "month")) return;

    // 피커 이동은 무조건 리마운트하여 범위 버그 방지
    moveToDate(newDate, true);
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <CustomHeader title={<LogoIcon size={75} />} />

      {/* [수정] overflow-hidden으로 로딩 인디케이터가 밖으로 삐져나가는 것 방지 */}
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

        {/* [로딩 커튼] 레이아웃 중앙 정렬 수정 */}
        {isLoading && (
          <View className="absolute inset-0 z-50 bg-white justify-center items-center">
            <ActivityIndicator size="large" color="#5F51E8" />
          </View>
        )}

        <CalendarList
          // [핵심 1] 키 변경 시 컴포넌트 전체 재생성 (Range Reset)
          key={calendarKey}
          current={currentDate}
          dayComponent={renderDay}
          horizontal={true}
          pagingEnabled={true}
          // RAM 최적화
          windowSize={5}
          initialNumToRender={3}
          maxToRenderPerBatch={1}
          removeClippedSubviews={true}
          // 범위 설정 (재생성 시 이 범위가 다시 현재 날짜 기준으로 잡힘)
          pastScrollRange={24}
          futureScrollRange={23}
          scrollEnabled={true}
          showScrollIndicator={false}
          renderHeader={() => null}
          hideArrows={true}
          hideDayNames={true}
          // 스크롤 시 헤더만 변경
          onVisibleMonthsChange={(months) => {
            if (months && months.length > 0) {
              setHeaderDate(months[0].dateString);
            }
          }}
          // 로딩 완료 처리
          onLayout={() => {
            if (isLoading) {
              setTimeout(() => setIsLoading(false), 200);
            }
          }}
          // [핵심 2] 헤더 텍스트 완전 숨김 (스타일 + 투명 속성)
          monthFormat={""}
          theme={{
            backgroundColor: "#FFFFFF",
            calendarBackground: "#FFFFFF",
            todayTextColor: "#5F51E8",
            dayTextColor: "#2d4150",
            textDisabledColor: "#d9e1e8",
            textDayFontWeight: "600",
            textDayFontSize: 16,

            // 텍스트 투명화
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
