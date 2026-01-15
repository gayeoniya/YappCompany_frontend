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
  // ✅ [추가] 낙관적 업데이트를 위한 로컬 상태
  // 초기값은 props로 받은 데이터를 사용합니다.
  const [isLocalFavorite, setIsLocalFavorite] = useState(
    data?.isFavorite ?? false
  );

  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  // 에러 알림 모달 상태
  const [isErrorOpen, setIsErrorOpen] = useState(false);
  const [errorTitle, setErrorTitle] = useState("오류 발생");
  const [errorMessage, setErrorMessage] = useState("");

  const handleClose = () => {
    navigation.goBack();
  };

  // ✅ [추가] 하트 토글 핸들러 (낙관적 업데이트)
  const handleToggleHeart = () => {
    if (!data) return;

    // 1. UI 즉시 변경 (반응 속도 향상)
    setIsLocalFavorite((prev) => !prev);

    // 2. 서버 요청 (결과 무관하게 전송, 새로고침 없음)
    actions.toggleFavorite(data.id);
  };

  const handleTapDelete = () => {
    if (!data) return;

    // ✅ [수정] 핵심 기억 삭제 방지 로직 (로컬 상태 기준 체크)
    // 사용자가 방금 하트를 눌러 상태를 변경했을 수 있으므로 isLocalFavorite를 확인합니다.
    if (isLocalFavorite) {
      setErrorTitle("기억 삭제 실패");
      setErrorMessage("핵심 기억은 삭제할 수 없어요.");
      setIsErrorOpen(true);
      return;
    }

    setIsDeleteConfirmOpen(true);
  };

  const handleRealDelete = async () => {
    if (!data) return;

    setIsDeleteConfirmOpen(false);

    // Silent Mode로 삭제 시도 (전역 알림 없이 진행)
    const success = await actions.confirmDelete(data.id, false);

    if (success) {
      handleClose();
    } else {
      // 삭제 실패 시 에러 모달 표시
      setErrorTitle("오류 발생");
      setErrorMessage("기억을 삭제하지 못했어요.\n잠시 후 다시 시도해주세요.");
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
          // ✅ [수정] 로컬 상태 전달 (즉시 반응하도록)
          isLiked={isLocalFavorite}
          className="shadow-2xl"
          // ✅ [수정] 핸들러 교체
          onHeartPress={handleToggleHeart}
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
        description={"정말로 이 기억을 삭제하시겠습니까?"}
        confirmText="삭제"
      />

      {/* 2. 에러 알림 모달 */}
      <AlarmModal
        isVisible={isErrorOpen}
        onClose={() => setIsErrorOpen(false)}
        onConfirm={() => setIsErrorOpen(false)}
        title={errorTitle}
        description={errorMessage}
        confirmText="확인"
        hideCancel={true}
      />
    </View>
  );
}
