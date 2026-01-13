import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  DeviceEventEmitter,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EditIcon, LeftArrowIcon, TrashIcon } from "@/src/components/icons";

import api from "@/src/api/api";
import AlarmModal from "@/src/components/ui/AlarmModal";
import DiaryPopup, { DiaryData } from "@/src/components/ui/DiaryPopup";
import { getBubbleImage } from "@/src/constants/bubble";
import { getPlanetDesign } from "@/src/constants/planet_blur";
import { RootStackParamList } from "../../navigation/types";
import FriendShareSheet from "@/src/components/ui/FriendShareSheet";
import CustomHeader from "@/src/components/ui/CustomHeader";

type Friend = { id: number | string; name: string; avatarUri?: string | null };

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PLANET_IMG_HEIGHT = 200;

/** 구슬 목록을 5개 단위로 끊어서 행(row) 배열로 변환 */
const chunkArray = (arr: any[], size: number) =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );

type RemoveBubbleOptions = {
  /** 완료 후 다이어리 팝업 닫기 */
  closeDiaryPopup?: boolean;
  /** 완료 후 롱프레스 삭제 모달 닫기 */
  closeLongPressModal?: boolean;
};

export default function PlanetDetailScreen({ route, navigation }: Props) {
  const {
    planetId,
    typeId = 1,
    planetName = "core",
    isCore: isCoreParam,
  } = route.params;

  const isCore = !!isCoreParam;

  // 화면 타이틀/이미지는 API 응답으로 갱신될 수 있어서 상태로 관리
  const [currentPlanetName, setCurrentPlanetName] =
    useState<string>(planetName);
  const [currentTypeId, setCurrentTypeId] = useState<number>(typeId);

  const [bubbles, setBubbles] = useState<DiaryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 모달 상태
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

  const [isRemoveConfirmVisible, setIsRemoveConfirmVisible] = useState(false);
  const [bubbleToRemove, setBubbleToRemove] = useState<DiaryData | null>(null);
  const [removeFrom, setRemoveFrom] = useState<"LONG_PRESS" | "POPUP" | null>(
    null
  );

  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  const planetDesign = getPlanetDesign(currentTypeId);

  // 보내기 기능
  const [shareSheetOpen, setShareSheetOpen] = useState(false);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendsLoading, setFriendsLoading] = useState(false);
  const [selectedFriendIds, setSelectedFriendIds] = useState<
    Array<number | string>
  >([]);
  const [shareSubmitting, setShareSubmitting] = useState(false);
  const [shareSuccessOpen, setShareSuccessOpen] = useState(false);
  const [setShareSuccessMsg] = useState("친구에게 보냈어요.");

  const [targetDiaryId, setTargetDiaryId] = useState<number | string | null>(
    null
  );

  const [disabledFriendIds, setDisabledFriendIds] = useState<
    (number | string)[]
  >([]);

  /** API 메모리 객체 → DiaryData 변환 */
  const toDiaryData = (m: any): DiaryData => ({
    id: m.id,
    date: m.created_at ?? m.createdAt ?? new Date().toISOString(),
    content: m.content ?? "",
    emotion: m.emotion != null ? Number(m.emotion) : 0,
    isFavorite: !!(m.is_core || m.isCore),
    diaryImage: m.photo_url ? { uri: m.photo_url } : null,
    from: m.from_nickname,
  });

  /** 행성(또는 코어) 구슬 목록 로드 */
  const fetchDiaries = useCallback(async () => {
    try {
      setIsLoading(true);

      // 코어 행성: 즐겨찾기 목록
      if (isCore) {
        const res = await api.get("/memory/getCoreMemory");
        const list = Array.isArray(res.data) ? res.data : res.data?.data ?? [];
        setBubbles(list.map(toDiaryData));
        return;
      }

      // 일반 행성: 행성 상세 + 코어 메모리도 같이 조회해서 하트 상태 보정
      const [planetRes, coreRes] = await Promise.all([
        api.get(`/planet/getEachPlanet/${planetId}`),
        api.get("/memory/getCoreMemory"),
      ]);

      if (planetRes.data) {
        if (!currentPlanetName || planetRes.data.name === currentPlanetName) {
          setCurrentPlanetName(planetRes.data.name);
        }
        if (currentTypeId === 0 || planetRes.data.image === currentTypeId) {
          setCurrentTypeId(planetRes.data.image);
        }
      }

      //if (planetRes.data?.name) setCurrentPlanetName(planetRes.data.name);
      //if (planetRes.data?.image != null) setCurrentTypeId(planetRes.data.image);

      const coreList = Array.isArray(coreRes.data)
        ? coreRes.data
        : coreRes.data?.data ?? [];

      const coreIdSet = new Set(coreList.map((m: any) => String(m.id)));

      const memories = planetRes.data?.memories ?? [];
      const mapped = (Array.isArray(memories) ? memories : []).map((m: any) => {
        const d = toDiaryData(m);
        return { ...d, isFavorite: coreIdSet.has(String(d.id)) }; // 핵심기억이면 무조건 하트 채움
      });

      setBubbles(mapped);
    } finally {
      setIsLoading(false);
    }
  }, [isCore, planetId]);

  useFocusEffect(
    useCallback(() => {
      fetchDiaries();
    }, [fetchDiaries])
  );

  // ---------- Shared actions ----------

  /** (행성)에서 구슬 제거 / (코어)에서는 즐겨찾기 해제 */
  const removeBubble = async (
    diaryId: number | string,
    options: RemoveBubbleOptions = {}
  ) => {
    const { closeDiaryPopup = false, closeLongPressModal = false } = options;

    try {
      if (isCore) {
        await api.patch(`/memory/setCoreMemory/${diaryId}`);
      } else {
        await api.delete(
          `/planet/removeMemoryFromPlanet/${planetId}/${diaryId}`
        );
      }

      setBubbles((prev) =>
        prev.filter((b) => String(b.id) !== String(diaryId))
      );

      if (closeLongPressModal) {
        setIsRemoveConfirmVisible(false);
        setBubbleToRemove(null);
        setRemoveFrom(null);
      }

      if (closeDiaryPopup) {
        setDiaryModalOpen(false);
        setSelectedDiary(null);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("오류", "구슬 삭제에 실패했습니다.");
    }
  };

  // ---------- Handlers ----------

  const handleBubblePress = (bubble: DiaryData) => {
    setSelectedDiary(bubble);
    setDiaryModalOpen(true);
  };

  const handleLongPressBubble = (bubble: DiaryData) => {
    if (isCore) return;
    setBubbleToRemove(bubble);
    setRemoveFrom("LONG_PRESS");
    setIsRemoveConfirmVisible(true);
  };

  const requestRemoveFromPopup = (diaryId: number | string) => {
    if (isCore) return;

    const target =
      bubbles.find((b) => String(b.id) === String(diaryId)) ?? selectedDiary;
    if (!target) return;

    setDiaryModalOpen(false);
    setSelectedDiary(null);

    setBubbleToRemove(target);
    setRemoveFrom("POPUP");

    requestAnimationFrame(() => {
      setIsRemoveConfirmVisible(true);
    });
  };

  const confirmRemoveFromPlanet = async () => {
    if (!bubbleToRemove) return;

    const isFromPopup = removeFrom === "POPUP";
    const isFromLongPress = removeFrom === "LONG_PRESS";

    try {
      await removeBubble(bubbleToRemove.id, {
        closeDiaryPopup: isFromPopup,
        closeLongPressModal: isFromLongPress,
      });
    } finally {
      // 어디서 눌렀든 안전하게 상태 정리
      setIsRemoveConfirmVisible(false);
      setBubbleToRemove(null);
      setRemoveFrom(null);
    }
  };

  // 보내기
  const fetchFriends = useCallback(async () => {
    setFriendsLoading(true);
    try {
      const res = await api.get("/friend/list");
      const list = Array.isArray(res.data) ? res.data : [];

      const mapped = list.map((f: any) => ({
        id: f.user_ID ?? f.user_id ?? f.userId ?? f.id,
        name: f.user_name ?? "친구",
        avatarUri: f.profile_img ?? null,
      }));

      setFriends(mapped.filter((x: any) => x.id != null));
    } catch (e) {
      console.error(e);
      setFriends([]);
    } finally {
      setFriendsLoading(false);
    }
  }, []);

  const fetchFriendsSended = useCallback(async (memoryId: number | string) => {
    try {
      const res = await api.get("/friend/friends_sended", {
        params: { memory_id: String(memoryId) },
      });
      const ids = res.data?.friends ?? [];
      setDisabledFriendIds(Array.isArray(ids) ? ids : []);
    } catch (e) {
      console.error(e);
      setDisabledFriendIds([]);
    }
  }, []);

  const toggleFriend = (friendId: number | string) => {
    setSelectedFriendIds((prev) =>
      prev.some((x) => String(x) === String(friendId))
        ? prev.filter((x) => String(x) !== String(friendId))
        : [...prev, friendId]
    );
  };

  const openShareSheet = useCallback(
    async (diaryId: number | string) => {
      setDiaryModalOpen(false);
      setSelectedDiary(null);

      setTargetDiaryId(diaryId);
      setSelectedFriendIds([]);

      setDisabledFriendIds([]);

      await Promise.all([fetchFriends(), fetchFriendsSended(diaryId)]);

      requestAnimationFrame(() => setShareSheetOpen(true));
    },
    [fetchFriends, fetchFriendsSended]
  );

  const submitShare = useCallback(
    async (receiverIds: Array<number | string>) => {
      if (!targetDiaryId) return;
      if (shareSubmitting) return;

      setShareSubmitting(true);
      try {
        await Promise.all(
          receiverIds.map((rid) =>
            api.post("/friend/share", {
              memory_id: String(targetDiaryId),
              receiver_id: String(rid),
            })
          )
        );

        setShareSheetOpen(false);
        setTargetDiaryId(null);
        setSelectedFriendIds([]);

        setShareSuccessOpen(true);
      } catch (e) {
        console.error(e);
        Alert.alert("오류", "전송에 실패했어요.");
      } finally {
        setShareSubmitting(false);
      }
    },
    [targetDiaryId, shareSubmitting]
  );

  /** 즐겨찾기 토글: 코어 화면이면 해제 시 목록에서 제거 */
  const handleToggleFavorite = async (diaryId: number | string) => {
    try {
      await api.patch(`/memory/setCoreMemory/${diaryId}`);

      if (isCore) {
        setBubbles((prev) => prev.filter((b) => b.id !== diaryId));
        setDiaryModalOpen(false);
        setSelectedDiary(null);
        return;
      }

      setBubbles((prev) =>
        prev.map((b) =>
          b.id === diaryId ? { ...b, isFavorite: !b.isFavorite } : b
        )
      );

      setSelectedDiary((prev) =>
        prev ? { ...prev, isFavorite: !prev.isFavorite } : null
      );
    } catch (e) {
      console.error(e);
      Alert.alert("오류", "즐겨찾기 설정에 실패했습니다.");
    }
  };

  const handleSendDiary = (diaryId: number | string) => {
    console.log(`${diaryId}번 일기 전송 로직`);
  };

  const handleDeletePlanet = async () => {
    const planetNameToDelete = currentPlanetName;
    try {
      await api.delete(`/planet/delete/${planetId}`);
      setIsDeleteModalVisible(false);

      DeviceEventEmitter.emit("SHOW_DELETE_SUCCESS", {
        name: planetNameToDelete,
      });
      navigation.goBack();
    } catch (error) {
      console.error(error);
    }
  };

  const actualRows = chunkArray(bubbles, 5);
  const displayRows = [...actualRows];

  while (displayRows.length < 4) displayRows.push([]);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* Header */}
      <View className="w-full flex-row justify-between items-center px-6 py-2">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-1">
          <LeftArrowIcon size={25} color={"#4A5086"} />
        </TouchableOpacity>

        <View
          pointerEvents="none"
          className="absolute left-0 right-0 items-center -z-10"
        >
          <Text allowFontScaling={false} className="text-[18px] font-bold">
            <Text className="text-[#A29AE8]">{currentPlanetName}</Text>
            <Text className="text-[#4A5086]"> 행성</Text>
          </Text>
        </View>

        {/* <CustomHeader
          left={<LeftArrowIcon />}
          onLeftPress={() => navigation.goBack()}
        /> */}

        <View className="flex-row items-center gap-x-4">
          {!isCore && (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("PlanetAddModal", {
                  isEdit: true,
                  planetId,
                  currentName: currentPlanetName,
                  currentImageId: currentTypeId,
                  disableNameEdit: isCore,
                  onSuccess: (newName: string, newImageId: number) => {
                    setCurrentPlanetName(newName);
                    setCurrentTypeId(newImageId);
                  },
                })
              }
            >
              <EditIcon size={22} color="#4A5086" />
            </TouchableOpacity>
          )}

          {!isCore && (
            <TouchableOpacity onPress={() => setIsDeleteModalVisible(true)}>
              <TrashIcon size={24} color="#4A5086" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Planet Image */}
      <View
        style={{
          height: PLANET_IMG_HEIGHT + 40,
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: 10,
        }}
      >
        <Image
          source={planetDesign.source}
          style={{
            width: PLANET_IMG_HEIGHT * (planetDesign.sizeScale || 1),
            height: PLANET_IMG_HEIGHT * (planetDesign.sizeScale || 1),
          }}
          resizeMode="contain"
        />
      </View>

      {/* Bubble Area */}
      <View className="flex-1 bg-[#E6E8F0]">
        <ImageBackground
          source={require("@/src/assets/img/starball.png")}
          resizeMode="contain"
          style={{ flex: 1 }}
        >
          {isLoading ? (
            <ActivityIndicator
              size="large"
              color="#A29AE8"
              style={{ marginTop: 50 }}
            />
          ) : (
            <FlatList
              data={displayRows}
              keyExtractor={(_, index) => `row-${index}`}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              renderItem={({ item: rowItems }) => (
                <View style={styles.whiteRowBox}>
                  {[0, 1, 2, 3, 4].map((index) => {
                    const bubble = rowItems[index];

                    return (
                      <View key={`slot-${index}`} style={styles.bubbleSlot}>
                        {bubble ? (
                          <TouchableOpacity
                            onPress={() => handleBubblePress(bubble)}
                            onLongPress={
                              !isCore
                                ? () => handleLongPressBubble(bubble)
                                : undefined
                            }
                            delayLongPress={600}
                            activeOpacity={0.7}
                          >
                            <Image
                              source={getBubbleImage(bubble.emotion)}
                              style={styles.bubbleImage}
                              resizeMode="contain"
                            />
                          </TouchableOpacity>
                        ) : (
                          <View style={styles.emptySlot} />
                        )}
                      </View>
                    );
                  })}
                </View>
              )}
            />
          )}
        </ImageBackground>
      </View>

      {/* Diary Popup */}
      <DiaryPopup
        isVisible={diaryModalOpen}
        onClose={() => {
          setDiaryModalOpen(false);
          setSelectedDiary(null);
        }}
        data={selectedDiary}
        isReceived={false}
        onDelete={requestRemoveFromPopup}
        onFavorite={handleToggleFavorite}
        onSend={(id) => openShareSheet(id)}
        hideDelete={isCore}
      />

      {/* Delete Modals */}
      {!isCore && (
        <AlarmModal
          isVisible={isRemoveConfirmVisible}
          onClose={() => {
            setIsRemoveConfirmVisible(false);
            setBubbleToRemove(null);
            setRemoveFrom(null);
          }}
          onConfirm={confirmRemoveFromPlanet}
          title={
            <Text>
              행성에서 <Text style={{ color: "#A29AE8" }}>기억</Text>을
              삭제할까요?
            </Text>
          }
          description="기억 자체는 삭제되지 않아요."
          confirmText="삭제"
        />
      )}

      {!isCore && (
        <AlarmModal
          isVisible={isDeleteModalVisible}
          onClose={() => setIsDeleteModalVisible(false)}
          onConfirm={handleDeletePlanet}
          title={
            <Text>
              <Text style={{ color: "#A29AE8" }}>{currentPlanetName} 행성</Text>
              을 삭제할까요?
            </Text>
          }
          description="행성 속 기억들은 삭제되지 않아요."
          confirmText="삭제"
        />
      )}

      <FriendShareSheet
        visible={shareSheetOpen}
        onClose={() => setShareSheetOpen(false)}
        friends={friends}
        loading={friendsLoading}
        selectedFriendIds={selectedFriendIds}
        onToggleFriend={toggleFriend}
        onSubmit={submitShare}
        disabledFriendIds={disabledFriendIds}
      />

      <AlarmModal
        isVisible={shareSuccessOpen}
        onClose={() => setShareSuccessOpen(false)}
        onConfirm={() => setShareSuccessOpen(false)}
        title={
          <Text>
            기억이{" "}
            <Text style={{ color: "#A29AE8", fontWeight: "800" }}>친구</Text>
            에게 전해졌어요.
          </Text>
        }
        description="친구와의 추억에서 확인할 수 있어요."
        confirmText="확인"
        hideCancel
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: SCREEN_WIDTH * 0.06, paddingVertical: 35 },
  whiteRowBox: {
    backgroundColor: "rgba(255, 255, 255, 0.45)",
    borderRadius: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 20,
    height: 81,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  bubbleSlot: {
    width: (SCREEN_WIDTH * 0.88 - 60) / 5,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  bubbleImage: { width: 55, height: 55 },
  emptySlot: { width: "70%", height: "70%" },
});
