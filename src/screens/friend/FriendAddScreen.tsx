import React, { useEffect, useState, useRef, useMemo } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { searchFriendById, sendFriendRequest } from "@/src/api/friend";
import AlarmModal from "@/src/components/ui/AlarmModal";
import { LeftArrowIcon } from "@/src/components/icons";

const PROFILE = require("@/src/assets/img/noneprofile.png");

export default function FriendAddScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const [query, setQuery] = useState("");
  const [resultName, setResultName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState("");

  const [requestLoading, setRequestLoading] = useState(false);
  const [requestMsg, setRequestMsg] = useState("");

  const [resultProfileImg, setResultProfileImg] = useState<string | null>(null);

  const [shownAlarmType, setShownAlarmType] =
    useState<FriendRequestModalType>(null);

  const profileSrc = resultProfileImg ? { uri: resultProfileImg } : PROFILE;

  const friendId = query.trim();

  const reqSeq = useRef(0);

  type FriendRequestModalType =
    | "success" // 요청 성공
    | "already_sent" //이미 요청
    | "not_accept" //상대방 요청 but 미수락
    | "already_friend" //이미 친구
    | "error" // 에러
    | null;

  const [alarmOpen, setAlarmOpen] = useState(false);
  const [alarmType, setAlarmType] = useState<FriendRequestModalType>(null);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResultName(null);
      setErrorText("");
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setErrorText("");

        const data = await searchFriendById(q);
        if (!data) throw new Error("NO_NAME");

        setResultName(data.user_name);
        setResultProfileImg(data.profile_img ?? null);
      } catch (e: any) {
        setResultName(null);
        setErrorText("해당 아이디의 사용자를 찾을 수 없어요.");
        console.log(
          "친구 검색 실패:",
          e?.response?.status,
          e?.response?.data ?? e
        );
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!alarmOpen) {
      const t = setTimeout(() => {
        setAlarmType(null), setShownAlarmType(null);
      }, 200);
      return () => clearTimeout(t);
    }
  }, [alarmOpen]);

  const onPressAddFriend = async () => {
    if (!friendId || !resultName || requestLoading) return;

    try {
      setRequestLoading(true);
      setRequestMsg("");

      await sendFriendRequest(friendId);

      // 친구 요청 성공
      setShownAlarmType("success");
      setAlarmType("success");
      setAlarmOpen(true);
    } catch (e: any) {
      const status = e?.response?.status;
      const detail = e?.response?.data?.detail;

      console.log("친구 요청 보내기 실패:", status, e?.response?.data ?? e);

      // 이미 친구
      if (status === 409 || (status === 400 && detail === "이미 친구입니다.")) {
        setShownAlarmType("already_friend");
        setAlarmType("already_friend");
        setAlarmOpen(true);
        return;
      }

      //내가 이미 신청
      if (
        status === 409 ||
        (status === 400 && detail === "이미 요청을 보냈습니다.")
      ) {
        setShownAlarmType("already_sent");
        setAlarmType("already_sent");
        setAlarmOpen(true);
        return;
      }

      //내가 미수락
      if (
        status === 409 ||
        (status === 400 && detail === "상대방이 친추를 이미 보냈습니다.")
      ) {
        setShownAlarmType("not_accept");
        setAlarmType("not_accept");
        setAlarmOpen(true);
        return;
      }

      //그외
      setAlarmType("error");
      setAlarmOpen(true);
      setRequestMsg("친구 요청에 실패했어요. 잠시 후 다시 시도해주세요.");
    } finally {
      setRequestLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      style={{ paddingTop: insets.top }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View className="flex-1 bg-white">
        {/* AppBar */}
        <View className="h-14 px-5 flex-row items-center justify-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="absolute left-3 p-2"
          >
            <LeftArrowIcon size={31} color={"#4A5086"} />
          </TouchableOpacity>

          <Text className="text-[20px] font-extrabold text-[#495B89]">
            ID로 친구 추가하기
          </Text>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled">
          {/* Search */}
          <View className="px-[30px] mt-5">
            <View className="h-[45px] flex-row items-center border border-[#DADADA] bg-[#FAFAFA] rounded-full px-4">
              <MaterialIcons
                name="search"
                size={26}
                color="rgba(153,153,153,0.5)"
                style={{ marginRight: 10 }}
              />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="친구 아이디를 검색해보세요."
                placeholderTextColor="rgba(153,153,153,0.5)"
                className="flex-1 text-[16px] font-bold"
                style={{
                  fontFamily: "NanumSquareNeo-Bold",
                  paddingVertical: 0,
                  includeFontPadding: false,
                }}
                returnKeyType="search"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          {/* Result Card */}
          {query.trim().length > 0 && resultName && (
            <View className="px-[30px] mt-6">
              <View className="bg-[#F3F4F6] rounded-[10px] px-6 py-8 items-center">
                <View
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    overflow: "hidden",
                    backgroundColor: "#E5E7EB",
                  }}
                >
                  <Image
                    source={profileSrc}
                    style={{ width: "100%", height: "100%" }}
                    resizeMode="cover"
                  />
                </View>

                <Text className="text-[18px] font-bold text-[#000000] mt-4">
                  {resultName}
                </Text>

                <TouchableOpacity
                  onPress={onPressAddFriend}
                  disabled={requestLoading}
                  activeOpacity={0.85}
                  className="w-[153px] h-[33px] rounded-[10px] items-center justify-center mt-5 bg-[#A9A7F6]"
                >
                  <Text className="text-[15px] text-white">친구 추가하기</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>

        {/* 친구 추가 상태에 따른 모달 */}
        <AlarmModal
          isVisible={alarmOpen}
          onClose={() => {
            setAlarmOpen(false);
          }}
          onConfirm={() => {
            setAlarmOpen(false);
          }}
          title={
            shownAlarmType === "success"
              ? "친구 신청을 보냈어요!"
              : shownAlarmType === "already_friend"
              ? "이미 친구에요!"
              : shownAlarmType === "already_sent"
              ? "이미 친구 신청을 보냈어요!"
              : shownAlarmType === "not_accept"
              ? "상대가 이미 친구 요청을 보냈어요!"
              : "오류"
          }
          description={
            shownAlarmType === "success"
              ? "상대가 수락하면 친구가 돼요."
              : shownAlarmType === "already_friend"
              ? "친구 목록을 확인해 주세요."
              : shownAlarmType === "already_sent"
              ? "상대가 아직 수락하지 않았어요."
              : shownAlarmType === "not_accept"
              ? "친구 요청 탭에서 수락할 수 있어요."
              : "잠시 후 다시 시도해 주세요!"
          }
          confirmText="확인"
          hideCancel
        />
      </View>
    </KeyboardAvoidingView>
  );
}
