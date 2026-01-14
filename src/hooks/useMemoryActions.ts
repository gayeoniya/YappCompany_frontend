import { useState, useCallback } from "react";
import api from "@/src/api/api";
import Toast from "react-native-toast-message";
import { useAlert } from "@/src/context/AlertContext";

export type MemoryItem = {
  id: number | string;
  isFavorite: boolean;
  content?: string;
};

export const useMemoryActions = (refreshCallback?: () => void) => {
  const { showAlert } = useAlert();

  const [targetMemoryId, setTargetMemoryId] = useState<number | string | null>(null);
  
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);
  const [isFriendsLoading, setIsFriendsLoading] = useState(false);
  const [friends, setFriends] = useState<any[]>([]);
  const [selectedFriendIds, setSelectedFriendIds] = useState<Array<number | string>>([]);
  const [disabledFriendIds, setDisabledFriendIds] = useState<Array<number | string>>([]);

  const [isPlanetPickerOpen, setIsPlanetPickerOpen] = useState(false);
  const [candidatePlanets, setCandidatePlanets] = useState<any[]>([]);
  const [selectedPlanetIds, setSelectedPlanetIds] = useState<number[]>([]);
  const [initialPlanetIds, setInitialPlanetIds] = useState<number[]>([]);

  // --- [내부 로직: 친구 관련 API 호출] ---

  // 1. 전체 친구 목록 가져오기
  const fetchFriends = useCallback(async () => {
    try {
      const res = await api.get("/friend/list");
      const mapped = (Array.isArray(res.data) ? res.data : []).map((f: any) => ({
        id: f.user_ID ?? f.id,
        name: f.user_name ?? "친구",
        avatarUri: f.profile_img,
      }));
      setFriends(mapped);
    } catch (e) {
      setFriends([]);
    }
  }, []);

  // 2. 이미 이 기억을 받은 친구 목록 가져오기 (핵심 기능)
  const fetchFriendsSended = useCallback(async (memoryId: number | string) => {
    try {
      const res = await api.get("/friend/friends_sended", {
        params: { memory_id: String(memoryId) },
      });
      // 백엔드 응답 구조에 따라 res.data 또는 res.data.friends 등으로 수정 필요할 수 있음
      const ids = res.data?.friends ?? res.data ?? [];
      setDisabledFriendIds(Array.isArray(ids) ? ids : []);
    } catch (e) {
      setDisabledFriendIds([]);
    }
  }, []);

  // --- [액션: 친구 공유] ---

  const openShare = async (memoryId: number | string) => {
    setTargetMemoryId(memoryId);
    setSelectedFriendIds([]);
    
    try {
      setIsFriendsLoading(true);
      // ✅ 외부 훅 호출 대신 내부 함수를 직접 실행
      await Promise.all([
        fetchFriends(),
        fetchFriendsSended(memoryId)
      ]);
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

  // --- [액션: 행성 담기 / 삭제 / 좋아요] ---
  // (기존과 동일하므로 생략 없이 유지하세요)
  
  const openAddToPlanet = async (memoryId: number | string) => {
    setTargetMemoryId(memoryId);
    setSelectedPlanetIds([]);
    setCandidatePlanets([]);
    try {
      const planetRes = await api.get("/planet/getMyPlanets");
      const pList = planetRes.data?.planets ?? (Array.isArray(planetRes.data) ? planetRes.data : []);
      setCandidatePlanets(pList);
      setIsPlanetPickerOpen(true);
    } catch {
      setIsPlanetPickerOpen(true);
    }
  };

  const togglePlanetSelect = (id: number) => {
    if (initialPlanetIds.includes(id)) return;
    setSelectedPlanetIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const submitAddToPlanet = async () => {
    if (!targetMemoryId) return;
    const newIds = selectedPlanetIds.filter((id) => !initialPlanetIds.includes(id));
    if (newIds.length === 0) { setIsPlanetPickerOpen(false); return; }
    try {
      await Promise.all(newIds.map((pid) => api.post("/planet/addMemoryToPlanet", { planet_id: pid, memory_id: targetMemoryId })));
      setIsPlanetPickerOpen(false);
      if (refreshCallback) refreshCallback();
      Toast.show({ type: "customAlert", text1: "기억을 행성에 담았어요!", position: "bottom" });
    } catch (e) {
      showAlert({ title: "오류", description: "행성에 담기를 실패했어요.", hideCancel: true });
    }
  };

  const openDelete = (memoryId: number | string) => {
    setTargetMemoryId(memoryId);
    showAlert({
      title: "기억 삭제",
      description: "정말로 이 기억을 삭제하시겠어요?",
      confirmText: "삭제",
      onConfirm: async () => { await confirmDelete(memoryId); },
    });
  };

  const confirmDelete = async (idOverride?: number | string) => {
    const idToDelete = idOverride || targetMemoryId;
    if (!idToDelete) return;
    try {
      await api.delete(`/memory/delete/${idToDelete}`);
      if (refreshCallback) refreshCallback();
      Toast.show({ type: "customAlert", text1: "기억이 삭제되었어요.", position: "bottom" });
    } catch (e) {
      showAlert({ title: "오류", description: "삭제에 실패했어요.", hideCancel: true });
    }
  };

  const toggleFavorite = async (memoryId: number | string) => {
    try {
      await api.patch(`/memory/setCoreMemory/${memoryId}`);
      if (refreshCallback) refreshCallback();
    } catch (e) { console.error(e); }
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