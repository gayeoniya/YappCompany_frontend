import React from "react";
import FriendShareSheet from "@/src/components/ui/FriendShareModal";
import PlanetPickerModal from "@/src/components/ui/PlanetPickerModal";
// ❌ AlarmModal import 제거 (전역 Alert로 대체됨)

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

      {/* ❌ 3. 삭제 확인 모달 제거됨 
         (MemoPopup.tsx 내부의 handleTapDelete -> useAlert() 흐름으로 대체되었습니다.)
      */}
    </>
  );
}
