import React, { useState, useEffect } from "react";
import { View, Text, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { deleteFriend, getOurMemory } from "@/src/api/friend";
import SharedMemorySection from "@/src/screens/friend/SharedMemorySection";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { LogoIcon, LeftArrowIcon } from "@/src/components/icons";
import { useAlert } from "@/src/context/AlertContext"; // ✅ 전역 알림
import { RootStackParamList } from "@/src/navigation/types";

const PROFILE = require("@/src/assets/img/noneprofile.png");

type FriendDetailRouteProp = RouteProp<
  RootStackParamList,
  "FriendDetailScreen"
>;
type FriendDetailNavProp = NativeStackNavigationProp<RootStackParamList>;

// API 응답 타입
type SharedMemory = {
  id: number;
  sender_ID: string;
  emotion: number;
  content: string;
  created_at: string;
  photo_url: string;
  shared_at: string;
};

// 화면 표시용 Bead 타입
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
  const { showAlert } = useAlert();

  // route.params의 userId는 '친구의 ID'입니다.
  const { friendId, name, profileImg, intro, userId } = route.params;

  const friendName = name ?? "이름 없음";
  const friendProfileImg = profileImg ?? null;
  const introText = intro ?? "소개가 아직 없어요.";
  const profileSrc = friendProfileImg ? { uri: friendProfileImg } : PROFILE;

  const [beads, setBeads] = useState<Bead[]>([]);
  const [beadLoading, setBeadLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false); // 중복 실행 방지

  // 1. 친구와의 공유 기억 불러오기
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

  // 2. 실제 삭제 API 호출 함수
  const executeDeleteFriend = async () => {
    if (isDeleting) return;
    if (!userId) {
      showAlert({
        title: "오류",
        description: "유저 정보가 없습니다.",
        hideCancel: true,
      });
      return;
    }

    try {
      setIsDeleting(true);
      const uid = encodeURIComponent(userId);
      await deleteFriend(uid);

      // 삭제 성공
      showAlert({
        title: "삭제 완료",
        description: "친구 목록에서 삭제되었습니다.",
        hideCancel: true,
        closeOnConfirm: true,
        onConfirm: () => {
          setIsDeleting(false);
          navigation.goBack();
        },
      });
    } catch (e: any) {
      // 404면 이미 없는 유저 -> 조용히 뒤로가기
      if (e?.response?.status === 404) {
        setIsDeleting(false);
        navigation.goBack();
        return;
      }

      // 실패 알림
      showAlert({
        title: "삭제 실패",
        description: "삭제 중 문제가 발생했습니다.",
        hideCancel: true,
        onConfirm: () => setIsDeleting(false),
      });
    }
  };

  // 3. 삭제 버튼 핸들러 (Alert 띄우기)
  const handleDeleteFriend = () => {
    showAlert({
      title: "친구 삭제",
      description: `${friendName} 님을 친구 목록에서\n삭제하시겠어요?`,
      confirmText: "삭제",
      cancelText: "취소",
      closeOnConfirm: false, // 로딩 처리를 위해 자동 닫기 방지
      onConfirm: async () => {
        await executeDeleteFriend();
      },
    });
  };

  // 4. 구슬 클릭 핸들러 (TO / FROM 로직)
  const handlePressBead = (b: Bead) => {
    // userId는 현재 보고 있는 친구의 ID입니다.
    // sender_ID가 친구 ID와 같다면 -> 친구가 보낸 것 (FROM)
    // sender_ID가 친구 ID와 다르다면 -> 내가 보낸 것 (TO)
    const isFromFriend = b.sender_ID === userId;

    const footerText = isFromFriend ? `FROM. ${userId}` : `TO. ${userId}`;

    const memoData = {
      id: b.id,
      date: b.created_at,
      content: b.content,
      emotion: b.emotion,
      diaryImage: b.photo_url ? { uri: b.photo_url } : null,
      isFavorite: false, // 공유된 기억은 즐겨찾기 상태를 알 수 없으므로 false
    };

    navigation.navigate("MemoPopup", {
      data: memoData,
      footerText: footerText, // ✅ 조립된 텍스트 전달
      hideActions: true, // 친구 구슬은 수정/삭제 불가
    });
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
      <View className="w-full bg-[rgba(216,215,255,0.3)] pb-6 relative">
        <View className="flex-row items-center pt-6 pl-6">
          {/* 프로필 이미지 */}
          <View className="w-24 h-24 rounded-full overflow-hidden bg-white">
            <Image
              source={profileSrc}
              className="w-24 h-24"
              resizeMode="cover"
            />
          </View>

          {/* 텍스트 정보 */}
          <View className="ml-6 flex-1 pr-4">
            <Text
              numberOfLines={1}
              className="text-[22px] text-black font-extrabold"
            >
              {friendName}
            </Text>

            <Text
              numberOfLines={1}
              className="text-[15px] text-gray-500 mt-2 font-semibold"
            >
              @{userId}
            </Text>
          </View>
        </View>

        {/* 소개글 말풍선 */}
        <View className="mt-7 mx-5 bg-white border-2 border-[#252831] rounded-3xl px-5 py-6">
          {/* 말풍선 꼬리 */}
          <View className="absolute left-[30px] -top-[14px] w-0 h-0 border-l-[10px] border-r-[10px] border-b-[14px] border-l-transparent border-r-transparent border-b-[#252831]" />
          <View className="absolute left-[31px] -top-[10px] w-0 h-0 border-l-[9px] border-r-[9px] border-b-[12px] border-l-transparent border-r-transparent border-b-white" />

          <Text className="text-[15px] font-bold text-gray-500 leading-5">
            {introText}
          </Text>
        </View>
      </View>

      {/* Shared Memory Section */}
      {/* MarbleSlots 로직을 내부로 위임하여 코드가 깔끔해졌습니다. */}
      <SharedMemorySection
        friendName={friendName}
        friendId={userId}
        beads={beads}
        onPressBead={handlePressBead}
      />
    </View>
  );
}
