import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { LeftArrowIcon, BellIcon } from "@/src/components/icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Swipeable, RectButton } from "react-native-gesture-handler";
import FriendRequestModal from "@/src/components/ui/FriendRequestModal";
import Toast from "react-native-toast-message";
import MemoCard from "@/src/components/ui/MemoCard";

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
  let hour = d.getHours();
  const minute = String(d.getMinutes()).padStart(2, "0");
  const ampm = hour >= 12 ? "PM" : "AM";

  hour = hour % 12;
  hour = hour ? hour : 12;
  const strHour = String(hour).padStart(2, "0");
  return `${year}/${month}/${day} ${strHour}:${minute} ${ampm}`;
};

type SelectedMemoryData = {
  emotion: number;
  content: string;
  created_at: string;
  photo_url?: string;
  fromId: string;
};

export default function AlarmScreen() {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState<AlarmItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [clickedId, setClickedId] = useState<number | null>(null);

  const [memoryModalVisible, setMemoryModalVisible] = useState(false);
  const [selectedMemory, setSelectedMemory] =
    useState<SelectedMemoryData | null>(null);

  const [requestModalVisible, setRequestModalVisible] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<AlarmItem | null>(
    null
  );

  const [refreshing, setRefreshing] = useState(false);

  /* 1. 알림 목록 조회 */
  const fetchNotifications = useCallback(async (isRefetching = false) => {
    try {
      if (!isRefetching) {
        setIsLoading(true);
      }

      const res = await api.get("/notification/list");
      const serverData = Array.isArray(res.data) ? res.data : [];

      const senderIds = Array.from(
        new Set(
          serverData
            .map((n: any) => n.sender_ID)
            .filter((v: any) => typeof v === "string" && v.length > 0)
        )
      );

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
      if (!isRefetching) {
        setIsLoading(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
    }, [fetchNotifications])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchNotifications(true);
    setRefreshing(false);
  }, [fetchNotifications]);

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
    const res = await api.delete("/friend/delete", {
      params: { request_id: requestId },
    });
    if (res.status !== 200) throw new Error("deny failed");
  };

  // 모달 닫기 함수
  const closeRequestModal = () => {
    setRequestModalVisible(false);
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
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
        );
      }

      // (2) 알림 종류에 따른 분기

      // [CASE 1] 친구한테 받은 구슬 알림
      if (item.notification_type === "shared_memory" && item.sharedmemory_id) {
        try {
          // 1. 친구가 보낸 전체 구슬 목록 가져오기
          const res = await api.get("/friend/friend_shared", {
            params: { friend_id: item.sender_ID },
          });

          const list = Array.isArray(res.data) ? res.data : [];

          // 2. 목록 중에서 내 알림 ID와 같은 구슬 찾기
          const memoryData = list.find(
            (m: any) => m.id === item.sharedmemory_id
          );

          if (memoryData) {
            setSelectedMemory({
              emotion: memoryData.emotion,
              content: memoryData.content,
              created_at: memoryData.created_at,
              photo_url: memoryData.photo_url,
              fromId: item.sender_ID,
            });
            setMemoryModalVisible(true);
          } else {
            Alert.alert(
              "알림",
              "해당 기억 구슬을 찾을 수 없어요. (삭제되었을 수 있습니다)"
            );
          }
        } catch (err) {
          console.error("기억 구슬 로딩 실패:", err);
          Toast.show({
            type: "error",
            text1: "기억을 불러오는 데 실패했어요.",
            position: "bottom",
          });
        }
      }

      // [CASE 2] 친구 요청 알림
      else if (
        item.notification_type === "friend_request" &&
        item.friend_request_id
      ) {
        try {
          const res = await api.get("/friend/requests_list");
          const pendingList = Array.isArray(res.data) ? res.data : [];
          const isValid = pendingList.some(
            (req: any) => req.id === item.friend_request_id
          );

          if (isValid) {
            setSelectedRequest(item);
            setRequestModalVisible(true);
          } else {
            Toast.show({
              type: "customAlert",
              text1: "이미 처리된 요청이에요.",
              position: "top",
              topOffset: 60,
            });
            fetchNotifications();
          }
        } catch (checkErr) {
          console.error("요청 확인 실패:", checkErr);
          Toast.show({
            type: "error",
            text1: "요청 상태를 확인할 수 없어요.",
            position: "bottom",
          });
        }
      }

      // [CASE 3] 예외 처리
      else {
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
              source={
                item.profileUrl
                  ? { uri: item.profileUrl }
                  : require("@/src/assets/img/noneprofile.png")
              }
              className="w-full h-full"
              resizeMode="contain"
            />
          </View>
          <View className="ml-4 flex-1 mr-4">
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

  const closeMemoryModal = () => {
    setMemoryModalVisible(false);
    setSelectedMemory(null);
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <Modal
        visible={memoryModalVisible}
        transparent
        onRequestClose={closeMemoryModal}
      >
        <Pressable
          onPress={closeMemoryModal}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.35)",
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 18,
          }}
        >
          {/* 바깥 클릭 방지용 내부 Pressable */}
          <Pressable
            onPress={() => { }}
            style={{
              width: "100%",
              maxWidth: 360,
            }}
          >
            <View
              style={{
                borderRadius: 18,
                overflow: "hidden",
                position: "relative",
              }}
            >
              {selectedMemory && (
                <MemoCard
                  emotion={selectedMemory.emotion}
                  content={selectedMemory.content}
                  created_at={selectedMemory.created_at}
                  photo_url={selectedMemory.photo_url}
                  customFooter={
                    selectedMemory.fromId ? (
                      <View
                        style={{
                          width: "100%",
                          paddingRight: 24,
                          alignItems: "flex-end",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 15,
                            fontWeight: "600",
                            color: "#252831",
                          }}
                        >
                          FROM. {selectedMemory.fromId}
                        </Text>
                      </View>
                    ) : null
                  }
                />
              )}

              <TouchableOpacity
                onPress={closeMemoryModal}
                activeOpacity={0.8}
                style={{
                  position: "absolute",
                  top: 14,
                  right: 14,
                  zIndex: 50,
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 28, color: "#252831" }}>✕</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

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
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}

          contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}

          ListEmptyComponent={
            <View className="flex-1 items-center justify-center pb-[100px]">
              <View className="w-[72px] h-[72px] bg-[#F5F6FA] rounded-full items-center justify-center mb-6">
                <BellIcon color="#D1D5DB" />
              </View>

              <Text className="text-[18px] font-bold text-[#252831] mb-2">
                확인할 알림이 없어요.
              </Text>

              <Text className="text-[14px] text-[#BFBFBF] text-center leading-[22px]">
                새로운 친구 요청이나 기억 구슬이 도착하면{"\n"}
                가장 먼저 알려드릴게요!
              </Text>
            </View>
          }

          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#A29AE8"
              colors={["#A29AE8"]}
              progressBackgroundColor="#ffffff"
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
