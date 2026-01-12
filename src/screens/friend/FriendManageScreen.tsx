import { useFocusEffect } from "@react-navigation/native";
import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  TextInput,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { MaterialIcons } from "@expo/vector-icons";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/src/navigation/types";
import {
  getFriendList,
  getFriendRequests,
  acceptFriendRequest,
  denyFriendRequest,
} from "@/src/api/friend";
import { FriendAddIcon, LeftArrowIcon } from "@/src/components/icons";

const ADD = FriendAddIcon;
const BACK = LeftArrowIcon;
const PROFILE = require("@/src/assets/img/noneprofile.png");
const MARBLE = require("@/src/assets/img/friend_marble.png");

type TabKey = "friends" | "requests";
type Friend = {
  id: number;
  userId: string;
  name: string;
  profileImg?: string | null;
  intro?: string | null;
};
type FriendRequest = {
  requestId: number;
  userId: string;
  name: string;
  profileImg?: string | null;
};
type Nav = NativeStackNavigationProp<RootStackParamList>;

//친구 요청 거절 친구 요청 수락
function RequestRow({
  requestId,
  profileImg,
  name,
  onAcceptDone,
  onRejectDone,
}: {
  requestId: number;
  name: string;
  profileImg?: string | null;
  onAcceptDone: (requestId: number, name: string) => void;
  onRejectDone: (requestId: number) => void;
}) {
  const [rowLoading, setRowLoading] = useState(false);
  const src = profileImg ? { uri: profileImg } : PROFILE;

  const onReject = async () => {
    try {
      setRowLoading(true);
      await denyFriendRequest(requestId);
      onRejectDone(requestId);
    } finally {
      setRowLoading(false);
    }
  };

  const onAccept = async () => {
    try {
      setRowLoading(true);
      await acceptFriendRequest(requestId);
      onAcceptDone(requestId, name);
    } finally {
      setRowLoading(false);
    }
  };

  return (
    <View className="flex-row items-center h-[48px] bg-white">
      <Image
        source={src}
        className="w-[45px] h-[45px] rounded-full mr-4"
        resizeMode="cover"
      />
      <Text className="flex-1 text-[18px] font-bold text-[#252831]">
        {name}
      </Text>

      <View className="flex-row items-center gap-3">
        <TouchableOpacity
          onPress={onReject}
          disabled={rowLoading}
          className="h-[33px] w-[49px] rounded-[10px] bg-[#D9D9D9] items-center justify-center"
          activeOpacity={0.8}
        >
          <Text className="text-[13px] text-[#252831]">
            {rowLoading ? "..." : "거절"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onAccept}
          disabled={rowLoading}
          className="h-[33px] w-[49px] rounded-[10px] bg-[#A29AE8] items-center justify-center"
          activeOpacity={0.8}
        >
          <Text className="text-[13px] text-white">
            {rowLoading ? "..." : "수락"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function FriendManageScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();

  const [tab, setTab] = useState<TabKey>("friends");
  const [query, setQuery] = useState("");

  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(false);

  //친구 목록
  const loadFriends = useCallback(async () => {
    try {
      setLoading(true);
      const list = await getFriendList();

      setFriends(
        list.map((x) => ({
          id: x.id,
          userId: x.user_ID, // 서버 응답 키에 맞춰서
          name: x.user_name,
          profileImg: x.profile_img,
          intro: x.intro,
        }))
      );
    } catch (e) {
      console.log("친구 목록 불러오기 실패:", e);
      setFriends([]);
    } finally {
      setLoading(false);
    }
  }, []);

  //친구 요청 목록
  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);

      const list = await getFriendRequests();

      setRequests(
        list.map((x) => ({
          requestId: x.request_id,
          userId: x.user_ID,
          name: x.user_name,
          profileImg: x.user_img ?? null,
        }))
      );
    } catch (e) {
      console.log("친구 요청 목록 불러오기 실패:", e);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const onPressFriendAdd = useCallback(() => {
    navigation.navigate("FriendAddScreen");
  }, [navigation]);

  useEffect(() => {
    if (tab === "friends") loadFriends();
    else loadRequests();
  }, [tab, loadFriends, loadRequests]);

  useFocusEffect(
    useCallback(() => {
      if (tab === "friends") loadFriends();
      else loadRequests();
    }, [tab, loadFriends, loadRequests])
  );

  // 탭에 따른 원본 리스트
  const rawList = useMemo(
    () => (tab === "friends" ? friends : requests),
    [tab, friends, requests]
  );

  // friends 탭에서만 검색 적용
  const data = useMemo(() => {
    if (tab !== "friends") return rawList;

    const q = query.trim();
    if (!q) return rawList;
    return rawList.filter((x) => x.name.includes(q));
  }, [tab, rawList, query]);

  // ---- Row UI ----
  const FriendRow = useCallback(
    ({ name, profileImg }: { name: string; profileImg?: string | null }) => {
      const src = profileImg ? { uri: profileImg } : PROFILE;
      return (
        <View className="flex-row items-center h-[48px] bg-white">
          <Image
            source={src}
            className="w-[45px] h-[45px] rounded-full mr-4"
            resizeMode="cover"
          />
          <Text className="flex-1 text-[18px] font-bold text-[#252831]">
            {name}
          </Text>
          <Image
            source={MARBLE}
            style={{ width: 53, height: 48 }}
            resizeMode="contain"
          />
        </View>
      );
    },
    []
  );

  const onPressFriend = useCallback(
    (fr: Friend) => {
      navigation.navigate("FriendDetailScreen", {
        friendId: fr.id,
        userId: fr.userId,
        name: fr.name,
        profileImg: fr.profileImg ?? null,
        intro: fr.intro ?? null,
      });
    },
    [navigation]
  );

  const renderRow = useCallback(
    ({ item }: { item: Friend | FriendRequest }) => {
      if (tab === "requests") {
        const req = item as FriendRequest;
        return (
          <RequestRow
            requestId={req.requestId}
            name={req.name}
            profileImg={req.profileImg}
            onRejectDone={(rid) =>
              setRequests((prev) => prev.filter((x) => x.requestId !== rid))
            }
            onAcceptDone={async (rid, n) => {
              setRequests((prev) => prev.filter((x) => x.requestId !== rid));

              // 친구목록 다시 로딩
              const list = await getFriendList();
              setFriends(
                list.map((x) => ({
                  id: x.id,
                  userId: x.user_ID,
                  name: x.user_name,
                  profileImg: x.profile_img,
                  intro: x.intro,
                }))
              );
            }}
          />
        );
      }

      const fr = item as Friend;
      return (
        <TouchableOpacity activeOpacity={0.8} onPress={() => onPressFriend(fr)}>
          <FriendRow name={fr.name} profileImg={fr.profileImg} />
        </TouchableOpacity>
      );
    },
    [tab, onPressFriend, FriendRow, RequestRow]
  );

  // ---- 레이아웃 수치 (기존 비율 유지하면서 요청 탭만 당김) ----
  const SEARCH_TOP = 196;
  const LIST_TOP_FRIENDS = 285;
  const LIST_TOP_REQUESTS = 230;

  const listTop = tab === "friends" ? LIST_TOP_FRIENDS : LIST_TOP_REQUESTS;

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      {/* AppBar */}
      <View className="h-14 px-5 flex-row items-center justify-center">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="absolute left-3 p-2"
        >
          <LeftArrowIcon size={31} color={"#4A5086"} />
        </TouchableOpacity>

        <Text className="text-[20px] font-extrabold text-[#495B89]">
          친구 관리
        </Text>

        <TouchableOpacity
          onPress={onPressFriendAdd}
          className="absolute right-3 p-2"
        >
          <FriendAddIcon color={"#495B89"} />
        </TouchableOpacity>
      </View>

      {/* Tab */}
      <View style={{ position: "absolute", top: 123, left: 30, right: 30 }}>
        <View className="h-[46px] bg-[#EDEDED] rounded-full px-1 flex-row items-center">
          <TouchableOpacity
            className={`flex-1 h-[38px] rounded-full items-center justify-center ${
              tab === "friends" ? "bg-white" : "bg-transparent"
            }`}
            onPress={() => setTab("friends")}
          >
            <Text className="font-bold text-[#252831]">내 친구</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`flex-1 h-[38px] rounded-full items-center justify-center ${
              tab === "requests" ? "bg-white" : "bg-transparent"
            }`}
            onPress={() => setTab("requests")}
          >
            <Text className="font-bold text-[#252831]">친구 요청</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search / Count */}
      <View
        style={{ position: "absolute", top: SEARCH_TOP, left: 30, right: 30 }}
      >
        {tab === "friends" ? (
          <>
            <View className="h-[45px] flex-row items-center border border-[#DADADA] bg-[#FAFAFA] rounded-full px-4 py-3">
              <MaterialIcons
                name="search"
                size={28}
                color="rgba(153,153,153,0.5)"
                style={{ marginRight: 10 }}
              />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="친구 이름을 검색해보세요."
                placeholderTextColor="rgba(153,153,153,0.5)"
                className="flex-1 text-[17px] font-bold"
                style={{
                  fontFamily: "NanumSquareNeo-Bold",
                  lineHeight: 19,
                  paddingVertical: 0,
                }}
              />
            </View>

            <Text className="mt-3 text-[13px] text-[#808080] mx-3">
              구슬 친구 {friends.length}
            </Text>
          </>
        ) : (
          <Text className="text-[13px] text-[#808080] mx-3">
            새로운 요청 {requests.length}개
          </Text>
        )}
      </View>

      {/* List */}
      <View
        style={{
          position: "absolute",
          top: listTop,
          left: 30,
          right: 30,
          bottom: 0,
        }}
      >
        <FlatList
          data={data}
          keyExtractor={(item) =>
            tab === "friends"
              ? String((item as Friend).id)
              : String((item as FriendRequest).requestId)
          }
          renderItem={renderRow}
          ItemSeparatorComponent={() => (
            <View className="mx-5">
              <View className="h-[10px]" />
              <View className="h-[1px] bg-[#E5E5E5]" />
              <View className="h-[10px]" />
            </View>
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={
            <View className="items-center justify-center pt-10">
              <Text className="text-[#9CA3AF]">
                {loading ? "불러오는 중..." : "목록이 비어있어요."}
              </Text>
            </View>
          }
        />
      </View>
    </View>
  );
}
