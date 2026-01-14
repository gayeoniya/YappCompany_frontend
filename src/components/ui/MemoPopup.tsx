import React, { useEffect } from "react";
import { Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import MemoCard from "@/src/components/ui/MemoCard";
import { useMemoryActions } from "@/src/hooks/useMemoryActions";
import MemoryActionManager from "@/src/components/common/MemoryActionManager";
import { CancelIcon } from "@/src/components/icons";

// DiaryPopup에서 쓰던 데이터 타입 재정의 (필요시 types.ts로 이동 추천)
export interface MemoData {
  id: number | string;
  date: string; // ISO String
  content: string;
  emotion: number;
  diaryImage?: { uri: string } | null; // MemoCard는 photo_url(string)을 받으므로 변환 필요
  isFavorite?: boolean;
  from?: string; // 친구에게 받은 경우 닉네임
}

interface MemoPopupProps {
  isVisible: boolean;
  onClose: () => void;
  data: MemoData | null;

  // 데이터 갱신 콜백 (예: 삭제나 수정 후 목록 새로고침)
  onUpdate?: () => void;

  // 특정 기능 숨김 옵션 (예: 남의 일기라 삭제 불가 등)
  hideActions?: boolean;
  hideDelete?: boolean;
}

export default function MemoPopup({
  isVisible,
  onClose,
  data,
  onUpdate,
  hideActions = false,
  hideDelete = false,
}: MemoPopupProps) {
  const insets = useSafeAreaInsets();

  // ✅ 1. 액션 관리자 (Hook) 연결
  // refreshCallback으로 onUpdate를 연결하여, 액션 성공 시 목록 갱신을 유도
  const { state, actions, setters } = useMemoryActions(onUpdate);

  // 모달이 닫힐 때 내부 상태(시트 열림 등)도 정리
  useEffect(() => {
    if (!isVisible) {
      setters.setIsShareSheetOpen(false);
      setters.setIsPlanetPickerOpen(false);
      setters.setIsDeleteAlertOpen(false);
    }
  }, [isVisible]);

  if (!data) return null;

  // MemoCard에 넘겨줄 데이터 가공
  // data.diaryImage가 { uri: "..." } 형태라면 url string만 추출
  const photoUrl = data.diaryImage?.uri;

  return (
    <Modal
      animationType="fade"
      transparent
      visible={isVisible}
      onRequestClose={onClose}
      statusBarTranslucent // 안드로이드 상태바 투명 처리
    >
      <View className="flex-1 bg-black/60 justify-center items-center">
        {/* 배경 터치 시 닫기 */}
        <Pressable className="absolute w-full h-full" onPress={onClose} />

        {/* --- [메인 컨텐츠: MemoCard] --- */}
        {/* w-11/12: 화면의 약 91.6% (모바일 대응) / max-w-sm: 최대 384px (태블릿/PC 대응) */}
        <View className="w-11/12 max-w-sm relative">
          {/* 닫기 버튼 (카드 밖 우측 상단) */}
          {/* -top-10: 40px 만큼 위로 올림 */}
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
            // 스타일
            className="shadow-2xl"
            // 기능 연결 (Smart Container 역할)
            onHeartPress={() => actions.toggleFavorite(data.id)}
            onPlanetPress={() => actions.openAddToPlanet(data.id)}
            onSendPress={() => actions.openShare(data.id)}
            onDeletePress={() => actions.openDelete(data.id)}
            // 전체 액션 숨김 (친구 일기 등)
            showHeart={!hideActions}
            showPlanet={!hideActions}
            showSend={!hideActions}
            // ✅ 수정됨: 중복 제거 및 로직 병합
            showTrash={!hideActions && !hideDelete}
          />
        </View>

        {/* --- [액션 매니저 (Modals)] --- */}
        <MemoryActionManager
          state={state}
          actions={actions}
          setters={setters}
        />
      </View>
    </Modal>
  );
}
