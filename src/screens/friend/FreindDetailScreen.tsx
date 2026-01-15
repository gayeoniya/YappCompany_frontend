import React, { useMemo, useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { deleteFriend, getOurMemory } from "@/src/api/friend";
import SharedMemorySection from "@/src/screens/friend/SharedMemorySection";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { LogoIcon, LeftArrowIcon } from "@/src/components/icons";
import { getBubbleImage } from "@/src/constants/bubble";
import { useAlert } from "@/src/context/AlertContext"; // ✅ 전역 알림
import { RootStackParamList } from "@/src/navigation/types";

const PROFILE = require("@/src/assets/img/noneprofile.png");

type FriendDetailRouteProp = RouteProp<
  RootStackParamList,
  "FriendDetailScreen"
>;
type FriendDetailNavProp = NativeStackNavigationProp<RootStackParamList>;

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
  sender_ID: string;
  emotion: number;
  content: string;
  created_at: string;
  photo_url?: string;
};

export default function FriendDetailScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<FriendDetailNavProp>();
  const route = useRoute<FriendDetailRouteProp>();
  const { showAlert } = useAlert(); // ✅ 리모컨

  const { friendId, name, profileImg, intro, userId } = route.params;

  const friendName = name ?? "이름 없음";
  const friendProfileImg = profileImg ?? null;
  const introText = intro ?? "소개가 아직 없어요.";
  const profileSrc = friendProfileImg ? { uri: friendProfileImg } : PROFILE;

  const [beads, setBeads] = useState<Bead[]>([]);
  const [beadLoading, setBeadLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!userId) return;
      try {
        setBeadLoading(true);
        const list: SharedMemory[] = await getOurMemory(userId);

        setBeads(
          list.map((x) => ({
            id: x.id,
            sender_ID: x.sender_ID,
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

  // 1. 실제 삭제 API를 호출하는 실행 함수 (분리됨)
  const executeDeleteFriend = async () => {
    if (!userId) {
      showAlert({
        title: "오류",
        description: "유저 정보가 없습니다.",
        hideCancel: true,
      });
      return;
    }

    try {
      const uid = encodeURIComponent(userId);
      await deleteFriend(uid);

      // 성공 시 알림 (여기서 성공 알림 띄우고 -> 확인 누르면 뒤로가기)
      showAlert({
        title: "삭제 완료",
        description: "친구 목록에서 삭제되었습니다.",
        hideCancel: true,
        closeOnConfirm: true,
        onConfirm: () => navigation.goBack(),
      });
    } catch (e: any) {
      // 이미 없는 유저면(404) 그냥 뒤로가기
      if (e?.response?.status === 404) {
        navigation.goBack();
        return;
      }

      // 실패 시 알림
      showAlert({
        title: "삭제 실패",
        description: "삭제 중 문제가 발생했습니다.",
        hideCancel: true,
      });
    }
  };

  // 2. 삭제 버튼 클릭 시 실행되는 함수 (질문만 함)
  const handleDeleteFriend = () => {
    showAlert({
      title: "친구 삭제",
      description: `${friendName} 님을 친구 목록에서\n삭제하시겠어요?`,
      confirmText: "삭제",
      cancelText: "취소",
      closeOnConfirm: false, // 삭제 로직(executeDeleteFriend) 실행을 위해 바로 닫지 않음

      // 확인 버튼을 눌렀을 때만 실행 함수 호출
      onConfirm: executeDeleteFriend,

      // 취소 버튼을 누르거나 배경을 누르면,
      // AlertContext 내부에서 자동으로 모달만 닫으므로 아무 일도 일어나지 않음.
    });
  };

  const handlePressBead = (b: Bead) => {
    const memoData = {
      id: b.id,
      date: b.created_at,
      content: b.content,
      emotion: b.emotion,
      diaryImage: b.photo_url ? { uri: b.photo_url } : null,
      isFavorite: false,
      from: b.sender_ID,
    };

    navigation.navigate("MemoPopup", { data: memoData });
  };

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      {/* AppBar */}
      <CustomHeader
        left={<LeftArrowIcon size={27} color={"#4A5086"} />}
        onLeftPress={() => navigation.goBack()}
        title={<LogoIcon size={75} />}
        right={
          <Image
            source={require("@/src/assets/img/delete_friend.png")}
            className="w-[27px] h-[27px]"
            resizeMode="contain"
          />
        }
        onRightPress={handleDeleteFriend}
      />

      {/* Profile Section */}
      <View className="w-full bg-[rgba(216,215,255,0.3)] pb-5 relative">
        <View className="flex-row items-center pt-6 pl-6">
          {/* ✅ [수정 2] w-22(없는 클래스) -> w-24(표준 클래스)로 변경 */}
          <View className="w-24 h-24 rounded-full overflow-hidden bg-white">
            <Image
              source={profileSrc}
              className="w-24 h-24"
              resizeMode="cover"
            />
          </View>

          <View className="ml-6 flex-1 pr-4">
            <Text
              numberOfLines={1}
              className="text-[22px] text-black font-extrabold"
            >
              {friendName}
            </Text>

            <Text
              numberOfLines={1}
              className="text-[15px] text-gray-500 mt-1 font-semibold"
            >
              @{userId}
            </Text>
          </View>
        </View>

        {/* 말풍선 */}
        <View className="mt-5 mx-5 bg-white border-2 border-[#252831] rounded-2xl px-5 py-6">
          <View className="absolute left-[30px] -top-[14px] w-0 h-0 border-l-[10px] border-r-[10px] border-b-[14px] border-l-transparent border-r-transparent border-b-[#252831]" />
          <View className="absolute left-[31px] -top-[10px] w-0 h-0 border-l-[9px] border-r-[9px] border-b-[12px] border-l-transparent border-r-transparent border-b-white" />

          <Text className="text-[15px] font-bold text-gray-500 leading-5">
            {introText}
          </Text>
        </View>
      </View>

      <SharedMemorySection
        friendName={friendName}
        friendId={userId}
        beads={beads}
        MarbleSlots={MarbleSlots}
        onPressBead={handlePressBead}
      />
    </View>
  );
}

// ------------------------------------------------------------------
// Sub Component: MarbleSlots
// ------------------------------------------------------------------
function MarbleSlots({
  beads,
  onPressBead,
  cardWidth,
}: {
  beads: Bead[];
  onPressBead: (b: Bead) => void;
  cardWidth: number;
}) {
  const rows = useMemo(() => {
    const out: Bead[][] = [];
    for (let i = 0; i < beads.length; i += 5) out.push(beads.slice(i, i + 5));
    return out;
  }, [beads]);

  return (
    <>
      {rows.map((row, rowIdx) => {
        const slots: (Bead | null)[] = Array.from(
          { length: 5 },
          (_, i) => row[i] ?? null
        );
        const isLast = rowIdx === rows.length - 1;

        return (
          <View
            key={rowIdx}
            className={`w-full h-[81px] bg-gray-200/75 border border-gray-300/80 rounded-full flex-row justify-between items-center px-4 self-center ${
              isLast ? "mb-0" : "mb-3.5"
            }`}
            style={{ width: cardWidth }}
          >
            {slots.map((b, idx) => (
              <View
                key={idx}
                className="flex-1 items-center justify-center h-full"
              >
                {b ? (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => onPressBead(b)}
                    className="w-16 h-16 items-center justify-center"
                  >
                    <Image
                      source={getBubbleImage(b.emotion)}
                      className="w-16 h-16"
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                ) : (
                  <View className="w-16 h-16" />
                )}
              </View>
            ))}
          </View>
        );
      })}
    </>
  );
}
