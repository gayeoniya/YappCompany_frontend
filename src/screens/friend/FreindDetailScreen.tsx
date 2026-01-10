import React, { useMemo, useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Image, Modal, Pressable, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import type { RootStackParamList } from "@/src/navigation/types";

const BACK = require("@/src/assets/img/go_back.png");
const LOGO = require("@/src/assets/img/logo_purple.png");
const TRASH = require("@/src/assets/img/trash.png");
const PROFILE = require("@/src/assets/img/friend_profile.png");

// 구슬 이미지 + 슬롯 설정
const MARBLE = require("@/src/assets/img/marbleAngry.png");
const MARBLE_ROWS = 4; // 줄(슬롯) 개수
const MARBLES_PER_ROW = 5; // 한 줄 최대 구슬 수 (디자인상 5개)

type RouteT = RouteProp<RootStackParamList, "FriendDetailScreen">;

// 친구와 공유된 구슬 (나중에 DB 연결 시 확장)
type MemoryMarble = {
  id: number;
  title: string;
};

export default function FriendDetailScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute<RouteT>();

  const friendId = route.params?.friendId ?? 0;
  const friendName = route.params?.name ?? "이름 없음";
  const friendProfileImg = route.params?.profileImg ?? null;
  const intro = route.params?.intro ?? "소개가 아직 없어요.";
  const profileSrc = friendProfileImg ? { uri: friendProfileImg } : PROFILE;

  const [deleteOpen, setDeleteOpen] = useState(false);

  // 임시 더미 (지금은 비어 있음) - 나중에 DB로 교체
  const [memories, setMemories] = useState<MemoryMarble[]>([]);

  // 추억데이터 (지금은 예시)
  useEffect(() => {
    // 지금은 총 구슬 개수만 있다고 가정해서 더미 생성
    // (나중에 DB 연결 시 setMemories(apiResult)로 바꾸면 끝)
    setMemories(
      Array.from({ length: 12 }).map((_, i) => ({
        id: i + 1,
        title: "",
      }))
    );
  }, [friendId]);

  // 구슬을 "줄 단위(최대 5개씩)"로 배치하기 위한 counts 계산
  // 예: 구슬 총 12개 -> [5,5,2,0]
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
  const onCancelDelete = () => setDeleteOpen(false);
  const onConfirmDelete = () => {
    setDeleteOpen(false);
    // TODO: 삭제 API / 상태 업데이트
    navigation.goBack();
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
        {/* Profile Image */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingTop: 22,
            paddingLeft: 23,
          }}
        >
          <View 
            style={{
              width: 88,
              height: 88,
              borderRadius: 44,
              overflow: "hidden",
              backgroundColor: "white"
            }}
          >
            <Image source={profileSrc} style={{ width: 88, height: 88 }} resizeMode="cover" />
          </View>
          <Text
            style={{
              marginLeft: 23,
              fontSize: 22,
              color: "#000000",
            }}
            numberOfLines={1}
            className="font-extrabold"
          >
            {friendName}
          </Text>
        </View>

        {/* Speech Bubble */}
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
          {/* 꼬리(테두리) */}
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
          {/* 꼬리(안쪽 흰색) */}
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

          <Text
            style={{
              fontSize: 15,
              fontWeight: "700",
              color: "#6B7280",
              lineHeight: 18,
            }}
          >
            {intro}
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
        {/* 배경 */}
        <Pressable
            onPress={onCancelDelete}
            style={{
                flex: 1,
                backgroundColor: "transparent",
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 22
            }}
        >
            {/* Card */}
            <Pressable
                onPress={()=>{}}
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
                {/* Message */}
                <Text style={{textAlign: "center", fontSize: 18, color: "#252831"}} className="font-bold">
                    <Text style={{color: "#A29AE8"}}>{friendName}</Text>
                    <Text>님을 친구 목록에서{"\n"}삭제하시겠어요?</Text>
                </Text>

                {/* Button */}
                <View style={{flexDirection: "row", justifyContent: "space-between", marginTop: 31 }}>
                    <TouchableOpacity
                        onPress={onCancelDelete}
                        activeOpacity={0.85}
                        style={{
                            flex: 1,
                            height: 38,
                            backgroundColor: "rgba(37, 40, 49, 0.1)",
                            borderRadius: 15,
                            alignItems: "center",
                            justifyContent: "center",
                            marginRight: 14
                        }}
                    >
                        <Text className="text-[13px] font-bold text-[#252831]">취소</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={onCancelDelete}
                        activeOpacity={0.85}
                        style={{
                            flex: 1,
                            height: 38,
                            backgroundColor: "#A29AE8",
                            borderRadius: 15,
                            alignItems: "center",
                            justifyContent: "center",
                            //marginRight: 17
                        }}
                    >
                        <Text className="text-[13px] font-bold text-[#FFFFFF]">삭제</Text>
                    </TouchableOpacity>
                </View>
            </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

// 구슬 슬롯 UI: 항상 4줄, 각 줄에 count만큼 가로로 구슬 표시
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
              <Image
                key={`${rowIdx}-${i}`}
                source={MARBLE}
                style={{ width: 46, height: 46 }}
                resizeMode="contain"
              />
            ))}
          </View>
        );
      })}
    </>
  );
}
