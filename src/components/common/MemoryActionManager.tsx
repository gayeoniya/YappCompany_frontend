// src/components/common/MemoryActionManager.tsx
import React from "react";
import { Text } from "react-native";
import AlarmModal from "@/src/components/ui/AlarmModal";
import FriendShareSheet from "@/src/components/ui/FriendShareSheet";
import PlanetPickerSheet from "@/src/components/ui/PlanetPickerSheet";

// 우리가 만든 훅의 리턴 타입을 가져옵니다 (타입 안정성을 위해)
// 지금은 any로 처리하고 나중에 훅 완성 후 타입을 맞춰도 됩니다.
type Props = {
  state: any;
  actions: any;
  setters: any;
};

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
        friends={state.friends} // 훅에서 가져온 친구 목록
        selectedFriendIds={state.selectedFriendIds}
        onToggleFriend={actions.toggleFriend}
        onSubmit={actions.submitShare}
        loading={state.isFriendsLoading}
        disabledFriendIds={state.disabledFriendIds}
      />

      {/* 2. 행성 담기 시트 */}
      <PlanetPickerSheet
        visible={state.isPlanetPickerOpen}
        onClose={() => setters.setIsPlanetPickerOpen(false)}
        selectedPlanetIds={state.selectedPlanetIds}
        disabledPlanetIds={state.initialPlanetIds} // 이미 담긴 행성(비활성화)
        onTogglePlanet={actions.togglePlanetSelect}
        title="기억 섬에 추가하기"
        confirmText="추가하기"
        onSubmit={actions.submitAddToPlanet}
      />

      {/* 3. 삭제 확인 모달 */}
      <AlarmModal
        isVisible={state.isDeleteAlertOpen}
        onClose={() => setters.setIsDeleteAlertOpen(false)}
        onConfirm={actions.confirmDelete}
        title={
          <Text>
            <Text style={{ color: "#A29AE8" }}>기억</Text>을 삭제할까요?
          </Text>
        }
        description="삭제하면 복구할 수 없어요."
        confirmText="삭제"
      />

      {/* 4. 성공 알림 모달 (공유/추가 성공 시 공통 사용) */}
      <AlarmModal
        isVisible={!!state.successMessage} // 메시지가 있으면 모달 뜸
        onClose={() => setters.setSuccessMessage(null)}
        onConfirm={() => setters.setSuccessMessage(null)}
        title={<Text>{state.successMessage}</Text>}
        description="확인 버튼을 눌러주세요."
        confirmText="확인"
        hideCancel
      />
    </>
  );
}
