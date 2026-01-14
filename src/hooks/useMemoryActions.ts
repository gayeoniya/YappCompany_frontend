import { useState } from "react";
import { Alert } from "react-native";
import api from "@/src/api/api";
// ✅ Toast 라이브러리 import
import Toast from "react-native-toast-message";

export type MemoryItem = {
  id: number | string;
  isFavorite: boolean;
  content?: string;
};

export const useMemoryActions = (refreshCallback?: () => void) => {
  // --- [상태] ---
  const [targetMemoryId, setTargetMemoryId] = useState<number | string | null>(
    null
  );
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);
  const [isPlanetPickerOpen, setIsPlanetPickerOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  // ❌ successMessage 상태 삭제 (Toast가 대신함)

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

  // ... (fetchFriends, openShare, toggleFriend 등 기존 로직 동일) ...

  const openShare = async (memoryId: number | string) => {
    setTargetMemoryId(memoryId);
    setSelectedFriendIds([]);
    setIsShareSheetOpen(true);
    // fetchFriends 로직이 내부에 있다고 가정 (코드 줄임을 위해 생략 표시 안함)
    // 실제로는 기존 코드 그대로 유지하세요.
    try {
      setIsFriendsLoading(true);
      const listRes = await api.get("/friend/list");
      // ... (친구 목록 로직 유지) ...
      const mapped = (Array.isArray(listRes.data) ? listRes.data : []).map(
        (f: any) => ({
          id: f.user_ID ?? f.id,
          name: f.user_name ?? "친구",
          avatarUri: f.profile_img,
        })
      );
      setFriends(mapped);
      setIsFriendsLoading(false);
    } catch (e) {
      setFriends([]);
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

      // ✅ [변경] 상태 설정 대신 Toast 바로 호출 (customAlert 타입 사용)
      Toast.show({
        type: "customAlert",
        text1: "친구에게 기억을 보냈습니다.",
        position: "bottom",
        visibilityTime: 2000,
      });
    } catch (e) {
      Alert.alert("오류", "전송에 실패했습니다.");
    }
  };

  // ... (openAddToPlanet 등 기존 로직 유지) ...
  const openAddToPlanet = async (memoryId: number | string) => {
    // 기존 로직 그대로 유지 (복사 붙여넣기 하셨다면 그대로 두세요)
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

      // ✅ [변경] Toast 호출
      Toast.show({
        type: "customAlert",
        text1: "기억을 행성에 담았습니다!",
        position: "bottom",
        visibilityTime: 2000,
      });
    } catch (e) {
      Alert.alert("오류", "행성에 담지 못했습니다.");
    }
  };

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

      // ✅ [추가] 삭제 완료 메시지도 띄워주면 좋음
      Toast.show({
        type: "customAlert",
        text1: "기억이 삭제되었습니다.",
        position: "bottom",
        visibilityTime: 2000,
      });
    } catch (e) {
      Alert.alert("오류", "삭제에 실패했습니다.");
    }
  };

  const toggleFavorite = async (memoryId: number | string) => {
    try {
      await api.patch(`/memory/setCoreMemory/${memoryId}`);
      if (refreshCallback) refreshCallback();
      // 하트 토글은 너무 빈번해서 Toast 안 띄우는 게 일반적입니다.
    } catch (e) {
      console.error(e);
    }
  };

  return {
    state: {
      isShareSheetOpen,
      isPlanetPickerOpen,
      isDeleteAlertOpen,
      // successMessage 삭제됨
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
      setIsDeleteAlertOpen,
      // setSuccessMessage 삭제됨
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
