import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { LeftArrowIcon } from "@/src/components/icons";
import { SafeAreaView } from "react-native-safe-area-context";
import DiaryPopup, { DiaryData } from "@/src/components/ui/DiaryPopup";
import { Swipeable, RectButton } from "react-native-gesture-handler";
import FriendRequestModal from "@/src/components/ui/FriendRequestModal";
import Toast from "react-native-toast-message";

import api from "@/src/api/api";

type AlarmItem = {
  id: number;
  notification_type: "shared_memory" | "friend_request";
  sharedmemory_id: number | null;
  friend_request_id: number | null;
  sender_ID: string;

  name: string;
  originalId: string; // = sender_ID
  profileUrl?: string;

  message: string;
  is_read: boolean;
  date: string;
};

const formatDateTime = (dateString: string) => {
  const d = new Date(dateString);

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hour = String(d.getHours()).padStart(2, "0");
  const minute = String(d.getMinutes()).padStart(2, "0");

  return `${year}/${month}/${day} ${hour}:${minute}`;
};

const toastConfig = {
  customAlert: ({ text1 }: any) => (
    <View
      className="w-[90%] py-3.5 bg-[#A29AE8] rounded-full flex-row items-center justify-center shadow-md"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2, // 그림자도 좀 더 진하게
        shadowRadius: 5,
        elevation: 6,
      }}
    >
      <View className="w-5 h-5 bg-white rounded-full items-center justify-center mr-2">
        <Text className="text-[#A29AE8] text-[12px] font-bold">!</Text>
      </View>
      
      <Text className="text-[15px] font-bold text-white text-center">
        {text1}
      </Text>
    </View>
  ),
};

