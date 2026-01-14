import { useState, useCallback, useMemo } from "react";
import api from "@/src/api/api";
import { PlanetItem } from "@/src/components/ui/PlanetPickerModal";

// 친구 타입 정의
export type FriendItem = {
  id: number;
  user_ID: string;
  user_name: string;
  profile_img?: string | null;
  intro?: string | null;
};

// 초기 데이터 타입
interface InitialData {
  text: string;
  image?: string;
  initialEmotionCode: number;
}

// 헬퍼: 감정 코드 계산
const getFinalEmotionCode = (ids: number[]): number => {
  if (ids.length === 0) return 0;
  if (ids.length === 1) return ids[0];
  const sorted = [...ids].sort((a, b) => a - b);
  const key = sorted.join(",");
  const mapping: { [key: string]: number } = {
    "0,1": 7,
    "0,2": 8,
    "0,3": 9,
    "0,4": 10,
    "0,5": 11,
    "0,6": 12,
    "1,2": 13,
    "1,3": 14,
    "1,4": 15,
    "1,5": 16,
    "1,6": 17,
    "2,3": 18,
    "2,4": 19,
    "2,5": 20,
    "2,6": 21,
    "3,4": 22,
    "3,5": 23,
    "3,6": 24,
    "4,5": 25,
    "4,6": 26,
    "5,6": 27,
  };
  return mapping[key] ?? ids[0];
};

export const useMemoryUpload = ({
  text,
  image,
  initialEmotionCode,
}: InitialData) => {
  // --- [State: Data] ---
  const [savedEmotionIds, setSavedEmotionIds] = useState<number[]>([
    initialEmotionCode,
  ]);
  const [isCore, setIsCore] = useState<0 | 1>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ✅ [New] 생성된 기억 ID를 저장할 체크포인트
  const [createdMemoryId, setCreatedMemoryId] = useState<number | null>(null);

  // 행성 관련
  const [planets, setPlanets] = useState<PlanetItem[]>([]);
  const [selectedPlanetIds, setSelectedPlanetIds] = useState<number[]>([]);

  // 친구 관련
  const [friends, setFriends] = useState<FriendItem[]>([]);
  const [selectedFriendIds, setSelectedFriendIds] = useState<string[]>([]);
  const [isFriendsLoading, setIsFriendsLoading] = useState(false);

  // --- [Computed] ---
  const finalEmotionCode = useMemo(
    () => getFinalEmotionCode(savedEmotionIds),
    [savedEmotionIds]
  );

  // --- [Actions: Fetching] ---
  const fetchPlanets = useCallback(async () => {
    try {
      const res = await api.get("/planet/getMyPlanets");
      setPlanets(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setPlanets([]);
    }
  }, []);

  const fetchFriends = useCallback(async () => {
    setIsFriendsLoading(true);
    try {
      const res = await api.get("/friend/list");
      setFriends(Array.isArray(res.data) ? (res.data as FriendItem[]) : []);
    } catch (e) {
      setFriends([]);
    } finally {
      setIsFriendsLoading(false);
    }
  }, []);

  // --- [Actions: Selection Toggles] ---
  const togglePlanet = useCallback((id: number) => {
    setSelectedPlanetIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const toggleFriend = useCallback((id: number | string) => {
    const strId = String(id);
    setSelectedFriendIds((prev) =>
      prev.includes(strId) ? prev.filter((x) => x !== strId) : [...prev, strId]
    );
  }, []);

  const updateEmotions = useCallback((ids: number[]) => {
    setSavedEmotionIds(ids);
  }, []);

  const toggleIsCore = useCallback((liked: boolean) => {
    setIsCore(liked ? 1 : 0);
  }, []);

  // --- [Actions: Submit Logic (핵심 수정)] ---
  const submitMemory = useCallback(async (): Promise<boolean> => {
    if (isSubmitting) return false;
    setIsSubmitting(true);

    try {
      let memoryId = createdMemoryId; // 1. 기존 ID 확인

      // 2. ID가 없으면 새로 생성 (API 호출)
      if (!memoryId) {
        const formData = new FormData();
        formData.append("emotion", finalEmotionCode.toString());
        formData.append("content", text);
        formData.append("is_core", isCore.toString());

        if (image) {
          const fileName = image.split("/").pop() || "memory.jpg";
          formData.append("photo", {
            uri: image,
            name: fileName,
            type: "image/jpeg",
          } as any);
        }

        const response = await api.post("/memory/create", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        const newId =
          response?.data?.memory?.id ??
          response?.data?.id ??
          response?.data?.memory_id;
        if (!newId) throw new Error("MEMORY_ID_NOT_FOUND");

        memoryId = Number(newId);
        setCreatedMemoryId(memoryId); // ✅ 성공 시 ID 저장 (체크포인트)
      }

      // 3. 관계 연결 (행성/친구) - 실패해도 여기서부터 재시도 가능
      const promises = [];

      if (selectedPlanetIds.length > 0) {
        // 이미 연결된 건지 체크하는 로직이 서버에 있다면 좋겠지만,
        // 보통 중복 요청해도 괜찮거나 서버가 무시하도록 처리됨.
        const planetPromise = Promise.all(
          selectedPlanetIds.map((pid) =>
            api.post("/planet/addMemoryToPlanet", {
              planet_id: pid,
              memory_id: memoryId,
            })
          )
        );
        promises.push(planetPromise);
      }

      if (selectedFriendIds.length > 0) {
        const sharePromise = Promise.all(
          selectedFriendIds.map((rid) =>
            api.post("/friend/share", {
              memory_id: String(memoryId),
              receiver_id: rid,
            })
          )
        );
        promises.push(sharePromise);
      }

      await Promise.all(promises);

      return true;
    } catch (error) {
      console.error("Upload Error:", error);
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isSubmitting,
    createdMemoryId, // 의존성 추가
    finalEmotionCode,
    text,
    isCore,
    image,
    selectedPlanetIds,
    selectedFriendIds,
  ]);

  // ✅ [수정] 리턴값 Memoization 적용
  return useMemo(
    () => ({
      state: {
        isSubmitting,
        isCore,
        finalEmotionCode,
        savedEmotionIds,
        planets,
        selectedPlanetIds,
        friends,
        selectedFriendIds,
        isFriendsLoading,
        createdMemoryId, // 디버깅용으로 노출 가능
      },
      actions: {
        fetchPlanets,
        fetchFriends,
        togglePlanet,
        toggleFriend,
        updateEmotions,
        toggleIsCore,
        submitMemory,
      },
    }),
    [
      // state dependencies
      isSubmitting,
      isCore,
      finalEmotionCode,
      savedEmotionIds,
      planets,
      selectedPlanetIds,
      friends,
      selectedFriendIds,
      isFriendsLoading,
      createdMemoryId,

      // actions dependencies (useCallback으로 감싸져 있어서 안전하지만 명시)
      fetchPlanets,
      fetchFriends,
      togglePlanet,
      toggleFriend,
      updateEmotions,
      toggleIsCore,
      submitMemory,
    ]
  );
};
