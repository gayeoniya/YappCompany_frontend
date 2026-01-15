import { useState, useCallback } from "react";
import api from "@/src/api/api";
import Toast from "react-native-toast-message";
import { useAlert } from "@/src/context/AlertContext";

// 메모리 아이템 타입
export type MemoryItem = {
  id: number | string;
  isFavorite: boolean;
  content?: string;
};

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

  // --- [Internal Logic] ---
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
      const planetRes = await api.get("/planet/getMyPlanets");
      const pList =
        planetRes.data?.planets ??
        (Array.isArray(planetRes.data) ? planetRes.data : []);
      setCandidatePlanets(pList);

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

  // --- [Actions: 삭제] ---
  const confirmDelete = async (
    idOverride?: number | string,
    showErrorAlert: boolean = true
  ): Promise<boolean> => {
    const idToDelete = idOverride || targetMemoryId;
    if (!idToDelete) return false;

    try {
      const response = await api.delete(`/memory/delete/${idToDelete}`);

      if (response.status >= 200 && response.status < 300) {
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

        return true;
      }

      throw new Error(`Server status: ${response.status}`);
    } catch (e: any) {
      console.error("삭제 중 오류 발생:", e);

      if (showErrorAlert) {
        const serverMsg = e.response?.data?.detail || e.response?.data?.message;
        const desc = serverMsg
          ? `서버 메시지: ${serverMsg}`
          : "삭제에 실패했습니다.";

        setTimeout(() => {
          showAlert({
            title: "삭제 실패",
            description: desc,
            hideCancel: true,
          });
        }, 300);
      }

      return false;
    }
  };

  // ✅ [수정] isFavorite 인자 추가 및 방어 로직 구현
  const openDelete = (
    memoryId: number | string,
    isFavorite: boolean = false
  ) => {
    setTargetMemoryId(memoryId);

    // 핵심 기억이면 삭제 불가 알림 띄우고 즉시 종료
    if (isFavorite) {
      showAlert({
        title: "기억 삭제 실패",
        description: "핵심 기억은 삭제할 수 없어요.",
        hideCancel: true,
      });
      return;
    }

    showAlert({
      title: "기억 삭제",
      description: "정말로 이 기억을 삭제하시겠어요?",
      confirmText: "삭제",
      onConfirm: async () => {
        return await confirmDelete(memoryId, true);
      },
    });
  };

  // --- [Actions: 즐겨찾기] ---
  const toggleFavorite = async (memoryId: number | string) => {
    try {
      await api.patch(`/memory/setCoreMemory/${memoryId}`);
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
