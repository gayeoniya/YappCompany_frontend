import React, { useCallback, useEffect, useMemo, useRef } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Friend = {
  id: number | string;
  name: string;
  avatarUri?: string | null; // 없으면 기본 아이콘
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

  loading?: boolean; // 친구목록 로딩 표시
  disabledFriendIds?: Array<number | string>; // 이미 보낸 친구들
};

const SCREEN_H_FOR_ANIM = 800;

// "4명 x 2줄"만 보이게 높이 제한
const ROW_HEIGHT = 104;
const VISIBLE_ROWS = 2;
const LIST_HEIGHT = ROW_HEIGHT * VISIBLE_ROWS;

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

  // 시트 높이/애니메이션
  const sheetH = Math.min(560, Math.floor(SCREEN_H_FOR_ANIM * 0.68));
  const translateY = useRef(new Animated.Value(sheetH)).current;

  const disabledSet = useMemo(
    () => new Set((disabledFriendIds ?? []).map(String)),
    [disabledFriendIds]
  );

  const openAnim = useCallback(() => {
    Animated.timing(translateY, {
      toValue: 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [translateY]);

  const closeAnim = useCallback(() => {
    Animated.timing(translateY, {
      toValue: sheetH,
      duration: 200,
      useNativeDriver: true,
    }).start(() => onClose());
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

  // 4열 그리드 간격
  const COLS = 4;
  const GAP_X = 14;
  const ITEM_W = Math.floor(
    (SCREEN_WIDTH - 48 /* px-6*2 */ - GAP_X * (COLS - 1)) / COLS
  );

  // 카드(아이콘+이름) 크기: 이름이 박스 안에 들어가도록
  const CARD_W = 80;
  const CARD_PAD_Y = 10;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={closeAnim}
    >
      {/* 바깥 영역 탭 시 닫기 */}
      <Pressable
        className="flex-1"
        style={{ backgroundColor: "rgba(0,0,0,0.25)" }}
        onPress={closeAnim}
      />

      <Animated.View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          transform: [{ translateY }],
        }}
      >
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

          {/* 목록 */}
          <View className="mt-6" style={{ height: LIST_HEIGHT }}>
            {loading ? (
              <View className="flex-1 items-center justify-center">
                <ActivityIndicator />
              </View>
            ) : friends.length === 0 ? (
              <View className="flex-1 items-center justify-center">
                <Text className="text-[#9A9A9A] font-bold">
                  친구가 없어요.
                </Text>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View
                  className="flex-row flex-wrap"
                  style={{ columnGap: GAP_X, rowGap: 18 }}
                >
                  {friends.map((f) => {
                    const isDisabled = disabledSet.has(String(f.id));
                    const isOn = selectedFriendIds.some((id) => String(id) === String(f.id));

                    return (
                      <TouchableOpacity
                        key={String(f.id)}
                        onPress={() => {
                          if (isDisabled) return; // 이미 보낸 친구면 선택 불가
                          onToggleFriend(f.id);
                        }}
                        activeOpacity={0.8}
                        disabled={isDisabled}
                        style={{ width: ITEM_W, alignItems: "center", opacity: isDisabled ? 0.25 : 1 }}
                      >
                        {/* 아이콘 + 이름을 "같은 박스" 안에 넣기 */}
                        <View
                          className={`items-center justify-center rounded-3xl ${
                            isOn ? "bg-[#EFEFEF]" : "bg-transparent"
                          }`}
                          style={{
                            width: CARD_W,
                            paddingVertical: CARD_PAD_Y,
                          }}
                        >
                          {/* 프로필 */}
                          {f.avatarUri ? (
                            <Image
                              source={{ uri: f.avatarUri }}
                              style={{
                                width: 42,
                                height: 42,
                                borderRadius: 21,
                              }}
                            />
                          ) : (
                            // 기본 아이콘(프로젝트 아이콘으로 바꿔도 됨)
                            <View
                              style={{
                                width: 34,
                                height: 34,
                                borderRadius: 17,
                                borderWidth: 2,
                                borderColor: "#111",
                              }}
                            />
                          )}

                          {/* 이름: 박스 내부로 이동 */}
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
            className={`mt-6 w-full py-4 rounded-2xl items-center ${
              canSubmit ? "bg-[#A29AE8]" : "bg-[#D7D3F3]"
            }`}
          >
            <Text className="text-white text-[16px] font-extrabold">
              {confirmText}
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
}