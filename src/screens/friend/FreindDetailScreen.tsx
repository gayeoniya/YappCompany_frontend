import React, { useMemo, useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Modal,
  Pressable,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import type { RootStackParamList } from "@/src/navigation/types";
import { deleteFriend } from "@/src/api/friend";
import { getFriendSharedMemories } from "@/src/api/friend";
import MemoCard from "@/src/components/ui/MemoCard";
import { getBubbleImage } from "@/src/constants/bubble";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { LogoIcon, LeftArrowIcon, DeleteFriend } from "@/src/components/icons";

const BACK = LeftArrowIcon;
const LOGO = require("@/src/assets/img/logo_purple.png");
const TRASH = DeleteFriend;
const PROFILE = require("@/src/assets/img/noneprofile.png");

type RouteT = RouteProp<RootStackParamList, "FriendDetailScreen">;

type MemoryMarble = {
  id: number;
  title: string;
};

type SharedMemory = {
  id: number;
  sender_ID: string;
  emotion: number;
  content: string;
  created_at: string;
  photo_url: string;
  shared_at: string;
};

type Bead = {
  id: number;
  emotion: number;
  content: string;
  created_at: string;
  photo_url?: string;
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

  const [beads, setBeads] = useState<Bead[]>([]);
  const [beadLoading, setBeadLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Bead | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!userId) return; // friend_id에 넣을 값 (지금 params의 userId가 친구의 user_ID임)
      try {
        setBeadLoading(true);
        const list: SharedMemory[] = await getFriendSharedMemories(userId);

        setBeads(
          list.map((x) => ({
            id: x.id,
            emotion: Number(x.emotion) || 0,
            content: x.content ?? "",
            created_at: x.created_at,
            photo_url: x.photo_url ? x.photo_url : undefined,
          }))
        );
      } catch (e) {
        console.log("friend_shared 불러오기 실패:", e);
        setBeads([]);
      } finally {
        setBeadLoading(false);
      }
    };

    load();
  }, [userId]);

  const onConfirmDelete = async () => {
    if (!userId || deleting) {
      Alert.alert("오류", `userId 없음: ${String(userId)}`);
      return;
    }

    setDeleteOpen(false); // 먼저 닫아서 중복 클릭 방지
    setDeleting(true);

    try {
      const uid = encodeURIComponent(userId);
      console.log("DELETE userId:", userId, "encoded:", uid);

      const res = await deleteFriend(uid); // 딱 1번만
      console.log("DELETE success:", res);

      navigation.goBack();
    } catch (e: any) {
      console.log(
        "DELETE failed:",
        e?.response?.status,
        e?.response?.data ?? e
      );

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

  const onPressTrash = () => setDeleteOpen(true);
  const onCancelDelete = () => {
    if (!deleting) setDeleteOpen(false);
  };

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      {/* AppBar */}
      <CustomHeader
        left={<LeftArrowIcon size={31} color={"#4A5086"} />}
        onLeftPress={() => navigation.goBack()}
        title={<LogoIcon size={75} />}
        right={
          <Image
            source={require("@/src/assets/img/delete_friend.png")}
            style={{ width: 27, height: 27 }}
            resizeMode="contain"
          />
        }
        onRightPress={onPressTrash}
      />
      {/* Profile */}
      <View
        style={{
          width: "100%",
          backgroundColor: "rgba(216, 215, 255, 0.3)",
          position: "relative",
          paddingBottom: 21,
        }}
      >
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
              backgroundColor: "white",
            }}
          >
            <Image
              source={profileSrc}
              style={{ width: 88, height: 88 }}
              resizeMode="cover"
            />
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

          <Text
            style={{
              fontSize: 15,
              fontWeight: "700",
              color: "#6B7280",
              lineHeight: 18,
            }}
          >
            {introText}
          </Text>
        </View>
      </View>

      {/* Memories */}
      <View style={{ paddingHorizontal: 29, paddingTop: 31 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 13,
          }}
        >
          <Text
            numberOfLines={1}
            style={{
              fontSize: 20,
              fontWeight: "800",
              color: "#A29AE8",
            }}
          >
            {friendName}
          </Text>

          <Text
            numberOfLines={1}
            style={{
              fontSize: 20,
              fontWeight: "800",
              color: "#252831",
            }}
          >
            님과 나의 추억
          </Text>
        </View>

        {beads.length === 0 ? (
          // 비어 있을 때
          <View
            style={{
              backgroundColor: "#F3F4F6",
              borderRadius: 15,
              paddingVertical: 36,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: "700",
                color: "#9CA3AF",
              }}
            >
              친구가 공유한 기억 구슬이 없어요
            </Text>
          </View>
        ) : (
          // 구슬 있을 때
          <View
            style={{
              backgroundColor: "#E6E9F0",
              borderRadius: 15,
              padding: 16,
              gap: 14,
            }}
          >
            <MarbleSlots
              beads={beads}
              onPressBead={(b) => {
                setSelected(b);
                setOpen(true);
              }}
            />
          </View>
        )}
      </View>

      {/* 삭제 알림창 */}
      <Modal
        visible={deleteOpen}
        transparent
        animationType="fade"
        onRequestClose={onCancelDelete}
      >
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
            <Text
              style={{ textAlign: "center", fontSize: 18, color: "#252831" }}
              className="font-bold"
            >
              <Text style={{ color: "#A29AE8" }}>{friendName}</Text>
              <Text>님을 친구 목록에서{"\n"}삭제하시겠어요?</Text>
            </Text>

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginTop: 31,
              }}
            >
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
                <Text className="text-[13px] font-bold text-[#252831]">
                  취소
                </Text>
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

      {/* Memo Card */}
      <Modal visible={open} transparent onRequestClose={() => setOpen(false)}>
        <Pressable
          onPress={() => setOpen(false)}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.35)",
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 18,
          }}
        >
          <Pressable
            onPress={() => {}}
            style={{ width: "100%", maxWidth: 360 }}
          >
            {/* 닫기 */}
            <View style={{ alignItems: "flex-end", marginBottom: 8 }}>
              <TouchableOpacity
                onPress={() => {
                  setOpen(false);
                  setSelected(null);
                }}
                activeOpacity={0.8}
              >
                <Text style={{ fontSize: 22, color: "white" }}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* 카드 */}
            {selected && (
              <MemoCard
                emotion={selected.emotion}
                content={selected.content}
                created_at={selected.created_at}
                photo_url={selected.photo_url}
                className="rounded-[18px] overflow-hidden"
              />
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function MarbleSlots({
  beads,
  onPressBead,
}: {
  beads: Bead[];
  onPressBead: (b: Bead) => void;
}) {
  // 5개 기준 슬라이싱
  const rows = useMemo(() => {
    const out: Bead[][] = [];
    for (let i = 0; i < beads.length; i += 5) {
      out.push(beads.slice(i, i + 5));
    }
    return out;
  }, [beads]);

  return (
    <>
      {rows.map((row, rowIdx) => {
        const slots: (Bead | null)[] = Array.from(
          { length: 5 },
          (_, i) => row[i] ?? null
        );
        return (
          <View
            key={rowIdx}
            style={{
              width: 296,
              height: 61,
              backgroundColor: "rgba(255, 255, 255, 0.45)",
              borderColor: "rgba(255, 255, 255, 0.2)",
              borderRadius: 30.5,
              paddingHorizontal: 16,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {slots.map((b, idx) => {
              if (!b) {
                return (
                  <View
                    key={`empty-${rowIdx}-${idx}`}
                    style={{ width: 46, height: 46 }}
                  />
                );
              }
              return (
                <TouchableOpacity
                  key={b.id}
                  activeOpacity={0.85}
                  onPress={() => onPressBead(b)}
                >
                  <Image
                    source={getBubbleImage(b.emotion)}
                    style={{ width: 46, height: 46 }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        );
      })}
    </>
  );
}
