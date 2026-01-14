import { useState } from "react";
// ❌ Alert 제거
// import { Alert } from "react-native";
import api from "@/src/api/api";
import Toast from "react-native-toast-message";
// ✅ [추가] 전역 알림 Hook
import { useAlert } from "@/src/context/AlertContext";

export type MemoryItem = {
  id: number | string;
  isFavorite: boolean;
  content?: string;
};

export const useMemoryActions = (refreshCallback?: () => void) => {
  // ✅ 전역 알림 리모컨
  const { showAlert } = useAlert();

  // --- [상태] ---
  const [targetMemoryId, setTargetMemoryId] = useState<number | string | null>(
    null
  );
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);
  const [isPlanetPickerOpen, setIsPlanetPickerOpen] = useState(false);

  const [friends, setFriends] = useState<any[]>([]);
  const [isFriendsLoading, setIsFriendsLoading] = useState(false);
  const [selectedFriendIds, setSelectedFriendIds] = useState<
    Array<number | string>
  >([]);
  const [disabledFriendIds, setDisabledFriendIds] = useState<
    Array<number | string>
  >([]);

  const [candidatePlanets, setCandidatePlanets] = useState<any[]>([]);
  const [selectedPlanetIds, setSelectedPlanetIds] = useState<number[]>([]);
  const [initialPlanetIds, setInitialPlanetIds] = useState<number[]>([]);

  // ... (fetchFriends 등 기존 로직 유지) ...

  const openShare = async (memoryId: number | string) => {
    setTargetMemoryId(memoryId);
    setSelectedFriendIds([]);
    setIsShareSheetOpen(true);

    // 친구 목록 불러오기 로직 (기존 유지)
    try {
      setIsFriendsLoading(true);
      const listRes = await api.get("/friend/list");
      const mapped = (Array.isArray(listRes.data) ? listRes.data : []).map(
        (f: any) => ({
          id: f.user_ID ?? f.id,
          name: f.user_name ?? "친구",
          avatarUri: f.profile_img,
        })
      );
      setFriends(mapped);
    } catch (e) {
      setFriends([]);
    } finally {
      setIsFriendsLoading(false);
    }
  };

  const toggleFriend = (id: number | string) => {
    setSelectedFriendIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const submitShare = async () => {
    if (!targetMemoryId || selectedFriendIds.length === 0) return;
    try {
      await Promise.all(
        selectedFriendIds.map((rid) =>
          api.post("/friend/share", {
            memory_id: String(targetMemoryId),
            receiver_id: String(rid),
          })
        )
      );
      setIsShareSheetOpen(false);

      Toast.show({
        type: "customAlert",
        text1: "친구에게 기억을 보냈습니다.",
        position: "bottom",
        visibilityTime: 2000,
      });
    } catch (e) {
      // ✅ [변경] Alert -> showAlert
      showAlert({
        title: "오류",
        description: "전송에 실패했습니다.",
        hideCancel: true,
      });
    }
  };

  const openAddToPlanet = async (memoryId: number | string) => {
    setTargetMemoryId(memoryId);
    setSelectedPlanetIds([]);
    setCandidatePlanets([]);
    try {
      const planetRes = await api.get("/planet/getMyPlanets");
      const pList =
        planetRes.data?.planets ??
        (Array.isArray(planetRes.data) ? planetRes.data : []);
      setCandidatePlanets(pList);
      setIsPlanetPickerOpen(true);
    } catch {
      setIsPlanetPickerOpen(true);
    }
  };

  const togglePlanetSelect = (id: number) => {
    if (initialPlanetIds.includes(id)) return;
    setSelectedPlanetIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const submitAddToPlanet = async () => {
    if (!targetMemoryId) return;
    const newIds = selectedPlanetIds.filter(
      (id) => !initialPlanetIds.includes(id)
    );
    if (newIds.length === 0) {
      setIsPlanetPickerOpen(false);
      return;
    }

    try {
      await Promise.all(
        newIds.map((pid) =>
          api.post("/planet/addMemoryToPlanet", {
            planet_id: pid,
            memory_id: targetMemoryId,
          })
        )
      );
      setIsPlanetPickerOpen(false);
      if (refreshCallback) refreshCallback();

      Toast.show({
        type: "customAlert",
        text1: "기억을 행성에 담았습니다!",
        position: "bottom",
        visibilityTime: 2000,
      });
    } catch (e) {
      // ✅ [변경] Alert -> showAlert
      showAlert({
        title: "오류",
        description: "행성에 담지 못했습니다.",
        hideCancel: true,
      });
    }
  };

  // ✅ [수정] 삭제 확인 모달 열기 (이제 전역 알림 사용)
  const openDelete = (memoryId: number | string) => {
    setTargetMemoryId(memoryId);

    // 내부 상태 isDeleteAlertOpen 대신 바로 showAlert 호출
    showAlert({
      title: "기억 삭제",
      description: "정말로 이 기억을 삭제하시겠습니까?",
      confirmText: "삭제",
      closeOnConfirm: false, // 로딩/완료 처리를 위해 닫기 지연 가능
      onConfirm: async () => {
        await confirmDelete(memoryId); // ID 직접 전달
      },
    });
  };

  // ✅ [수정] 실제 삭제 로직 (ID 옵셔널 처리로 안전성 강화)
  const confirmDelete = async (idOverride?: number | string) => {
    const idToDelete = idOverride || targetMemoryId;
    if (!idToDelete) return;

    try {
      await api.delete(`/memory/delete/${idToDelete}`);

      // 만약 openDelete를 통해 열린 전역 알림이 있다면 여기서 닫거나 성공 메시지로 교체 가능
      // (여기서는 Toast를 띄우므로 알림창은 닫아주는 게 자연스러움)
      // showAlert로 열린 모달은 closeOnConfirm이 true라면 자동 닫힘.

      if (refreshCallback) refreshCallback();

      Toast.show({
        type: "customAlert",
        text1: "기억이 삭제되었습니다.",
        position: "bottom",
        visibilityTime: 2000,
      });
    } catch (e) {
      // ✅ [변경] 실패 시 알림
      showAlert({
        title: "오류",
        description: "삭제에 실패했습니다.",
        hideCancel: true,
      });
    }
  };

  const toggleFavorite = async (memoryId: number | string) => {
    try {
      await api.patch(`/memory/setCoreMemory/${memoryId}`);
      if (refreshCallback) refreshCallback();
    } catch (e) {
      console.error(e);
    }
  };

  return {
    state: {
      isShareSheetOpen,
      isPlanetPickerOpen,
      // isDeleteAlertOpen 삭제됨
      targetMemoryId,
      friends,
      isFriendsLoading,
      selectedFriendIds,
      disabledFriendIds,
      candidatePlanets,
      selectedPlanetIds,
      initialPlanetIds,
    },
    setters: {
      setIsShareSheetOpen,
      setIsPlanetPickerOpen,
      // setIsDeleteAlertOpen 삭제됨
    },
    actions: {
      openShare,
      submitShare,
      toggleFriend,
      openAddToPlanet,
      submitAddToPlanet,
      togglePlanetSelect,
      openDelete,
      confirmDelete,
      toggleFavorite,
    },
  };
};
