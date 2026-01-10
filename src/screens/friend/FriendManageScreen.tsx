import React, { useEffect, useMemo, useState, useCallback } from "react";
import { View, Text, TouchableOpacity, Image, TextInput, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { MaterialIcons } from "@expo/vector-icons";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/src/navigation/types";
import { getFriendList, acceptFriendRequest, denyFriendRequest } from "@/src/api/friend";

const ADD = require("@/src/assets/img/add_friend.png");
const BACK = require("@/src/assets/img/go_back.png");
const PROFILE = require("@/src/assets/img/friend_profile.png");
const MARBLE = require("@/src/assets/img/friend_marble.png");

type TabKey = "friends" | "requests";
type Friend = { id: number; name: string; profileImg?: string | null; intro?: string | null; };
type FriendRequest = { id: number; name: string };
type Nav = NativeStackNavigationProp<RootStackParamList>;

//친구 요청 거절 친구 요청 수락
function RequestRow({
  id,
  name,
  onAcceptDone,
  onRejectDone,
}: {
  id: number;
  name: string;
  onAcceptDone: (id: number, name: string) => void;
  onRejectDone: (id: number) => void;
}) {
  const [rowLoading, setRowLoading] = useState(false);

  const onReject = async () => {
    try {
      setRowLoading(true);
      await denyFriendRequest(id);
      onRejectDone(id);
    } catch (e) {
      console.log("친구 요청 거절 실패:", e);
    } finally {
      setRowLoading(false);
    }
  };

  const onAccept = async () => {
    try {
      setRowLoading(true);
      await acceptFriendRequest(id);
      onAcceptDone(id, name);
    } catch (e) {
      console.log("친구 요청 수락 실패:", e);
    } finally {
      setRowLoading(false);
    }
  };

  return (
    <View className="flex-row items-center h-[48px] bg-white">
      <Image source={PROFILE} className="w-[45px] h-[45px] rounded-full mr-4" resizeMode="cover" />
      <Text className="flex-1 text-[18px] font-bold text-[#252831]">{name}</Text>

      <View className="flex-row items-center gap-3">
        <TouchableOpacity
          onPress={onReject}
          disabled={rowLoading}
          className="h-[33px] w-[49px] rounded-[10px] bg-[#D9D9D9] items-center justify-center"
          activeOpacity={0.8}
        >
          <Text className="text-[13px] text-[#252831]">{rowLoading ? "..." : "거절"}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onAccept}
          disabled={rowLoading}
          className="h-[33px] w-[49px] rounded-[10px] bg-[#A29AE8] items-center justify-center"
          activeOpacity={0.8}
        >
          <Text className="text-[13px] text-white">{rowLoading ? "..." : "수락"}</Text>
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

  const onPressFriendAdd = useCallback(() => {
    navigation.navigate("FriendAddScreen");
  }, [navigation]);

  //친구목록 api
  useEffect(() => {
    let alive = true;

    const loadFriends = async () => {
      try {
        setLoading(true);

        const list = await getFriendList();

        if (!alive) return;

        setFriends(
          list.map((x) => ({
            id: x.id,
            name: x.user_name,
            profileImg: x.profile_img,
            intro: x.intro,
          }))
        );
      } catch (e) {
        console.log("친구 목록 불러오기 실패:", e);
        if (alive) setFriends([]);
      } finally {
        if (alive) setLoading(false);
      }
    };

    loadFriends();

    return () => {
      alive = false;
    };
  }, []);


  // 탭에 따른 원본 리스트
  const rawList = useMemo(() => (tab === "friends" ? friends : requests), [tab, friends, requests]);

  // friends 탭에서만 검색 적용
  const data = useMemo(() => {
    if (tab !== "friends") return rawList;

    const q = query.trim();
    if (!q) return rawList;
    return rawList.filter((x) => x.name.includes(q));
  }, [tab, rawList, query]);

  // ---- Row UI ----
  const FriendRow = useCallback(({ name, profileImg }: { name: string; profileImg?: string | null }) => {
    const src = profileImg ? { uri: profileImg } : PROFILE;
    return (
      <View className="flex-row items-center h-[48px] bg-white">
        <Image source={src} className="w-[45px] h-[45px] rounded-full mr-4" resizeMode="cover" />
        <Text className="flex-1 text-[18px] font-bold text-[#252831]">{name}</Text>
        <Image source={MARBLE} style={{ width: 53, height: 48 }} resizeMode="contain" />
      </View>
    );
  }, []);

    const onPressFriend = useCallback(
      (fr: Friend) => {
        navigation.navigate("FriendDetailScreen", {
          friendId: fr.id,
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
                  id={req.id}
                  name={req.name}
                  onRejectDone={(rid) => setRequests((prev) => prev.filter((x) => x.id !== rid))}
                  onAcceptDone={(rid, n) => {
                    setRequests((prev) => prev.filter((x) => x.id !== rid));
                    setFriends((prev) => [{ id: rid, name: n }, ...prev]);
                  }}
                />
              );
            }

            const fr = item as Friend;
            return (
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => onPressFriend(fr)}
            >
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
        <TouchableOpacity onPress={() => navigation.goBack()} className="absolute left-3 p-2">
          <Image source={BACK} style={{ width: 43, height: 38 }} resizeMode="contain" />
        </TouchableOpacity>

        <Text className="text-[20px] font-extrabold text-[#495B89]">친구 관리</Text>

        <TouchableOpacity onPress={onPressFriendAdd} className="absolute right-3 p-2">
          <Image source={ADD} style={{ width: 29, height: 29 }} resizeMode="contain" />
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
      <View style={{ position: "absolute", top: SEARCH_TOP, left: 30, right: 30 }}>
        {tab === "friends" ? (
          <>
            <View className="h-[45px] flex-row items-center border border-[#DADADA] bg-[#FAFAFA] rounded-full px-4 py-3">
              <MaterialIcons name="search" size={28} color="rgba(153,153,153,0.5)" style={{ marginRight: 10 }} />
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

            <Text className="mt-3 text-[13px] text-[#808080] mx-3">구슬 친구 {friends.length}</Text>
          </>
        ) : (
          <Text className="text-[13px] text-[#808080] mx-3">새로운 요청 {requests.length}개</Text>
        )}
      </View>

      {/* List */}
      <View style={{ position: "absolute", top: listTop, left: 30, right: 30, bottom: 0 }}>
        <FlatList
          data={data}
          keyExtractor={(item) => String(item.id)}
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
              <Text className="text-[#9CA3AF]">{loading ? "불러오는 중..." : "목록이 비어있어요."}</Text>
            </View>
          }
        />
      </View>
    </View>
  );
}
