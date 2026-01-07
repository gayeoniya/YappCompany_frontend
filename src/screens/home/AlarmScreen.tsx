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
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { LeftArrowIcon } from "@/src/components/icons";
import { SafeAreaView } from "react-native-safe-area-context";

// 테스트 데이터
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

  // 상태 관리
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
    // 클릭 효과 (배경색 변경)
    setClickedId(item.id);

    // 구슬(일기) 도착 알림인 경우
    if (item.type === "item_received") {
      setTimeout(() => {
        setSelectedDiary(item);
        setDiaryModalOpen(true);
        removeNotification(item.id);
        setClickedId(null);
      }, 300);
      return;
    }

    // 일반 알림인 경우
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
        // 조건부 스타일링: 클릭 시 배경색 변경
        className={`flex-row items-center px-6 py-[18px] border-b border-[#F5F5F5] ${
          isClicked ? "bg-[#E8EAF6]" : "bg-white"
        }`}
      >
        {/* 프로필 이미지 영역 */}
        <View className="w-12 h-12 rounded-full bg-[#EAEAEA] items-center justify-center overflow-hidden">
          <Image
            source={require("@/src/assets/img/profile.png")}
            className="w-full h-full"
            resizeMode="contain"
          />
        </View>

        {/* 텍스트 내용 */}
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
          {/* 바깥 영역 터치 시 닫기 */}
          <Pressable
            className="absolute top-0 bottom-0 left-0 right-0"
            onPress={closeDiaryModal}
          />

          <View style={{ opacity: isImageLoaded ? 1 : 0 }}>
            <ImageBackground
              source={require("@/src/assets/img/설렘+웃낌.png")}
              resizeMode="stretch"
              className="w-[330px] h-[467px]"
              onLoadEnd={() => setIsImageLoaded(true)} // 이미지 로딩 완료 시 호출
            >
              {/* 1. 날짜 및 시간 헤더 */}
              <View className="absolute top-[18px] left-[22px] flex-row items-baseline gap-2.5">
                <View className="flex-row items-center gap-2.5">
                  <Text className="text-base font-semibold text-[#111]">
                    2025. 11. 7. MON
                  </Text>
                  <Text className="text-[11px] font-semibold text-[#222]">
                    8:25 PM
                  </Text>
                </View>
              </View>

              {/* 2. 닫기 버튼 */}
              <TouchableOpacity
                onPress={closeDiaryModal}
                className="absolute top-[15px] right-[22px] w-7 h-7 rounded-full items-center justify-center"
              >
                <Image
                  source={require("@/src/assets/img/cancel.png")}
                  className="w-[27px] h-[27px]"
                />
              </TouchableOpacity>

              {/* 3. 본문 (스크롤 가능) */}
              <View className="absolute top-[64px] left-[34px] right-[34px] bottom-[74px] p-2.5">
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerClassName="pb-2"
                  removeClippedSubviews={true}
                >
                  <Text className="text-[15px] text-[#111] leading-[22px]">
                    와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                    ㅋㅋ 와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이
                    들어가네 ㅋㅋ와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면
                    3점슛이 들어가네 ㅋㅋ와 진짜 오늘 농구 찢었다 ㅏ 던지기만
                    하면 3점슛이 들어가네 ㅋㅋ와 진짜 오늘 농구 찢었다 ㅏ
                    던지기만 하면 3점슛이 들어가네 ㅋㅋ와 진짜 오늘 농구 찢었다
                    ㅏ 던지기만 하면 3점슛이 들어가네 ㅋㅋ와 진짜 오늘 농구
                    찢었다 ㅏ 던지기만 하면 3점슛이 들어가네 ㅋㅋ와 진짜 오늘
                    농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네 ㅋㅋ와 진짜
                    오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네 ㅋㅋ와
                    진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                    ㅋㅋ와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이
                    들어가네 ㅋㅋ
                  </Text>
                </ScrollView>
              </View>

              {/* 4. 푸터 (FROM) */}
              <View className="absolute bottom-[25px] right-[22px]">
                <Text className="text-[15px] font-semibold text-[#111]">
                  FROM. 서연이
                </Text>
              </View>
            </ImageBackground>
          </View>
        </View>
      </Modal>

      {/* --- [헤더] --- */}
      <CustomHeader
        left={<LeftArrowIcon />}
        onLeftPress={() => navigation.goBack()}
        title={"알림"}
      />

      {/* --- [리스트] --- */}
      {notifications.length > 0 ? (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerClassName="pb-5" // paddingBottom: 20
        />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-gray-400">확인할 알림이 없습니다.</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
