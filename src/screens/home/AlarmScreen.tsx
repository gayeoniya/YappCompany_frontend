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

import api from "@/src/api/api";

type AlarmItem = {
  id: number;
  type: "friend_request" | "item_received";
  name: string;
  message: string;
  sharedmemory_id?: number;
  is_read: boolean;
  date: string;
};

export default function AlarmScreen() {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState<AlarmItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [clickedId, setClickedId] = useState<number | null>(null);
  
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  /* 1. 알림 목록 조회 */
  const fetchNotifications = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await api.get("/notification/list");
      console.log("알림 목록 원본 응답:", res.data);
      const serverData = Array.isArray(res.data) ? res.data : [];

      const mappedData: AlarmItem[] = serverData.map((item: any) => {
        const isDiary = item.sharedmemory_id !== 0 && item.sharedmemory_id !== null;

        return {
          id: item.id,
          type: isDiary ? "item_received" : "friend_request",
          name: item.user_ID ?? "알 수 없음",
          message: isDiary ? " 님이 일기 구슬을 보냈어요." : " 님에게 친구 요청이 왔어요.",
          sharedmemory_id: isDiary ? item.sharedmemory_id : undefined,
          is_read: item.is_read,
          date: item.created_at,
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
  const removeNotification = async (id: number) => {
    try {
      await api.delete(`/notification/${id}`);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (error) {
      console.error("알림 삭제 실패:", error);
    }
  };

  /* 3. 알림 클릭 핸들러 */
  const handleAlarmClick = async (item: AlarmItem) => {
    setClickedId(item.id);

    try {
      await api.put(`/notification/${item.id}/read`);

      if (item.type === "item_received" && item.sharedmemory_id) {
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
      } else {
        // 친구 요청 목록으로 넘어가는 로직 추가해야함 
        console.log("친구 요청 처리");
      }
      await removeNotification(item.id);

    } catch (error) {
      console.error("알림 처리 중 오류:", error);
    } finally {
      setClickedId(null);
    }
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
          <Text className="text-[11px] text-[#999] mt-1">
            {new Date(item.date).toLocaleDateString()}
          </Text>
        </View>
        {!item.is_read && (
          <View className="w-2 h-2 rounded-full bg-[#A29AE8]" />
        )}
      </TouchableOpacity>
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