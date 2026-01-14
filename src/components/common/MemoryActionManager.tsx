import React from "react";
import FriendShareSheet from "@/src/components/ui/FriendShareSheet";
import PlanetPickerModal from "@/src/components/ui/PlanetPickerModal";
import AlarmModal from "@/src/components/ui/AlarmModal";
// ❌ import SuccessToast 제거

import { useMemoryActions } from "@/src/hooks/useMemoryActions";

type UseMemoryActionsReturn = ReturnType<typeof useMemoryActions>;

interface Props {
  state: UseMemoryActionsReturn["state"];
  actions: UseMemoryActionsReturn["actions"];
  setters: UseMemoryActionsReturn["setters"];
}

export default function MemoryActionManager({
  state,
  actions,
  setters,
}: Props) {
  return (
    <>
      {/* 1. 친구 공유 시트 */}
      <FriendShareSheet
        visible={state.isShareSheetOpen}
        onClose={() => setters.setIsShareSheetOpen(false)}
        friends={state.friends}
        loading={state.isFriendsLoading}
        selectedFriendIds={state.selectedFriendIds}
        disabledFriendIds={state.disabledFriendIds}
        onToggleFriend={actions.toggleFriend}
        onSubmit={actions.submitShare}
      />

      {/* 2. 행성 담기 모달 */}
      <PlanetPickerModal
        visible={state.isPlanetPickerOpen}
        onClose={() => setters.setIsPlanetPickerOpen(false)}
        planets={state.candidatePlanets}
        selectedPlanetIds={state.selectedPlanetIds}
        disabledPlanetIds={state.initialPlanetIds}
        onTogglePlanet={actions.togglePlanetSelect}
        onSubmit={actions.submitAddToPlanet}
      />

      {/* 3. 삭제 확인 모달 */}
      <AlarmModal
        isVisible={state.isDeleteAlertOpen}
        onClose={() => setters.setIsDeleteAlertOpen(false)}
        onConfirm={actions.confirmDelete}
        title="정말 삭제하시겠습니까?"
        description="삭제된 기억은 복구할 수 없습니다."
        confirmText="삭제"
      />

      {/* ❌ 4. 성공 토스트 메시지 부분 삭제 (Toast 라이브러리가 전역에서 처리) */}
    </>
  );
}
