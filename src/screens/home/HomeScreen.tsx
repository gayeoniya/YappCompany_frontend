import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";

import api from "@/src/api/api";
import AlarmModal from "@/src/components/ui/AlarmModal";
import BubbleBox from "@/src/components/ui/BubbleBox";
import CustomHeader from "@/src/components/ui/CustomHeader";
import DiaryPopup, { DiaryData } from "@/src/components/ui/DiaryPopup";
import PlanetPickerSheet from "@/src/components/ui/PlanetPickerSheet";
import { BellIcon, LogoIcon, PlusPlanetIcon } from "@/src/components/icons";
import { getBubbleImage } from "@/src/constants/bubble";
import { getPlanetDesign } from "@/src/constants/planet";
import { RootStackParamList } from "@/src/navigation/types";
import FriendShareSheet from "@/src/components/ui/FriendShareSheet";

type Friend = { id: number | string; name: string; avatarUri?: string | null };

type Props = NativeStackScreenProps<RootStackParamList, "Main">;

type PendingAction = "DELETE_MEMORY" | "SEND_TO_PLANETS" | null;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PLANET_SIZE = SCREEN_WIDTH * 0.65;

const CORE_PLANET_ID = -1;
const CORE_NAME = "핵심 기억";

const CORE_PLANET = {
  id: CORE_PLANET_ID,
  name: CORE_NAME,
  typeId: 1,
  design: getPlanetDesign(1),
  isCore: true,
};

// 오늘 날짜(KST) yyyy-mm-dd
const getTodayKST = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  const kstDate = new Date(now.getTime() - offset);
  return kstDate.toISOString().split("T")[0];
};

// 백엔드 memory → DiaryData 변환
const toDiaryData = (m: any): DiaryData => ({
  id: m.id,
  date: m.created_at ?? m.createdAt ?? new Date().toISOString(),
  content: m.content ?? "",
  emotion: m.emotion != null ? Number(m.emotion) : 0,
  isFavorite: !!(m.is_core || m.isCore),
  diaryImage: m.photo_url ? { uri: m.photo_url } : null,
  from: m.from_nickname,
});

