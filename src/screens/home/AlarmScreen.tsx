import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { LeftArrowIcon } from "@/src/components/icons";
import { SafeAreaView } from "react-native-safe-area-context";
import DiaryPopup, { DiaryData } from "@/src/components/ui/DiaryPopup";

type AlarmItem =
  | { type: "friend_request"; name: string; message: string; id: number }
  | (DiaryData & { type: "item_received"; name: string; message: string });

// 테스트용
const INITIAL_ALARM_DATA: AlarmItem[] = [
  {
    id: 1,
    type: "friend_request",
    name: "김가연",
    message: "님에게 친구 요청이 왔어요.",
  },
  {
    id: 2,
    type: "item_received",
    name: "장호빈",
    message: "님이 일기 구슬을 보냈어요.",
    content: "와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네 ㅋㅋ",
    from: "호빈이",
    date: new Date().toISOString(), 
    emotion: 0, // 기쁨 
    isFavorite: false,
  },
  {
    id: 3,
    type: "item_received",
    name: "서연이",
    message: "님이 일기 구슬을 보냈어요.",
    content:
      "오늘은 날씨가 너무 좋아서 산책을 다녀왔어. 너도 오늘 하루 즐겁게 보냈니? 다음에 같이 가자!",
    from: "서연이",
    date: new Date().toISOString(),
    emotion: 1, // 슬픔 
    isFavorite: false,
  },
];

export default function AlarmScreen() {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState(INITIAL_ALARM_DATA);
  const [clickedId, setClickedId] = useState<number | string | null>(null);
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  const closeDiaryModal = () => {
    setDiaryModalOpen(false);
    setSelectedDiary(null);
  };

  const removeNotification = (id: number | string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  /** 알람 클릭 핸들러*/
  const handleAlarmClick = (item: AlarmItem) => {
    setClickedId(item.id);

    if (item.type === "item_received") {
      setSelectedDiary(item as DiaryData);
      setDiaryModalOpen(true);

      setTimeout(() => removeNotification(item.id), 100);
    } else {
      console.log("친구 요청으로 이동");
      setTimeout(() => removeNotification(item.id), 100);
    }

    setTimeout(() => setClickedId(null), 100);
  };

  const renderItem = ({ item }: { item: AlarmItem }) => {
    const isClicked = clickedId === item.id;
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => handleAlarmClick(item)}
        className={`flex-row items-center px-6 py-[18px] border-b border-[#F5F5F5] ${
          isClicked ? "bg-[#E8EAF6]" : "bg-white"
        }`}
      >
        <View className="w-12 h-12 rounded-full bg-[#EAEAEA] items-center justify-center overflow-hidden">
          <Image
            source={require("@/src/assets/img/profile.png")}
            className="w-full h-full"
            resizeMode="contain"
          />
        </View>
        <View className="ml-4 flex-1">
          <Text className="text-[15px] text-[#333333] leading-5">
            <Text className="font-bold">{item.name} </Text>
            {item.message}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* 팝업 연결 */}
      <DiaryPopup
        isVisible={diaryModalOpen}
        onClose={closeDiaryModal}
        data={selectedDiary}
        isReceived={true} 
      />

      <CustomHeader
        left={<LeftArrowIcon />}
        onLeftPress={() => navigation.goBack()}
        title={"알림"}
      />

      {notifications.length > 0 ? (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-gray-400">확인할 알림이 없습니다.</Text>
        </View>
      )}
    </SafeAreaView>
  );
}