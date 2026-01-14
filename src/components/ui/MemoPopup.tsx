import React, { useEffect } from "react";
import { Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import MemoCard from "@/src/components/ui/MemoCard";
import { useMemoryActions } from "@/src/hooks/useMemoryActions";
import MemoryActionManager from "@/src/components/common/MemoryActionManager";
import { CancelIcon } from "@/src/components/icons";
// ✅ [추가] 전역 알림 Hook
import { useAlert } from "@/src/context/AlertContext";

export interface MemoData {
  id: number | string;
  date: string;
  content: string;
  emotion: number;
  diaryImage?: { uri: string } | null;
  isFavorite?: boolean;
  from?: string;
}

interface MemoPopupProps {
  isVisible: boolean;
  onClose: () => void;
  data: MemoData | null;
  onUpdate?: () => void;

  hideActions?: boolean;
  hideDelete?: boolean;
  showHeart?: boolean;
  showPlanet?: boolean;
  showSend?: boolean;
  showTrash?: boolean;

  customFooter?: React.ReactNode;
}

export default function MemoPopup({
  isVisible,
  onClose,
  data,
  onUpdate,
  hideActions = false,
  hideDelete = false,
  showHeart,
  showPlanet,
  showSend,
  showTrash,
  customFooter,
}: MemoPopupProps) {
  const insets = useSafeAreaInsets();

  // ✅ 1. 전역 알림 리모컨 가져오기
  const { showAlert } = useAlert();

  const { state, actions, setters } = useMemoryActions(onUpdate);

  // ✅ 2. 삭제 버튼 핸들러 (직접 정의)
  // 기존 actions.openDelete()를 대체합니다.
  const handleTapDelete = () => {
    if (!data) return;

    showAlert({
      title: "기억 삭제",
      description:
        "정말로 이 기억을 삭제하시겠습니까?\n삭제된 기억은 복구할 수 없습니다.",
      confirmText: "삭제",
      closeOnConfirm: true, // 확인 누르면 알림창 닫힘
      onConfirm: async () => {
        // 1. API 호출 (ID를 명시적으로 전달!)
        await actions.confirmDelete(data.id);

        // 2. 삭제 후 이 팝업(MemoPopup)도 닫기
        onClose();
      },
    });
  };

  // 팝업이 닫힐 때 내부 상태(공유 시트 등)도 초기화
  useEffect(() => {
    if (!isVisible) {
      setters.setIsShareSheetOpen(false);
      setters.setIsPlanetPickerOpen(false);
      // setters.setIsDeleteAlertOpen(false); // (삭제됨: 이제 필요 없음)
    }
  }, [isVisible]);

  if (!data) return null;

  const photoUrl = data.diaryImage?.uri;

  const displayHeart = hideActions ? false : showHeart;
  const displayPlanet = hideActions ? false : showPlanet;
  const displaySend = hideActions ? false : showSend;
  const displayTrash = hideActions ? false : hideDelete ? false : showTrash;

  return (
    <Modal
      animationType="fade"
      transparent
      visible={isVisible}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View className="flex-1 bg-black/60 justify-center items-center">
        <Pressable className="absolute w-full h-full" onPress={onClose} />

        <View className="w-11/12 max-w-sm relative">
          <View className="absolute -top-10 right-0 z-10">
            <Pressable onPress={onClose} hitSlop={10}>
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
            // ✅ [수정] 모든 액션 연결 확인
            // 1. 하트: API 바로 호출 (기존 유지)
            onHeartPress={() => actions.toggleFavorite(data.id)}
            // 2. 행성: MemoryActionManager의 PlanetPickerModal 열기 (기존 유지)
            onPlanetPress={() => actions.openAddToPlanet(data.id)}
            // 3. 공유: MemoryActionManager의 FriendShareSheet 열기 (기존 유지)
            onSendPress={() => actions.openShare(data.id)}
            // 4. 삭제: 여기를 handleTapDelete로 연결해야 작동함!
            onDeletePress={handleTapDelete}
            showHeart={displayHeart}
            showPlanet={displayPlanet}
            showSend={displaySend}
            showTrash={displayTrash}
            customFooter={customFooter}
          />
        </View>

        {/* MemoryActionManager는 '공유'와 '행성 담기' 모달을 담당합니다.
          삭제 모달(AlarmModal)은 여기서 제거되었으므로, 위 handleTapDelete가 그 역할을 대신합니다.
        */}
        <MemoryActionManager
          state={state}
          actions={actions}
          setters={setters}
        />
      </View>
    </Modal>
  );
}
