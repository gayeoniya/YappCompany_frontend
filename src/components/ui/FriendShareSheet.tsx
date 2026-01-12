import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Dimensions,
  Keyboard, // 키보드 제어
  TouchableWithoutFeedback, // 터치 감지
  KeyboardAvoidingView, // 키보드 회피
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

type Friend = {
  id: number | string;
  name: string;
  avatarUri?: string | null;
};

type Props = {
  visible: boolean;
  onClose: () => void;

  friends: Friend[];
  selectedFriendIds: Array<number | string>;
  onToggleFriend: (friendId: number | string) => void;

  onSubmit: (selectedFriendIds: Array<number | string>) => void | Promise<void>;

  title?: string;
  subtitle?: string;
  confirmText?: string;

  loading?: boolean;
  disabledFriendIds?: Array<number | string>;
};

const SCREEN_H_FOR_ANIM = 800;
const ROW_HEIGHT = 104;
const VISIBLE_ROWS = 2;
const LIST_HEIGHT = ROW_HEIGHT * VISIBLE_ROWS;

const DEFAULT_PROFILE_IMG = require("@/src/assets/img/noneprofile.png");

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function FriendShareSheet({
  visible,
  onClose,
  friends,
  selectedFriendIds,
  onToggleFriend,
  onSubmit,
  title = "친구에게 보내기",
  subtitle = "함께 기억할 친구를 선택해주세요.",
  confirmText = "보내기",
  loading = false,
  disabledFriendIds = [],
}: Props) {
  const insets = useSafeAreaInsets();
  const [searchText, setSearchText] = useState("");

  const sheetH = Math.min(620, Math.floor(SCREEN_H_FOR_ANIM * 0.75));
  const translateY = useRef(new Animated.Value(sheetH)).current;

  const disabledSet = useMemo(
    () => new Set((disabledFriendIds ?? []).map(String)),
    [disabledFriendIds]
  );

  const filteredFriends = useMemo(() => {
    if (!searchText) return friends;
    return friends.filter((f) =>
      f.name.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [friends, searchText]);

  const openAnim = useCallback(() => {
    Animated.timing(translateY, {
      toValue: 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [translateY]);

  const closeAnim = useCallback(() => {
    Keyboard.dismiss(); // 닫기 전에 키보드 내리기
    Animated.timing(translateY, {
      toValue: sheetH,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      onClose();
      setSearchText("");
    });
  }, [translateY, sheetH, onClose]);

  useEffect(() => {
    if (!visible) return;
    openAnim();
  }, [visible, openAnim]);

  const canSubmit = useMemo(
    () => selectedFriendIds.length > 0,
    [selectedFriendIds.length]
  );

  const handleConfirm = useCallback(async () => {
    if (!canSubmit) return;
    await onSubmit(selectedFriendIds);
    closeAnim();
  }, [canSubmit, onSubmit, selectedFriendIds, closeAnim]);

  const COLS = 4;
  const GAP_X = 14;
  const ITEM_W = Math.floor(
    (SCREEN_WIDTH - 48 - GAP_X * (COLS - 1)) / COLS
  );

  const CARD_W = 80;
  const CARD_PAD_Y = 10;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={closeAnim}
    >
      {/* 1. 배경 (Backdrop) */}
      <Pressable
        className="flex-1"
        style={{ backgroundColor: "rgba(0,0,0,0.25)" }}
        onPress={() => {
            // 배경 누르면 키보드 내리고 -> 모달 닫기
            Keyboard.dismiss();
            closeAnim();
        }}
      />

      {/* 2. 키보드 회피 뷰 (KeyboardAvoidingView) */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
        }}
        // 키보드가 올라올 때 시트가 너무 위로 가지 않게 오프셋 조정이 필요할 수 있음 (필요 시 조절)
        keyboardVerticalOffset={Platform.OS === "ios" ? -20 : 0} 
      >
        <Animated.View
          style={{
            transform: [{ translateY }],
          }}
        >
          {/* 3. 시트 내부 터치 시 키보드 내리기 (TouchableWithoutFeedback) */}
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View
                style={{ paddingBottom: Math.max(insets.bottom, 16) }}
                className="bg-white rounded-t-[32px] px-6 pt-4"
            >
                {/* 핸들 */}
                <View className="items-center pb-4">
                <View className="w-12 h-1.5 rounded-full bg-[#E6E6E6]" />
                </View>

                {/* 타이틀/서브 */}
                <Text className="text-[#495B89] text-xl font-extrabold text-center">
                {title}
                </Text>
                <Text className="text-[#B2B2B2] text-[13px] font-bold text-center mt-2">
                {subtitle}
                </Text>

                {/* 검색창 */}
                <View className="mt-5 mb-2 h-[45px] flex-row items-center border border-[#DADADA] bg-[#FAFAFA] rounded-full px-4">
                <Ionicons
                    name="search"
                    size={24}
                    color="rgba(153,153,153,0.5)"
                    style={{ marginRight: 8 }}
                />
                <TextInput
                    value={searchText}
                    onChangeText={setSearchText}
                    placeholder="친구 이름을 검색해보세요."
                    placeholderTextColor="rgba(153,153,153,0.5)"
                    className="flex-1 text-[15px] text-[#333]"
                    returnKeyType="search"
                    autoCorrect={false}
                />
                {searchText.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchText("")}>
                    <Ionicons name="close-circle" size={18} color="#ccc" />
                    </TouchableOpacity>
                )}
                </View>

                {/* 목록 */}
                <View className="mt-4" style={{ height: LIST_HEIGHT }}>
                {loading ? (
                    <View className="flex-1 items-center justify-center">
                    <ActivityIndicator color="#A29AE8" />
                    </View>
                ) : friends.length === 0 ? (
                    <View className="flex-1 items-center justify-center">
                    <Text className="text-[#9A9A9A] font-bold">
                        친구가 없어요.
                    </Text>
                    </View>
                ) : filteredFriends.length === 0 ? (
                    <View className="flex-1 items-center justify-center">
                    <Text className="text-[#9A9A9A] font-bold">
                        검색 결과가 없어요.
                    </Text>
                    </View>
                ) : (
                    <ScrollView 
                        showsVerticalScrollIndicator={false} 
                        keyboardShouldPersistTaps="handled" // 스크롤 중 터치 인식
                    >
                    <View
                        className="flex-row flex-wrap"
                        style={{ columnGap: GAP_X, rowGap: 18 }}
                        // 리스트 내부를 눌렀을 때 키보드가 닫히지 않게 하려면 onStartShouldSetResponder 사용
                        // 하지만 여기서는 닫히는 게 더 자연스러울 수 있음
                        onStartShouldSetResponder={() => true} 
                    >
                        {filteredFriends.map((f) => {
                        const isDisabled = disabledSet.has(String(f.id));
                        const isOn = selectedFriendIds.some(
                            (id) => String(id) === String(f.id)
                        );

                        return (
                            <TouchableOpacity
                            key={String(f.id)}
                            onPress={() => {
                                if (isDisabled) return;
                                onToggleFriend(f.id);
                            }}
                            activeOpacity={0.8}
                            disabled={isDisabled}
                            style={{
                                width: ITEM_W,
                                alignItems: "center",
                                opacity: isDisabled ? 0.25 : 1,
                            }}
                            >
                            <View
                                className={`items-center justify-center rounded-3xl ${
                                isOn ? "bg-[#EFEFEF]" : "bg-transparent"
                                }`}
                                style={{
                                width: CARD_W,
                                paddingVertical: CARD_PAD_Y,
                                }}
                            >
                                <Image
                                source={
                                    f.avatarUri
                                    ? { uri: f.avatarUri }
                                    : DEFAULT_PROFILE_IMG
                                }
                                style={{
                                    width: 42,
                                    height: 42,
                                    borderRadius: 21,
                                }}
                                resizeMode="cover"
                                />
                                <Text
                                className="mt-2 font-bold text-[13px] text-[#111]"
                                numberOfLines={1}
                                >
                                {f.name}
                                </Text>
                            </View>
                            </TouchableOpacity>
                        );
                        })}
                    </View>
                    </ScrollView>
                )}
                </View>

                {/* 보내기 버튼 */}
                <TouchableOpacity
                onPress={handleConfirm}
                disabled={!canSubmit}
                className={`mt-4 w-full py-4 rounded-2xl items-center ${
                    canSubmit ? "bg-[#A29AE8]" : "bg-[#D7D3F3]"
                }`}
                >
                <Text className="text-white text-[16px] font-extrabold">
                    {confirmText}
                </Text>
                </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}