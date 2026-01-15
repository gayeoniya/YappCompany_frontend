import React, { useEffect, useState } from "react"; // useState 추가
import { Pressable, View, Text } from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import MemoCard from "@/src/components/ui/MemoCard";
import { useMemoryActions } from "@/src/hooks/useMemoryActions";
import MemoryActionManager from "@/src/components/common/MemoryActionManager";
import { CancelIcon } from "@/src/components/icons";
import { RootStackParamList } from "@/src/navigation/types";

// ✅ [1] AlarmModal 직접 import (전역 Alert 대신 사용)
import AlarmModal from "@/src/components/ui/AlarmModal";
// import { useAlert } from "@/src/context/AlertContext"; // ❌ 이거 안 씀

export interface MemoData {
  id: number | string;
  date: string;
  content: string;
  emotion: number;
  diaryImage?: { uri: string } | null;
  isFavorite?: boolean;
  from?: string;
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
  } = route.params;

  // const { showAlert } = useAlert(); // ❌ 제거
  const { state, actions, setters } = useMemoryActions();

  // ✅ [2] 로컬 상태 추가
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const handleClose = () => {
    navigation.goBack();
  };

  // ✅ [3] 핸들러 수정: 전역 Alert 대신 로컬 상태 true
  const handleTapDelete = () => {
    if (!data) return;
    setIsDeleteConfirmOpen(true); // 내부에 있는 모달을 염
  };

  // ✅ [4] 실제 삭제 실행 함수
  const handleRealDelete = async () => {
    if (!data) return;
    await actions.confirmDelete(data.id);
    setIsDeleteConfirmOpen(false);
    handleClose(); // 삭제 후 팝업 닫기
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

  // ✅ [수정] customFooter 정의
  // 공유받은 기억일 때만 우측 하단에 FROM 텍스트를 배치합니다.
  const isShared = !!data.from;

  const fromFooter = isShared ? (
    <View className="w-full flex-row justify-end pr-10">
      <Text className="text-lg font-semibold text-black">
        FROM. {data.from}
      </Text>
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
          isLiked={data.isFavorite}
          className="shadow-2xl"
          onHeartPress={() => actions.toggleFavorite(data.id)}
          onPlanetPress={() => actions.openAddToPlanet(data.id)}
          onSendPress={() => actions.openShare(data.id)}
          onDeletePress={handleTapDelete} // 로컬 모달 열기
          showHeart={displayHeart}
          showPlanet={displayPlanet}
          showSend={displaySend}
          showTrash={displayTrash}
          customFooter={fromFooter}
        />
      </View>

      <MemoryActionManager state={state} actions={actions} setters={setters} />

      {/* ✅ [5] 로컬 AlarmModal 배치 */}
      {/* 이 모달은 MemoPopupScreen 내부에서 렌더링되므로 
         투명 배경 위(Top)에 확실하게 뜹니다.
      */}
      <AlarmModal
        isVisible={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleRealDelete}
        title="기억 삭제"
        description={"정말로 이 기억을 삭제하시겠습니까?"}
        confirmText="삭제"
      />
    </View>
  );
}
