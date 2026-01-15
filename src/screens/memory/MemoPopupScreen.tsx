import React, { useEffect, useState } from "react";
import { Pressable, View, Text } from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import MemoCard from "@/src/components/ui/MemoCard";
import { useMemoryActions } from "@/src/hooks/useMemoryActions";
import MemoryActionManager from "@/src/components/common/MemoryActionManager";
import { CancelIcon } from "@/src/components/icons";
import { RootStackParamList } from "@/src/navigation/types";
import AlarmModal from "@/src/components/ui/AlarmModal";

export interface MemoData {
  id: number | string;
  date: string;
  content: string;
  emotion: number;
  diaryImage?: { uri: string } | null;
  isFavorite?: boolean;
}

export default function MemoPopupScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, "MemoPopup">>();

  const {
    data,
    hideActions = false,
    hideDelete = false,
    showHeart = true,
    showPlanet = true,
    showSend = true,
    showTrash = true,
    footerText,
  } = route.params;

  const { state, actions, setters } = useMemoryActions();

  // --- [Local State] ---
  // 1. 삭제 확인 모달
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  // 2. 에러 알림 모달 (로컬)
  const [isErrorOpen, setIsErrorOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleClose = () => {
    navigation.goBack();
  };

  const handleTapDelete = () => {
    if (!data) return;
    setIsDeleteConfirmOpen(true);
  };

  // ✅ [수정] 삭제 로직: 실패 시 로컬 에러 모달 띄우기
  const handleRealDelete = async () => {
    if (!data) return;

    // 1. 확인 모달 닫기
    setIsDeleteConfirmOpen(false);

    // 2. 삭제 요청 (Silent Mode: true -> 전역 알림 끔)
    // 모달 위에 모달이 뜨는 충돌(터치 불능)을 막기 위해 false 전달
    const success = await actions.confirmDelete(data.id, false);

    if (success) {
      // 3. 성공 시 팝업 닫기
      handleClose();
    } else {
      // 4. 실패 시 로컬 에러 모달 띄우기
      setErrorMessage("기억을 삭제하지 못했어요.\n잠시 후 다시 시도해주세요.");
      // 약간의 딜레이를 주어 자연스럽게 연결
      setTimeout(() => setIsErrorOpen(true), 300);
    }
  };

  useEffect(() => {
    return () => {
      setters.setIsShareSheetOpen(false);
      setters.setIsPlanetPickerOpen(false);
    };
  }, []);

  if (!data) return null;

  const photoUrl = data.diaryImage?.uri;
  const displayHeart = hideActions ? false : showHeart;
  const displayPlanet = hideActions ? false : showPlanet;
  const displaySend = hideActions ? false : showSend;
  const displayTrash = hideActions ? false : hideDelete ? false : showTrash;

  const customFooterNode = footerText ? (
    <View className="w-full flex-row justify-end pr-8">
      <Text className="text-lg font-semibold text-black">{footerText}</Text>
    </View>
  ) : null;

  return (
    <View className="flex-1 bg-black/60 justify-center items-center">
      {/* 배경 클릭 시 닫기 */}
      <Pressable className="absolute w-full h-full" onPress={handleClose} />

      <View className="w-11/12 max-w-sm relative">
        <View className="absolute -top-10 right-0 z-10">
          <Pressable onPress={handleClose} hitSlop={10}>
            <CancelIcon size={30} color="#fff" />
          </Pressable>
        </View>

        <MemoCard
          emotion={data.emotion}
          content={data.content}
          photo_url={photoUrl}
          created_at={data.date}
          isLiked={data.isFavorite}
          className="shadow-2xl"
          onHeartPress={() => actions.toggleFavorite(data.id)}
          onPlanetPress={() => actions.openAddToPlanet(data.id)}
          onSendPress={() => actions.openShare(data.id)}
          onDeletePress={handleTapDelete}
          showHeart={displayHeart}
          showPlanet={displayPlanet}
          showSend={displaySend}
          showTrash={displayTrash}
          customFooter={customFooterNode}
        />
      </View>

      <MemoryActionManager state={state} actions={actions} setters={setters} />

      {/* 1. 삭제 확인 모달 */}
      <AlarmModal
        isVisible={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleRealDelete}
        title="기억 삭제"
        description={"정말로 이 기억을 삭제하시겠어요?"}
        confirmText="삭제"
      />

      {/* 2. 에러 알림 모달 */}
      <AlarmModal
        isVisible={isErrorOpen}
        onClose={() => setIsErrorOpen(false)}
        onConfirm={() => setIsErrorOpen(false)}
        title="기억 삭제 실패"
        description={errorMessage}
        confirmText="확인"
        hideCancel={true}
      />
    </View>
  );
}
