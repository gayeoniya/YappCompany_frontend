import React, { useMemo, useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Image, Modal, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import type { RootStackParamList } from "@/src/navigation/types";
import { deleteFriend } from "@/src/api/friend";

const BACK = require("@/src/assets/img/go_back.png");
const LOGO = require("@/src/assets/img/logo_purple.png");
const TRASH = require("@/src/assets/img/trash.png");
const PROFILE = require("@/src/assets/img/friend_profile.png");

// 구슬 이미지 + 슬롯 설정
const MARBLE = require("@/src/assets/img/marbleAngry.png");
const MARBLE_ROWS = 4;
const MARBLES_PER_ROW = 5;

type RouteT = RouteProp<RootStackParamList, "FriendDetailScreen">;

type MemoryMarble = {
  id: number;
  title: string;
};

export default function FriendDetailScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<RouteT>();

  // params는 타입상 존재해야 함 (FriendDetailScreen params 필수)
  const { friendId, name, profileImg, intro, userId } = route.params;

  useEffect(() => {
    console.log("FriendDetail params:", route.params);
    console.log("userId:", route.params.userId);
  }, [route.params]);

  const friendName = name ?? "이름 없음";
  const friendProfileImg = profileImg ?? null;
  const introText = intro ?? "소개가 아직 없어요.";
  const profileSrc = friendProfileImg ? { uri: friendProfileImg } : PROFILE;

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [memories, setMemories] = useState<MemoryMarble[]>([]);

  useEffect(() => {
    setMemories(
      Array.from({ length: 12 }).map((_, i) => ({
        id: i + 1,
        title: "",
      }))
    );
  }, [friendId]);

  const marbleCountsByRow = useMemo(() => {
    const total = memories.length;
    const counts: number[] = [];
    for (let r = 0; r < MARBLE_ROWS; r++) {
      const remaining = total - r * MARBLES_PER_ROW;
      counts.push(Math.max(0, Math.min(MARBLES_PER_ROW, remaining)));
    }
    return counts;
  }, [memories.length]);

  const onPressTrash = () => setDeleteOpen(true);
  const onCancelDelete = () => {
    if (!deleting) setDeleteOpen(false);
  };

  const onConfirmDelete = async () => {
    if (!userId || deleting) {
      Alert.alert("오류", `userId 없음: ${String(userId)}`);
      return;
    }

    setDeleteOpen(false);   // 먼저 닫아서 중복 클릭 방지
    setDeleting(true);

    try {
      const uid = encodeURIComponent(userId);
      console.log("DELETE userId:", userId, "encoded:", uid);

      const res = await deleteFriend(uid); // 딱 1번만
      console.log("DELETE success:", res);

      navigation.goBack();
    } catch (e: any) {
      console.log("DELETE failed:", e?.response?.status, e?.response?.data ?? e);

      // 이미 삭제된 상태로 다시 눌렀을 때 404면 조용히 뒤로 가도 됨(선택)
      if (e?.response?.status === 404) {
        navigation.goBack();
        return;
      }

      Alert.alert(
        "삭제 실패",
        `status: ${e?.response?.status ?? "?"}\n` +
          `${JSON.stringify(e?.response?.data ?? e?.message ?? e, null, 2)}`
      );
    } finally {
      setDeleting(false);
    }
  };


  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      {/* AppBar */}
      <View className="h-14 px-5 flex-row items-center justify-center bg-white">
        <TouchableOpacity onPress={() => navigation.goBack()} className="absolute left-3 p-2">
          <Image source={BACK} style={{ width: 44, height: 39 }} resizeMode="contain" />
        </TouchableOpacity>

        <Image source={LOGO} style={{ width: 68, height: 35 }} resizeMode="contain" />

        <TouchableOpacity className="absolute right-3 p-2" onPress={onPressTrash}>
          <Image source={TRASH} style={{ width: 26, height: 26 }} resizeMode="contain" />
        </TouchableOpacity>
      </View>

      {/* Profile */}
      <View
        style={{
          width: "100%",
          backgroundColor: "rgba(216, 215, 255, 0.3)",
          position: "relative",
          paddingBottom: 21,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", paddingTop: 22, paddingLeft: 23 }}>
          <View
            style={{
              width: 88,
              height: 88,
              borderRadius: 44,
              overflow: "hidden",
              backgroundColor: "white",
            }}
          >
            <Image source={profileSrc} style={{ width: 88, height: 88 }} resizeMode="cover" />
          </View>

          <Text
            style={{ marginLeft: 23, fontSize: 22, color: "#000000" }}
            numberOfLines={1}
            className="font-extrabold"
          >
            {friendName}
          </Text>
        </View>

        <View
          style={{
            marginTop: 20,
            marginLeft: 20,
            marginRight: 20,
            backgroundColor: "white",
            borderWidth: 2,
            borderColor: "#252831",
            borderRadius: 18,
            paddingHorizontal: 18,
            paddingVertical: 25,
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 30,
              top: -14,
              width: 0,
              height: 0,
              borderLeftWidth: 10,
              borderRightWidth: 10,
              borderBottomWidth: 14,
              borderLeftColor: "transparent",
              borderRightColor: "transparent",
              borderBottomColor: "#252831",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: 31,
              top: -10,
              width: 0,
              height: 0,
              borderLeftWidth: 9,
              borderRightWidth: 9,
              borderBottomWidth: 12,
              borderLeftColor: "transparent",
              borderRightColor: "transparent",
              borderBottomColor: "white",
            }}
          />

          <Text style={{ fontSize: 15, fontWeight: "700", color: "#6B7280", lineHeight: 18 }}>
            {introText}
          </Text>
        </View>
      </View>

      {/* Memories */}
      <View style={{ paddingHorizontal: 29, paddingTop: 31 }}>
        <Text style={{ fontSize: 20, fontWeight: "800", color: "#252831", marginBottom: 13 }}>
          {friendName} 님과 나의 추억
        </Text>

        <View
          style={{
            backgroundColor: "#E6E9F0",
            borderRadius: 15,
            padding: 16,
            gap: 14,
          }}
        >
          <MarbleSlots counts={marbleCountsByRow} />
        </View>
      </View>

      {/* 삭제 알림창 */}
      <Modal visible={deleteOpen} transparent animationType="fade" onRequestClose={onCancelDelete}>
        <Pressable
          onPress={onCancelDelete}
          style={{
            flex: 1,
            backgroundColor: "transparent",
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 22,
          }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              width: 302,
              height: 161,
              backgroundColor: "#FBFCFF",
              borderRadius: 15,
              paddingTop: 35,
              paddingBottom: 17,
              paddingHorizontal: 17,
            }}
          >
            <Text style={{ textAlign: "center", fontSize: 18, color: "#252831" }} className="font-bold">
              <Text style={{ color: "#A29AE8" }}>{friendName}</Text>
              <Text>님을 친구 목록에서{"\n"}삭제하시겠어요?</Text>
            </Text>

            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 31 }}>
              <TouchableOpacity
                onPress={onCancelDelete}
                disabled={deleting}
                activeOpacity={0.85}
                style={{
                  flex: 1,
                  height: 38,
                  backgroundColor: "rgba(37, 40, 49, 0.1)",
                  borderRadius: 15,
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 14,
                  opacity: deleting ? 0.6 : 1,
                }}
              >
                <Text className="text-[13px] font-bold text-[#252831]">취소</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={onConfirmDelete}
                disabled={deleting}
                activeOpacity={0.85}
                style={{
                  flex: 1,
                  height: 38,
                  backgroundColor: "#A29AE8",
                  borderRadius: 15,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: deleting ? 0.6 : 1,
                }}
              >
                <Text className="text-[13px] font-bold text-[#FFFFFF]">
                  {deleting ? "삭제 중..." : "삭제"}
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function MarbleSlots({ counts }: { counts: number[] }) {
  return (
    <>
      {Array.from({ length: MARBLE_ROWS }).map((_, rowIdx) => {
        const count = counts[rowIdx] ?? 0;

        return (
          <View
            key={rowIdx}
            style={{
              width: 296,
              height: 61,
              backgroundColor: "white",
              borderRadius: 30.5,
              paddingHorizontal: 16,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
            }}
          >
            {Array.from({ length: count }).map((__, i) => (
              <Image key={`${rowIdx}-${i}`} source={MARBLE} style={{ width: 46, height: 46 }} resizeMode="contain" />
            ))}
          </View>
        );
      })}
    </>
  );
}
