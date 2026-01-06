import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  Modal,
  Pressable,
  ImageBackground,
  ScrollView,
  Dimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { LeftArrowIcon } from "@/src/components/icons";
import { SafeAreaView } from "react-native-safe-area-context";

// 1. 화면 너비 및 비율 계산을 위한 설정
const { width: SCREEN_WIDTH } = Dimensions.get("window");
const MODAL_WIDTH = SCREEN_WIDTH * 0.85;
const IMAGE_ASPECT_RATIO = 330 / 467;

const INITIAL_ALARM_DATA = [
  {
    id: 1,
    type: "friend_request",
    name: "김가연",
    message: "님에게 친구 요청이 왔어요.",
  },
  {
    id: 2,
    type: "friend_request",
    name: "김서연",
    message: "님에게 친구 요청이 왔어요.",
  },
  {
    id: 3,
    type: "friend_request",
    name: "장호빈",
    message: "님에게 친구 요청이 왔어요.",
  },
  {
    id: 4,
    type: "item_received",
    name: "장호빈",
    message: "님이 구슬을 보냈어요.",
  },
];

type NotificationItem = (typeof INITIAL_ALARM_DATA)[number];

export default function AlarmScreen() {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState(INITIAL_ALARM_DATA);
  const [clickedId, setClickedId] = useState<number | null>(null);
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<NotificationItem | null>(
    null
  );
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  const closeDiaryModal = () => {
    setDiaryModalOpen(false);
    setSelectedDiary(null);
    setIsImageLoaded(false);
  };

  const removeNotification = (id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleAlarmClick = (item: NotificationItem) => {
    setClickedId(item.id);
    if (item.type === "item_received") {
      setTimeout(() => {
        setSelectedDiary(item);
        setDiaryModalOpen(true);
        removeNotification(item.id);
        setClickedId(null);
      }, 300);
      return;
    }
    setTimeout(() => {
      removeNotification(item.id);
      setClickedId(null);
    }, 300);
  };

  const renderItem = ({ item }: { item: NotificationItem }) => {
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
      {/* --- [모달] 일기 팝업 --- */}
      <Modal
        animationType="fade"
        transparent
        visible={diaryModalOpen}
        onRequestClose={closeDiaryModal}
      >
        <View className="flex-1 bg-black/35 justify-center items-center px-6">
          <Pressable className="absolute inset-0" onPress={closeDiaryModal} />

          <View
            style={{
              opacity: isImageLoaded ? 1 : 0,
              width: MODAL_WIDTH,
              aspectRatio: IMAGE_ASPECT_RATIO,
            }}
          >
            <ImageBackground
              source={require("@/src/assets/img/설렘+웃낌.png")}
              resizeMode="stretch"
              className="w-full h-full"
              onLoadEnd={() => setIsImageLoaded(true)}
            >
              {/* 1. 날짜 및 시간 헤더 */}
              <View className="absolute top-[4%] left-[7%] flex-row items-baseline gap-2">
                <Text className="text-[16px] font-semibold text-[#111]">
                  2025. 11. 7. MON
                </Text>
                <Text className="text-[11px] font-semibold text-[#222]">
                  8:25 PM
                </Text>
              </View>

              {/* 2. 닫기 버튼 */}
              <TouchableOpacity
                onPress={closeDiaryModal}
                className="absolute top-[3%] right-[5%] w-10 h-10 items-center justify-center"
              >
                <Image
                  source={require("@/src/assets/img/cancel.png")}
                  style={{ width: "60%", height: "60%" }}
                  resizeMode="contain"
                />
              </TouchableOpacity>

              {/* 3. 본문 스크롤 영역*/}
              <View className="absolute top-[18%] left-[16%] right-[16%] bottom-[16%]">
                <ScrollView showsVerticalScrollIndicator={false}>
                  <Text className="text-[14px] text-[#111] leading-[24px]">
                    와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                    ㅋㅋ...
                  </Text>
                </ScrollView>
              </View>

              {/* 4. 푸터 */}
              <View className="absolute bottom-[5%] right-[7%]">
                <Text className="text-[15px] font-semibold text-[#111]">
                  FROM. 서연이
                </Text>
              </View>
            </ImageBackground>
          </View>
        </View>
      </Modal>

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
          contentContainerClassName="pb-5"
        />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-gray-400">확인할 알림이 없습니다.</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