export default function HomeScreen() {
  const navigation = useNavigation<Props["navigation"]>();

  const planetListRef = useRef<FlatList<any>>(null);

  const [currentIndex, setCurrentIndex] = useState(0);

  const [planets, setPlanets] = useState<any[]>([CORE_PLANET]);
  const [diaries, setDiaries] = useState<DiaryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  const [planetSheetVisible, setPlanetSheetVisible] = useState(false);
  const [targetDiaryId, setTargetDiaryId] = useState<number | string | null>(
    null
  );
  const [selectedPlanetIds, setSelectedPlanetIds] = useState<number[]>([]);

  // 보내기 기능
  const [shareSheetOpen, setShareSheetOpen] = useState(false);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendsLoading, setFriendsLoading] = useState(false);

  const [selectedFriendIds, setSelectedFriendIds] = useState<Array<number | string>>([]);
  const [shareSubmitting, setShareSubmitting] = useState(false); // 중복전송 방지
  const [shareSuccessOpen, setShareSuccessOpen] = useState(false);
  const [setShareSuccessMsg] = useState("친구에게 보냈어요.");

  // 확인 모달용 상태
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [pendingDiary, setPendingDiary] = useState<DiaryData | null>(null);
  const [pendingPlanets, setPendingPlanets] = useState<number[]>([]);

  // planets 길이 바뀔 때 index가 범위를 넘어가지 않도록 보정
  useEffect(() => {
    if (planets.length === 0) {
      setCurrentIndex(0);
      return;
    }
    setCurrentIndex((prev) => Math.min(prev, planets.length - 1));
  }, [planets.length]);

  // currentIndex 변경 시 해당 페이지로 이동(데이터 갱신으로 인덱스 보정될 때도 안정적으로)
  useEffect(() => {
    if (planets.length === 0) return;
    planetListRef.current?.scrollToIndex({ index: currentIndex, animated: true });
  }, [currentIndex, planets.length]);

  const fetchHomeData = useCallback(async () => {
    try {
      setIsLoading(true);
      const today = getTodayKST();

      // 행성 목록 + 오늘의 기억 병렬 호출
      const [planetRes, diaryRes] = await Promise.all([
        api.get("/planet/getMyPlanets"),
        api.get(`/memory/showDateMemory/${today}`),
      ]);

      const pList = Array.isArray(planetRes.data)
        ? planetRes.data
        : planetRes.data?.planets ?? [];

      const mappedPlanets = pList.map((p: any) => ({
        id: p.id,
        name: p.id === CORE_PLANET_ID ? CORE_NAME : p.name || "행성",
        typeId: p.image || 1,
        design: getPlanetDesign(p.image || 1),
        isCore: p.is_core === true || p.id === CORE_PLANET_ID,
      }));

      const hasCore = mappedPlanets.some((p: any) => p.id === CORE_PLANET_ID);
      setPlanets(hasCore ? mappedPlanets : [CORE_PLANET, ...mappedPlanets]);

      const dList = Array.isArray(diaryRes.data)
        ? diaryRes.data
        : diaryRes.data?.data ?? [];
      setDiaries(dList.map(toDiaryData));
    } catch (error) {
      console.error("Home Data Fetch Error:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchHomeData();
    }, [fetchHomeData])
  );

  // 즐겨찾기 토글
  const handleToggleFavorite = async (diaryId: number | string) => {
    try {
      await api.patch(`/memory/setCoreMemory/${diaryId}`);

      setDiaries((prev) =>
        prev.map((d) =>
          d.id === diaryId ? { ...d, isFavorite: !d.isFavorite } : d
        )
      );
      setSelectedDiary((prev) =>
        prev ? { ...prev, isFavorite: !prev.isFavorite } : null
      );
    } catch (error) {
      console.error("Toggle Favorite Error:", error);
    }
  };

  // 구슬 삭제
  const handleDeleteDiary = async (diaryId: number | string) => {
    try {
      await api.delete(`/memory/delete/${diaryId}`);

      setDiaries((prev) => prev.filter((d) => d.id !== diaryId));
      setDiaryModalOpen(false);
      setSelectedDiary(null);
    } catch (error) {
      console.error("Delete Memory Error:", error);
    }
  };

  const handleSendDiary = (diaryId: number | string) => {
    console.log(`${diaryId}번 구슬 전송 로직`);
  };

  // 친구 리스트 불러오기
  const fetchFriends = useCallback(async () => {
    setFriendsLoading(true);
    try {
      const res = await api.get("/friend/list");
      const list = Array.isArray(res.data) ? res.data : [];

      // swagger 응답: id, user_name, profile_img ...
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

  // 친구 선택 토글
  const toggleFriend = (friendId: number | string) => {
    setSelectedFriendIds((prev) =>
      prev.some((x) => String(x) === String(friendId))
        ? prev.filter((x) => String(x) !== String(friendId))
        : [...prev, friendId]
    );
  };

  // 공유 시트 열기
  const openShareSheet = async (diaryId: number | string) => {
    setDiaryModalOpen(false);
    setSelectedDiary(null);

    setTargetDiaryId(diaryId);
    setSelectedFriendIds([]);
    
    requestAnimationFrame(() => setShareSheetOpen(true));

    await fetchFriends();
  };

  // 친구한테 공유 보내기
  const submitShare = useCallback(
    async (receiverIds: Array<number | string>) => {
      if (!targetDiaryId) return;
      if (shareSubmitting) return;

      setShareSubmitting(true);

      try {
        // 여러 명 선택했으면 1명씩 share 호출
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

  // "행성에 추가" 버튼 → 어떤 행성에 들어있는지 체크해서 시트에서 체크된 상태로 열기
  const handleAddPlanetFromDiaryPopup = async (diaryId: number | string) => {
    setDiaryModalOpen(false);
    setSelectedDiary(null);
    setTargetDiaryId(diaryId);

    try {
      const planetRes = await api.get("/planet/getMyPlanets");
      const pList = Array.isArray(planetRes.data)
        ? planetRes.data
        : planetRes.data?.planets ?? [];

      const planetIds: number[] = pList
        .map((p: any) => Number(p.id))
        .filter((id: number) => !Number.isNaN(id));

      const results = await Promise.all(
        planetIds.map(async (pid) => {
          try {
            const res = await api.get(`/planet/getEachPlanet/${pid}`);
            const memories = res.data?.memories ?? [];
            const has = memories.some(
              (m: any) => String(m.id) === String(diaryId)
            );
            return has ? pid : null;
          } catch {
            return null;
          }
        })
      );

      const checked = results.filter((x): x is number => x != null);
      setSelectedPlanetIds(checked);
    } catch {
      setSelectedPlanetIds([]);
    } finally {
      requestAnimationFrame(() => setPlanetSheetVisible(true));
    }
  };

  const togglePlanetSelect = (planetId: number) => {
    setSelectedPlanetIds((prev) =>
      prev.includes(planetId)
        ? prev.filter((id) => id !== planetId)
        : [...prev, planetId]
    );
  };

  const goToPlanet = (index: number) => {
    if (index < 0 || index >= planets.length) return;
    planetListRef.current?.scrollToIndex({ index, animated: true });
  };

  const prevPlanet = () => goToPlanet(currentIndex - 1);
  const nextPlanet = () => goToPlanet(currentIndex + 1);

  const handleBubblePress = (diary: DiaryData) => {
    setSelectedDiary(diary);
    setDiaryModalOpen(true);
  };

  const closePendingModal = () => {
    setPendingAction(null);
    setPendingDiary(null);
  };

  const currentPlanet = planets[currentIndex];

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-white">
      <CustomHeader
        left={<BellIcon />}
        onLeftPress={() => navigation.navigate("Alarm")}
        title={<LogoIcon size={75} />}
        right={<PlusPlanetIcon />}
        onRightPress={() => navigation.navigate("PlanetAddModal")}
      />

      {/* 상단: 행성 캐러셀 */}
      <View className="flex-1 items-center justify-center">
        {currentPlanet ? (
          <>
            <Text
              allowFontScaling={false}
              className="text-[24px] font-extrabold mb-6"
            >
              <Text className="text-[#A29AE8]">{currentPlanet.name}</Text>
              <Text className="text-[#4A5086]"> 행성</Text>
            </Text>

            {/* 캐러셀 영역 (페이지 단위 스와이프) */}
            <View style={{ width: SCREEN_WIDTH, height: PLANET_SIZE }}>
              <FlatList
                  ref={planetListRef}
                  data={planets}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => String(item.id)}
                  getItemLayout={(_, index) => ({
                    length: SCREEN_WIDTH,
                    offset: SCREEN_WIDTH * index,
                    index,
                  })}
                  onScrollToIndexFailed={(info) => {
                    // 가끔 렌더 타이밍 때문에 실패함 → 잠깐 뒤 재시도
                    requestAnimationFrame(() => {
                      planetListRef.current?.scrollToIndex({
                        index: info.index,
                        animated: true,
                      });
                    });
                  }}
                  onMomentumScrollEnd={(e) => {
                    const x = e.nativeEvent.contentOffset.x;
                    const nextIndex = Math.round(x / SCREEN_WIDTH);
                    setCurrentIndex(nextIndex);
                  }}
                renderItem={({ item }) => (
                  <View
                    style={{
                      width: SCREEN_WIDTH,
                      height: PLANET_SIZE,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() =>
                        navigation.navigate("PlanetDetail", {
                          planetId: item.id,
                          typeId: item.typeId ?? 1,
                          planetName: item.name,
                          isCore: !!item.isCore,
                          planetImage: item.design.source,
                        })
                      }
                    >
                      <View
                        style={{
                          width: PLANET_SIZE,
                          height: PLANET_SIZE,
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <Image
                          source={item.design.source}
                          style={{
                            width: PLANET_SIZE * (item.design.sizeScale || 1),
                            height: PLANET_SIZE * (item.design.sizeScale || 1),
                          }}
                          resizeMode="contain"
                        />
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
              />

              {/* 좌/우 버튼은 위에 오버레이 */}
              <TouchableOpacity
                onPress={prevPlanet}
                disabled={currentIndex === 0}
                style={{
                  position: "absolute",
                  left: 16,
                  top: "50%",
                  marginTop: -16,
                }}
              >
                <Image
                  source={require("@/src/assets/img/go_back.png")}
                  style={{
                    width: 32,
                    height: 32,
                    opacity: currentIndex === 0 ? 0.1 : 1,
                  }}
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={nextPlanet}
                disabled={currentIndex === planets.length - 1}
                style={{
                  position: "absolute",
                  right: 16,
                  top: "50%",
                  marginTop: -16,
                }}
              >
                <Image
                  source={require("@/src/assets/img/right_arrow.png")}
                  style={{
                    width: 32,
                    height: 32,
                    opacity: currentIndex === planets.length - 1 ? 0.1 : 1,
                  }}
                />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <Text className="text-gray-400">등록된 행성이 없습니다.</Text>
        )}
      </View>

      {/* 하단: 오늘의 구슬 */}
      <View className="w-full px-6 pb-10">
        <Text
          allowFontScaling={false}
          className="font-bold text-[16px] mb-4 ml-2 text-[#333]"
        >
          오늘의 기억 구슬들
        </Text>

        <View className="items-center">
          <BubbleBox className="bg-[#E9E9FA] overflow-hidden min-h-[75px]">
            {isLoading ? (
              <ActivityIndicator color="#A29AE8" style={{ marginTop: 10 }} />
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 15,
                  paddingVertical: 10,
                }}
              >
                {diaries.length > 0 ? (
                  diaries.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => handleBubblePress(item)}
                      activeOpacity={0.7}
                      style={{ marginRight: 12 }}
                    >
                      <Image
                        source={getBubbleImage(item.emotion)}
                        style={{ width: 55, height: 55 }}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text className="text-gray-400 ml-2">
                    오늘의 구슬이 없습니다.
                  </Text>
                )}
              </ScrollView>
            )}
          </BubbleBox>
        </View>
      </View>

      {/* 구슬 상세 팝업 */}
      <DiaryPopup
        isVisible={diaryModalOpen}
        onClose={() => setDiaryModalOpen(false)}
        data={selectedDiary}
        onDelete={(id) => {
          const d =
            diaries.find((x) => String(x.id) === String(id)) ?? selectedDiary;
          if (!d) return;

          setDiaryModalOpen(false);
          setSelectedDiary(null);

          setPendingDiary(d);
          setPendingAction("DELETE_MEMORY");
        }}
        onFavorite={handleToggleFavorite}
        onSend={(id) => openShareSheet(id)}
        onAddPlanet={handleAddPlanetFromDiaryPopup}
      />

      {/* 확인 모달: 기억 삭제 */}
      <AlarmModal
        isVisible={pendingAction === "DELETE_MEMORY"}
        onClose={closePendingModal}
        onConfirm={async () => {
          if (!pendingDiary) return;
          await handleDeleteDiary(pendingDiary.id);
          closePendingModal();
        }}
        title={
          <Text>
            <Text style={{ color: "#A29AE8" }}>기억</Text>을 삭제할까요?
          </Text>
        }
        description="삭제하면 복구할 수 없어요."
        confirmText="삭제"
      />

      <AlarmModal
        isVisible={pendingAction === "SEND_TO_PLANETS"}
        onClose={() => {
          setPendingAction(null);
          setPendingDiary(null);
          setPendingPlanets([]);
        }}
        onConfirm={async () => {
          if (!targetDiaryId) return;

          await Promise.all(
            pendingPlanets.map((planetId) =>
              api.post("/planet/addMemoryToPlanet", {
                planet_id: planetId,
                memory_id: targetDiaryId,
              })
            )
          );

          setTargetDiaryId(null);
          setPendingAction(null);
          setPendingDiary(null);
          setPendingPlanets([]);
        }}
        title={
          <Text>
            기억을{" "}
            <Text style={{ color: "#A29AE8" }}>선택한 행성</Text>으로 보낼까요?
          </Text>
        }
        description="언제든지 다시 해제할 수 있어요."
        confirmText="보내기"
      />

      {/* 행성 선택 시트 */}
      <PlanetPickerSheet
        visible={planetSheetVisible}
        onClose={() => setPlanetSheetVisible(false)}
        selectedPlanetIds={selectedPlanetIds}
        onTogglePlanet={togglePlanetSelect}
        title="기억 섬에 추가하기"
        confirmText="선택"
        onSubmit={async (ids) => {
          if (!targetDiaryId) return;

          setPendingPlanets(ids);
          setPlanetSheetVisible(false);

          const diary =
            diaries.find((d) => String(d.id) === String(targetDiaryId)) ?? null;
          setPendingDiary(diary);
          setPendingAction("SEND_TO_PLANETS");
          }}
        />

        {/* 친구 공유 시트 */}
        <FriendShareSheet
          visible={shareSheetOpen}
          onClose={() => setShareSheetOpen(false)}
          friends={friends}
          loading={friendsLoading}
          selectedFriendIds={selectedFriendIds}
          onToggleFriend={toggleFriend}
          onSubmit={submitShare}
        />

        <AlarmModal
          isVisible={shareSuccessOpen}
          onClose={() => setShareSuccessOpen(false)}
          onConfirm={() => setShareSuccessOpen(false)}
          title={
            <Text>
              기억이 <Text style={{ color: "#A29AE8", fontWeight: "800" }}>친구</Text>에게 전해졌어요.
            </Text>}
          description="친구와의 추억에서 확인할 수 있어요."
          confirmText="확인"
          hideCancel
        />

      </SafeAreaView>
  );
}