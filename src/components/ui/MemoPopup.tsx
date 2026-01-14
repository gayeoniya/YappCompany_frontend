import React, { useEffect } from "react";
import { Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import MemoCard from "@/src/components/ui/MemoCard";
import { useMemoryActions } from "@/src/hooks/useMemoryActions";
import MemoryActionManager from "@/src/components/common/MemoryActionManager";
import { CancelIcon } from "@/src/components/icons";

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

  // --- [옵션 제어] ---
  // 1. 전체 숨김 (레거시 지원)
  hideActions?: boolean;

  // 2. 삭제만 숨김 (레거시 지원 - showTrash로 대체 가능)
  hideDelete?: boolean;

  // 3. 개별 제어 (원하시는 기능! 기본값은 True)
  showHeart?: boolean;
  showPlanet?: boolean;
  showSend?: boolean;
  showTrash?: boolean;

  // 4. 커스텀 푸터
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
  const { state, actions, setters } = useMemoryActions(onUpdate);

  useEffect(() => {
    if (!isVisible) {
      setters.setIsShareSheetOpen(false);
      setters.setIsPlanetPickerOpen(false);
      setters.setIsDeleteAlertOpen(false);
    }
  }, [isVisible]);

  if (!data) return null;

  const photoUrl = data.diaryImage?.uri;

  // ✅ 노출 여부 계산 로직
  // hideActions가 true면 무조건 다 숨김
  // 아니면, showProp이 있으면 그걸 쓰고, 없으면 기본값(MemoCard 기본값인 True) 사용
  const displayHeart = hideActions ? false : showHeart;
  const displayPlanet = hideActions ? false : showPlanet;
  const displaySend = hideActions ? false : showSend;

  // 삭제 버튼은 hideDelete(레거시)와 showTrash 둘 다 고려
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
            // 데이터
            emotion={data.emotion}
            content={data.content}
            photo_url={photoUrl}
            created_at={data.date}
            isLiked={data.isFavorite}
            className="shadow-2xl"
            // 기능
            onHeartPress={() => actions.toggleFavorite(data.id)}
            onPlanetPress={() => actions.openAddToPlanet(data.id)}
            onSendPress={() => actions.openShare(data.id)}
            onDeletePress={() => actions.openDelete(data.id)}
            // ✅ 제어 옵션 전달
            showHeart={displayHeart}
            showPlanet={displayPlanet}
            showSend={displaySend}
            showTrash={displayTrash}
            customFooter={customFooter}
          />
        </View>

        <MemoryActionManager
          state={state}
          actions={actions}
          setters={setters}
        />
      </View>
    </Modal>
  );
}
