// src/hooks/useMemoryActions.ts
import { useState, useCallback } from "react";
import { Alert } from "react-native";
import api from "@/src/api/api";

export type MemoryItem = {
  id: number | string;
  isFavorite: boolean;
  content?: string;
};

export const useMemoryActions = (refreshCallback?: () => void) => {
  // --- [상태: 타겟 기억] ---
  const [targetMemoryId, setTargetMemoryId] = useState<number | string | null>(
    null
  );

  // --- [상태: 모달 Open 여부] ---
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);
  const [isPlanetPickerOpen, setIsPlanetPickerOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // --- [상태: 데이터 (친구/행성)] ---
  const [friends, setFriends] = useState<any[]>([]);
  const [isFriendsLoading, setIsFriendsLoading] = useState(false);
  const [selectedFriendIds, setSelectedFriendIds] = useState<
    Array<number | string>
  >([]);
  const [disabledFriendIds, setDisabledFriendIds] = useState<
    Array<number | string>
  >([]);

  const [selectedPlanetIds, setSelectedPlanetIds] = useState<number[]>([]);
  const [initialPlanetIds, setInitialPlanetIds] = useState<number[]>([]);

  // =========================================================
  // [A] 친구 공유 로직
  // =========================================================
  const fetchFriends = async (memId: string | number) => {
    setIsFriendsLoading(true);
    try {
      // 1. 친구 목록 조회
      const listRes = await api.get("/friend/list");
      const rawList = Array.isArray(listRes.data) ? listRes.data : [];
      const mapped = rawList
        .map((f: any) => ({
          id: f.user_ID ?? f.user_id ?? f.userId ?? f.id,
          name: f.user_name ?? "친구",
          avatarUri: f.profile_img ?? null,
        }))
        .filter((x: any) => x.id != null);

      setFriends(mapped);

      // 2. 이미 보낸 친구 조회 (비활성화용)
      const sentRes = await api.get("/friend/friends_sended", {
        params: { memory_id: String(memId) },
      });
      const sentIds = sentRes.data?.friends ?? [];
      setDisabledFriendIds(Array.isArray(sentIds) ? sentIds : []);
    } catch (e) {
      console.error(e);
      setFriends([]);
    } finally {
      setIsFriendsLoading(false);
    }
  };

  const openShare = async (memoryId: number | string) => {
    setTargetMemoryId(memoryId);
    setSelectedFriendIds([]); // 선택 초기화
    setIsShareSheetOpen(true); // 시트 먼저 열고
    await fetchFriends(memoryId); // 데이터 로딩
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
      setSuccessMessage("친구에게 기억을 보냈습니다.");
    } catch (e) {
      Alert.alert("오류", "전송에 실패했습니다.");
    }
  };

  // =========================================================
  // [B] 행성 담기 로직
  // =========================================================
  const openAddToPlanet = async (memoryId: number | string) => {
    setTargetMemoryId(memoryId);
    setSelectedPlanetIds([]);

    // 이미 담긴 행성 확인 로직 (기존 HomeScreen 코드 이식)
    try {
      const planetRes = await api.get("/planet/getMyPlanets");
      const pList =
        planetRes.data?.planets ??
        (Array.isArray(planetRes.data) ? planetRes.data : []);
      const pIds = pList
        .map((p: any) => Number(p.id))
        .filter((n: number) => !isNaN(n));

      // 각 행성에 이 기억이 있는지 확인
      const results = await Promise.all(
        pIds.map(async (pid: number) => {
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
      const checked = results.filter((x): x is number => x != null);
      setInitialPlanetIds(checked); // 이미 담긴 곳 체크
      setSelectedPlanetIds(checked); // 선택 상태에도 반영
      setIsPlanetPickerOpen(true);
    } catch (e) {
      console.error(e);
      setIsPlanetPickerOpen(true); // 에러나도 일단 열어줌
    }
  };

  const togglePlanetSelect = (id: number) => {
    if (initialPlanetIds.includes(id)) return; // 이미 담긴건 해제 불가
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
      setSuccessMessage("기억을 행성에 담았습니다!");
      if (refreshCallback) refreshCallback();
    } catch (e) {
      Alert.alert("오류", "행성에 담지 못했습니다.");
    }
  };

  // =========================================================
  // [C] 삭제 로직
  // =========================================================
  const openDelete = (memoryId: number | string) => {
    setTargetMemoryId(memoryId);
    setIsDeleteAlertOpen(true);
  };

  const confirmDelete = async () => {
    if (!targetMemoryId) return;
    try {
      await api.delete(`/memory/delete/${targetMemoryId}`);
      setIsDeleteAlertOpen(false);
      if (refreshCallback) refreshCallback();
    } catch (e) {
      Alert.alert("오류", "삭제에 실패했습니다.");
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
      isDeleteAlertOpen,
      successMessage,
      targetMemoryId,
      // 친구 관련 데이터
      friends,
      isFriendsLoading,
      selectedFriendIds,
      disabledFriendIds,
      // 행성 관련 데이터
      selectedPlanetIds,
      initialPlanetIds,
    },
    setters: {
      setIsShareSheetOpen,
      setIsPlanetPickerOpen,
      setIsDeleteAlertOpen,
      setSuccessMessage,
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
