import { useState, useCallback } from "react";
import api from "@/src/api/api";
import Toast from "react-native-toast-message";
import { useAlert } from "@/src/context/AlertContext";

// 메모리 아이템 타입 (필요에 따라 수정)
export type MemoryItem = {
  id: number | string;
  isFavorite: boolean;
  content?: string;
};

// 훅 정의
export const useMemoryActions = (
  refreshCallback?: () => void | Promise<void>
) => {
  const { showAlert } = useAlert();

  // --- [State] ---
  const [targetMemoryId, setTargetMemoryId] = useState<number | string | null>(
    null
  );

  // 친구 공유 관련 상태
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);
  const [isFriendsLoading, setIsFriendsLoading] = useState(false);
  const [friends, setFriends] = useState<any[]>([]);
  const [selectedFriendIds, setSelectedFriendIds] = useState<
    Array<number | string>
  >([]);
  const [disabledFriendIds, setDisabledFriendIds] = useState<
    Array<number | string>
  >([]);

  // 행성 담기 관련 상태
  const [isPlanetPickerOpen, setIsPlanetPickerOpen] = useState(false);
  const [candidatePlanets, setCandidatePlanets] = useState<any[]>([]);
  const [selectedPlanetIds, setSelectedPlanetIds] = useState<number[]>([]);
  const [initialPlanetIds, setInitialPlanetIds] = useState<number[]>([]);

  // --- [Internal Logic: 친구 목록 조회] ---
  const fetchFriends = useCallback(async () => {
    try {
      const res = await api.get("/friend/list");
      const mapped = (Array.isArray(res.data) ? res.data : []).map(
        (f: any) => ({
          id: f.user_ID ?? f.id,
          name: f.user_name ?? "친구",
          avatarUri: f.profile_img,
        })
      );
      setFriends(mapped);
    } catch (e) {
      setFriends([]);
    }
  }, []);

  const fetchFriendsSended = useCallback(async (memoryId: number | string) => {
    try {
      const res = await api.get("/friend/friends_sended", {
        params: { memory_id: String(memoryId) },
      });
      const ids = res.data?.friends ?? res.data ?? [];
      setDisabledFriendIds(Array.isArray(ids) ? ids : []);
    } catch (e) {
      setDisabledFriendIds([]);
    }
  }, []);

  // --- [Actions: 친구 공유] ---
  const openShare = async (memoryId: number | string) => {
    setTargetMemoryId(memoryId);
    setSelectedFriendIds([]);

    try {
      setIsFriendsLoading(true);
      await Promise.all([fetchFriends(), fetchFriendsSended(memoryId)]);
      setIsShareSheetOpen(true);
    } catch (e) {
      showAlert({
        title: "오류",
        description: "친구 목록을 불러오지 못했습니다.",
        hideCancel: true,
      });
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
        text1: "친구에게 기억을 보냈어요.",
        position: "bottom",
        visibilityTime: 2000,
      });
    } catch (e) {
      showAlert({
        title: "오류",
        description: "전송에 실패했어요.",
        hideCancel: true,
      });
    }
  };

  // --- [Actions: 행성 담기] ---
  const openAddToPlanet = async (memoryId: number | string) => {
    setTargetMemoryId(memoryId);
    setSelectedPlanetIds([]);
    setCandidatePlanets([]);
    setInitialPlanetIds([]);

    try {
      // 1. 내 행성 목록
      const planetRes = await api.get("/planet/getMyPlanets");
      const pList =
        planetRes.data?.planets ??
        (Array.isArray(planetRes.data) ? planetRes.data : []);
      setCandidatePlanets(pList);

      // 2. 이미 담긴 행성 확인
      const planetIds: number[] = pList
        .map((p: any) => Number(p.id))
        .filter((id: number) => !isNaN(id));

      const results = await Promise.all(
        planetIds.map(async (pid) => {
          try {
            const res = await api.get(`/planet/getEachPlanet/${pid}`);
            const memories = res.data?.memories ?? [];
            return memories.some((m: any) => String(m.id) === String(memoryId))
              ? pid
              : null;
          } catch {
            return null;
          }
        })
      );

      const alreadyAddedIds = results.filter((x): x is number => x != null);
      setInitialPlanetIds(alreadyAddedIds);

      setIsPlanetPickerOpen(true);
    } catch (e) {
      console.error("행성 목록 조회 실패:", e);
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

      if (refreshCallback) await refreshCallback();

      Toast.show({
        type: "customAlert",
        text1: "기억을 행성에 담았어요!",
        position: "bottom",
      });
    } catch (e) {
      showAlert({
        title: "오류",
        description: "행성에 담기를 실패했어요.",
        hideCancel: true,
      });
    }
  };

  // --- [Actions: 삭제 (핵심 수정)] ---
  const openDelete = (memoryId: number | string) => {
    setTargetMemoryId(memoryId);

    showAlert({
      title: "기억 삭제",
      description: "정말로 이 기억을 삭제하시겠어요?",
      confirmText: "삭제",
      // ✅ [AlertContext 수정 대응] boolean 반환을 통해 닫힘 여부 제어
      onConfirm: async () => {
        const success = await confirmDelete(memoryId);
        return success; // true면 모달 닫힘, false면 유지
      },
    });
  };

  const confirmDelete = async (
    idOverride?: number | string
  ): Promise<boolean> => {
    const idToDelete = idOverride || targetMemoryId;

    // 1. ID 검증 (좀비 방지)
    if (!idToDelete) {
      console.error("삭제할 ID가 없습니다.");
      return false;
    }

    try {
      // 2. 서버 요청
      const response = await api.delete(`/memory/delete/${idToDelete}`);

      // 3. 성공 여부 엄격 체크 (200~299)
      if (response.status >= 200 && response.status < 300) {
        // ✅ [UX 핵심] 모달을 즉시 닫기 위해, 후속 작업(토스트, 리프레시)을 다음 틱으로 미룹니다.
        // 이렇게 하면 AlertContext는 true를 받아 모달을 바로 닫고,
        // 화면 뒤에서 0.8초 딜레이 및 리프레시가 진행됩니다.
        setTimeout(async () => {
          Toast.show({
            type: "customAlert",
            text1: "기억이 삭제되었어요.",
            position: "bottom",
          });

          if (refreshCallback) {
            await refreshCallback();
          }
        }, 0);

        return true; // 성공 신호 (모달 닫기)
      }

      throw new Error(`Server status: ${response.status}`);
    } catch (e) {
      console.error("삭제 중 오류 발생:", e);

      // 실패 시 모달 유지하고 에러 알림
      showAlert({
        title: "오류",
        description: "삭제에 실패했습니다. 다시 시도해주세요.",
        hideCancel: true,
      });
      return false; // 실패 신호 (모달 유지)
    }
  };

  // --- [Actions: 즐겨찾기] ---
  const toggleFavorite = async (memoryId: number | string) => {
    try {
      await api.patch(`/memory/setCoreMemory/${memoryId}`);
      // 즐겨찾기는 UI 즉시 반영이 중요하므로 바로 호출
      if (refreshCallback) await refreshCallback();
    } catch (e) {
      console.error(e);
    }
  };

  return {
    state: {
      isShareSheetOpen,
      isPlanetPickerOpen,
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
