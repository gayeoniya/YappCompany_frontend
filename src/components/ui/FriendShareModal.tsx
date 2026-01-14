import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import BottomSheetModal from "@/src/components/ui/BottomSheetModal";

const DEFAULT_PROFILE_IMG = require("@/src/assets/img/noneprofile.png");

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
  loading?: boolean;
  disabledFriendIds?: Array<number | string>;
};

export default function FriendShareSheet({
  visible,
  onClose,
  friends,
  selectedFriendIds,
  onToggleFriend,
  onSubmit,
  loading = false,
  disabledFriendIds = [],
}: Props) {
  const [searchText, setSearchText] = useState("");

  // 필터링 로직
  const filteredFriends = useMemo(() => {
    if (!searchText) return friends;
    return friends.filter((f) =>
      f.name.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [friends, searchText]);

  const disabledSet = useMemo(
    () => new Set((disabledFriendIds ?? []).map(String)),
    [disabledFriendIds]
  );

  const canSubmit = selectedFriendIds.length > 0;

  const handleConfirm = async () => {
    if (!canSubmit) return;
    await onSubmit(selectedFriendIds);
    // 닫기는 부모 컴포넌트나 onSubmit 내부 로직에 맡김 (혹은 여기서 onClose 호출)
    // 보통 성공 후 닫으므로 여기서는 onSubmit만 호출
  };

  // 모달이 닫힐 때 검색어 초기화
  const handleClose = () => {
    setSearchText("");
    onClose();
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={handleClose}
      // title을 children 내부에 직접 커스텀하게 넣기 위해 prop은 생략 가능
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View className="h-[500px]">
          {/* 전체 높이를 적당히 고정 (필요시 조절) */}

          {/* 1. 타이틀 & 서브타이틀 */}
          <View className="items-center mb-5">
            <Text className="text-[#495B89] text-xl font-extrabold text-center">
              친구에게 보내기
            </Text>
            <Text className="text-[#B2B2B2] text-[13px] font-bold text-center mt-2">
              함께 기억할 친구를 선택해주세요.
            </Text>
          </View>

          {/* 2. 검색창 */}
          <View className="mb-4 h-[45px] flex-row items-center border border-[#DADADA] bg-[#FAFAFA] rounded-full px-4">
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
              className="flex-1 text-[15px] text-[#333] h-full"
              returnKeyType="search"
              autoCorrect={false}
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={() => setSearchText("")}>
                <Ionicons name="close-circle" size={18} color="#ccc" />
              </TouchableOpacity>
            )}
          </View>

          {/* 3. 친구 목록 (메인 컨텐츠) */}
          <View className="flex-1">
            {loading ? (
              <View className="flex-1 items-center justify-center">
                <ActivityIndicator color="#A29AE8" />
              </View>
            ) : friends.length === 0 ? (
              <View className="flex-1 items-center justify-center">
                <Text className="text-[#9A9A9A] font-bold">친구가 없어요.</Text>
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
                keyboardShouldPersistTaps="handled"
              >
                <View className="flex-row flex-wrap justify-start">
                  {filteredFriends.map((f) => {
                    const isDisabled = disabledSet.has(String(f.id));
                    const isOn = selectedFriendIds.some(
                      (id) => String(id) === String(f.id)
                    );

                    return (
                      <TouchableOpacity
                        key={String(f.id)}
                        onPress={() => !isDisabled && onToggleFriend(f.id)}
                        activeOpacity={0.8}
                        disabled={isDisabled}
                        // w-[25%] : 한 줄에 4개씩 배치 (Flexbox 활용)
                        className={`w-[25%] items-center mb-4 ${
                          isDisabled ? "opacity-25" : "opacity-100"
                        }`}
                      >
                        <View
                          className={`items-center justify-center rounded-3xl p-2 w-20 ${
                            isOn ? "bg-[#EFEFEF]" : "bg-transparent"
                          }`}
                        >
                          <Image
                            source={
                              f.avatarUri
                                ? { uri: f.avatarUri }
                                : DEFAULT_PROFILE_IMG
                            }
                            className="w-[42px] h-[42px] rounded-full bg-gray-200"
                            resizeMode="cover"
                          />
                          <Text
                            className="mt-2 font-bold text-[13px] text-[#111] text-center w-full"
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

          {/* 4. 하단 버튼 */}
          <TouchableOpacity
            onPress={handleConfirm}
            disabled={!canSubmit}
            className={`mt-4 w-full py-4 rounded-2xl items-center mb-2 ${
              canSubmit ? "bg-[#A29AE8]" : "bg-[#D7D3F3]"
            }`}
          >
            <Text className="text-white text-[16px] font-extrabold">
              보내기
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableWithoutFeedback>
    </BottomSheetModal>
  );
}