export default function AlarmScreen() {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState<AlarmItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [clickedId, setClickedId] = useState<number | null>(null);

  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  const [requestModalVisible, setRequestModalVisible] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<AlarmItem | null>(null);

  /* 1. 알림 목록 조회 */
  const fetchNotifications = useCallback(async () => {
    try {
      setIsLoading(true);

      // 알림 목록 조회
      const res = await api.get("/notification/list");
      const serverData = Array.isArray(res.data) ? res.data : [];

      // sender_ID로 유저 정보 조회
      const senderIds = Array.from(
        new Set(
          serverData
            .map((n: any) => n.sender_ID)
            .filter((v: any) => typeof v === "string" && v.length > 0)
        )
      );

      // sender_ID -> {user_name, profile_img} 매핑
      const senderInfoMap = new Map<
        string,
        { user_name: string; profile_img?: string }
      >();

      await Promise.all(
        senderIds.map(async (sid) => {
          try {
            const ures = await api.get("/friend/search", {
              params: { friend_id: sid },
            });

            senderInfoMap.set(sid, {
              user_name: ures.data?.user_name ?? sid,
              profile_img: ures.data?.profile_img ?? undefined,
            });
          } catch (e) {
            senderInfoMap.set(sid, { user_name: sid });
          }
        })
      );

      const mappedData: AlarmItem[] = serverData.map((item: any) => {
        const senderId: string = item.sender_ID;
        const senderInfo = senderInfoMap.get(senderId);

        const notificationType: "shared_memory" | "friend_request" =
          item.notification_type === "shared_memory"
            ? "shared_memory"
            : "friend_request";

        const name = senderInfo?.user_name ?? senderId ?? "알 수 없음";
        const profileUrl = senderInfo?.profile_img;

        const message =
          notificationType === "shared_memory"
            ? "님이 기억 구슬을 보냈어요."
            : "님에게 친구 요청이 왔어요.";

        return {
          id: item.id,
          notification_type: notificationType,
          sharedmemory_id: item.sharedmemory_id ?? null,
          friend_request_id: item.friend_request_id ?? null,
          sender_ID: senderId,

          name,
          originalId: senderId,
          profileUrl,

          is_read: !!item.is_read,
          date: item.created_at,
          message,
        };
      });

      setNotifications(mappedData);
    } catch (error) {
      console.error("알림 목록 로딩 실패:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
    }, [fetchNotifications])
  );

  /* 2. 알림 삭제  */
  const removeNotification = async (notificationId: number) => {
    try {
      const res = await api.delete(`/notification/${notificationId}`);
      if (res.status !== 200) throw new Error("delete failed");

      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    } catch (error) {
      console.error("알림 삭제 실패:", error);
      Alert.alert("삭제 실패", "알림 삭제에 실패했어요. 다시 시도해주세요.");
    }
  };

  // 삭제 버튼 함수 UI
  const renderRightActions = (item: AlarmItem) => (
    <RectButton
      onPress={() => removeNotification(item.id)}
      style={{
        justifyContent: "center",
        alignItems: "center",
        width: 72,
        backgroundColor: "#FF5A5A",
      }}
    >
      <Image
        source={require("@/src/assets/img/trash.png")}
        style={{ width: 22, height: 22, tintColor: "white" }}
      />
    </RectButton>
  );

  // 친구 요청 수락
  const acceptFriendRequest = async (requestId: number) => {
    // POST /friend/accept/{request_id}
    const res = await api.post(`/friend/accept/${requestId}`);
    if (res.status !== 200) throw new Error("accept failed");
  };

  // 친구 요청 거절
  const denyFriendRequest = async (requestId: number) => {
    // DELETE /friend/delete?request_id=...
    const res = await api.delete("/friend/delete", {
      params: { request_id: requestId },
    });
    if (res.status !== 200) throw new Error("deny failed");
  };

  // 모달 닫기 함수
  const closeRequestModal = () => {
    setRequestModalVisible(false);

    // fade 애니메이션(대략 150~200ms) 끝난 뒤 selectedRequest 초기화
    setTimeout(() => {
      setSelectedRequest(null);
    }, 200);
  };

  /* 모달에서 '수락' 눌렀을 때 */
  const handleAccept = async () => {
    if (!selectedRequest?.friend_request_id) return;
    try {
      await acceptFriendRequest(selectedRequest.friend_request_id);
      closeRequestModal();
      fetchNotifications();
      Alert.alert("완료", "친구 요청을 수락했어요.");
    } catch (e) {
      console.error(e);
      Alert.alert("실패", "수락 처리에 실패했어요.");
    }
  };

  /* 모달에서 '거절' 눌렀을 때 */
  const handleDeny = async () => {
    if (!selectedRequest?.friend_request_id) return;
    try {
      await denyFriendRequest(selectedRequest.friend_request_id);
      closeRequestModal();
      fetchNotifications();
      Alert.alert("완료", "친구 요청을 거절했어요.");
    } catch (e) {
      console.error(e);
      Alert.alert("실패", "거절 처리에 실패했어요.");
    }
  };

  /* 3. 알림 클릭 핸들러 */
  const handleAlarmClick = async (item: AlarmItem) => {
    setClickedId(item.id);

    try {
      // (1) 읽음 처리
      if (!item.is_read) {
        await api.put(`/notification/${item.id}/read`);

        // (2) 목록에서 삭제하지 않고 새로운 알림 표시를 지움
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
        );
      }

      // (3) 다이어리 확인 또는 친구 요청 로직 수행
      if (item.notification_type === "shared_memory" && item.sharedmemory_id) {
        const diaryRes = await api.get(`/memory/showMemory/${item.sharedmemory_id}`);

        const diaryData: DiaryData = {
          id: diaryRes.data.id,
          content: diaryRes.data.content,
          emotion: diaryRes.data.emotion,
          date: diaryRes.data.created_at,
          from: diaryRes.data.from_nickname,
          isFavorite: diaryRes.data.is_core,
          diaryImage: diaryRes.data.photo_url ? { uri: diaryRes.data.photo_url } : null,
        };

        setSelectedDiary(diaryData);
        setDiaryModalOpen(true);
      }

      // 친구 요청 알림 눌렀을 때
      else if (item.notification_type === "friend_request" && item.friend_request_id) {
        try {
          const res = await api.get("/friend/requests_list");
          const pendingList = Array.isArray(res.data) ? res.data : [];
          const isValid = pendingList.some((req: any) => req.id === item.friend_request_id);

          if (isValid) {
            setSelectedRequest(item);
            setRequestModalVisible(true);
          } else {
            Toast.show({
              type: 'customAlert',
              text1: '이미 처리된 요청이에요.',
              position: 'top',
              visibilityTime: 2000,
              topOffset:60,
            });

            fetchNotifications();
          }
        } catch (checkErr) {
          console.error("요청 확인 실패:", checkErr);
          Toast.show({
            type: 'error',
            text1: '요청 상태를 확인할 수 없어요.',
            position: 'bottom',
          });
        }
      } else {
        console.log("처리할 수 없는 알림: ", item);
      }
    } catch (error) {
      console.error("알림 처리 중 오류:", error);
    } finally {
      setClickedId(null);
    }
  };

  const renderItem = ({ item }: { item: AlarmItem }) => {
    const isClicked = clickedId === item.id;
    return (
      <Swipeable
        renderRightActions={() => renderRightActions(item)}
        overshootRight={false}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => handleAlarmClick(item)}
          className={`flex-row items-center px-6 py-[18px] border-b border-[#F5F5F5] ${isClicked ? "bg-[#E8EAF6]" : "bg-white"
            }`}

        >
          <View className="w-12 h-12 rounded-full bg-[#EAEAEA] items-center justify-center overflow-hidden">
            <Image
              source={item.profileUrl
                ? { uri: item.profileUrl }
                : require("@/src/assets/img/profile.png")}
              className="w-full h-full"
              resizeMode="contain"
            />
          </View>
          <View className="ml-4 flex-1">
            <Text
              className={`text-[15px] text-[#333333] leading-5 ${!item.is_read ? "font-bold" : "font-normal"
                }`}
            >
              <Text className="text-[#A29AE8]">{item.name} </Text>
              {item.message}
            </Text>

            <Text className="text-[11px] text-[#999] mt-1">
              {formatDateTime(item.date)}
            </Text>
          </View>
          {!item.is_read && (
            <View className="w-2.5 h-2.5 rounded-full bg-[#A29AE8]" />
          )}
        </TouchableOpacity>
      </Swipeable>
    );
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <DiaryPopup
        isVisible={diaryModalOpen}
        onClose={() => {
          setDiaryModalOpen(false);
          setSelectedDiary(null);
        }}
        data={selectedDiary}
        isReceived={true}
      />

      {/* 친구 요청 모달 */}
      <FriendRequestModal
        isVisible={requestModalVisible}
        name={selectedRequest?.name || ""}
        onClose={closeRequestModal}
        onAccept={handleAccept}
        onDeny={handleDeny}
      />

      <CustomHeader
        left={<LeftArrowIcon />}
        onLeftPress={() => navigation.goBack()}
        title={"알림"}
      />

      {isLoading ? (
        <View className="flex-1 justify-center">
          <ActivityIndicator size="large" color="#A29AE8" />
        </View>
      ) : notifications.length > 0 ? (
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