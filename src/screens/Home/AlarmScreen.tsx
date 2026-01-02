import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
  Modal,
  Pressable,
  ImageBackground,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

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

  // 알람 리스트 상태
  const [notifications, setNotifications] = useState(INITIAL_ALARM_DATA);
  // 클릭된 아이템 ID (배경색 변경용)
  const [clickedId, setClickedId] = useState<number | null>(null);

  // RN Modal 상태 (일기 팝업)
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<NotificationItem | null>(
    null
  );

  const closeDiaryModal = () => {
    setDiaryModalOpen(false);
    setSelectedDiary(null);
  };

  const removeNotification = (id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleAlarmClick = (item: NotificationItem) => {
    // A. 클릭 시 해당 아이템 ID 저장 (배경색이 즉시 변함)
    setClickedId(item.id);

    // 구슬 요청 시
    if (item.type === "item_received") {
      setTimeout(() => {
        setSelectedDiary(item);
        setDiaryModalOpen(true);

        removeNotification(item.id);

        setClickedId(null);
        console.log(`${item.name}의 구슬 알람을 모달로 열고 삭제했습니다.`);
      }, 300);
      return;
    }

    // 친구요청은 나중에 구현

    setTimeout(() => {
      removeNotification(item.id);
      setClickedId(null);
      console.log(`${item.name}의 알람을 확인하여 삭제했습니다.`);
    }, 300);
  };

  const renderItem = ({ item }: { item: NotificationItem }) => {
    const isClicked = clickedId === item.id;

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => handleAlarmClick(item)}
        style={[
          styles.itemContainer,
          { backgroundColor: isClicked ? "#E8EAF6" : "#FFFFFF" },
        ]}
      >
        <View className="flex-row items-center flex-1">
          <View style={styles.profileCircle}>
            <Image
              source={require("@/src/assets/img/profile.png")}
              style={{ width: "100%", height: "100%" }}
              resizeMode="contain"
            />
          </View>

          {/* 텍스트 내용 */}
          <View className="ml-4 flex-1">
            <Text style={styles.messageText}>
              <Text style={{ fontWeight: "700" }}>{item.name} </Text>
              {item.message}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-white pt-12">
      {/* 일기 팝업 모달 */}
      <Modal
        animationType="fade"
        transparent
        visible={diaryModalOpen}
        onRequestClose={closeDiaryModal}
      >
        <View style={styles.modalOverlayCenter}>
          {/* 바깥 누르면 닫힘 */}
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closeDiaryModal}
          />

          {/* 가운데 카드(배경이미지) */}
          <ImageBackground
            source={require("@/src/assets/img/설렘+웃낌.png")}
            resizeMode="stretch"
            style={styles.centerCard}
          >
            <View style={styles.diaryHeader}>
              <View style={styles.dateRow}>
                <Text style={styles.dateText}>2025. 11. 7. MON</Text>
                <Text style={styles.timeText}>8:25 PM</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={closeDiaryModal}
              style={styles.modalCloseBtn}
            >
              <Image
                source={require("@/src/assets/img/cancel.png")}
                style={{ width: 27, height: 27 }}
              />
            </TouchableOpacity>

            <View style={styles.diaryBody}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.diaryScrollContent}
              >
                <Text style={styles.diaryText}>
                  와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                  ㅋㅋ 와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                  ㅋㅋ와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                  ㅋㅋ와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                  ㅋㅋ와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                  ㅋㅋ와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                  ㅋㅋ와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                  ㅋㅋ와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                  ㅋㅋ와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                  ㅋㅋ와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                  ㅋㅋ와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                  ㅋㅋ
                </Text>
              </ScrollView>
            </View>
            <View style={styles.diaryFooter}>
              <Text style={styles.fromText}>FROM. 서연이</Text>
            </View>
          </ImageBackground>
        </View>
      </Modal>

      {/* 상단바 */}
      <View className="w-full h-[56px] flex-row items-center justify-center px-6 mb-2">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ position: "absolute", left: 24 }}
        >
          <Image
            source={require("@/src/assets/img/go_back.png")}
            style={{ width: 30, height: 30 }}
            resizeMode="contain"
          /> 
        </TouchableOpacity>

        <Text style={styles.headerTitle}>알림</Text>
      </View>

      {/* 알림 리스트 영역 */}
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
    </View>
  );
}

const styles = StyleSheet.create({
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#4A5086",
    includeFontPadding: false,
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#F5F5F5",
  },
  profileCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#EAEAEA",
    alignItems: "center",
    justifyContent: "center",
  },
  messageText: {
    fontSize: 15,
    color: "#333333",
    lineHeight: 20,
  },

  // 모달 CSS
  modalOverlayCenter: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  centerCard: {
    width: 330,
    height: 467,
  },

  diaryHeader: {
    position: "absolute",
    top: 18,
    left: 22,
    flexDirection: "row",
    alignItems: "baseline",
    gap: 10,
  },

  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  dateText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },

  timeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#222",
  },

  modalCloseBtn: {
    position: "absolute",
    top: 15,
    right: 22,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  /** 2) 본문(일기 내용 칸) */
  diaryBody: {
    position: "absolute",
    top: 64,
    left: 34,
    right: 34,
    bottom: 74,
    padding: 10,
  },

  diaryText: {
    fontSize: 15,
    color: "#111",
    lineHeight: 22,
  },

  diaryScrollContent: {
    paddingBottom: 8, // 맨 아래 잘림 방지
  },

  /** 3) 푸터(FROM) */
  diaryFooter: {
    position: "absolute",
    bottom: 25,
    right: 22,
  },

  fromText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111",
  },
});
