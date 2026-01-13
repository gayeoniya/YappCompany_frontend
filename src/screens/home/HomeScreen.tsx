import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Easing,
  FlatList,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  DeviceEventEmitter,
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
import {
  BellIcon,
  LogoIcon,
  PlusPlanetIcon,
  LeftArrowIcon,
  RightArrowIcon,
} from "@/src/components/icons";
import AddPlanetModal from "@/src/components/ui/AddPlanetModal"; // 리팩토링한 컴포넌트 import
import { getBubbleImage } from "@/src/constants/bubble";
import { getPlanetDesign } from "@/src/constants/planet_blur";
import { RootStackParamList } from "@/src/navigation/types";
import FriendShareSheet from "@/src/components/ui/FriendShareSheet";
import { LinearGradient } from "expo-linear-gradient";

type Friend = { id: number | string; name: string; avatarUri?: string | null };

type Props = NativeStackScreenProps<RootStackParamList, "Main">;

type PendingAction =
  | "DELETE_MEMORY"
  | "SELECT_PLANET_REQUIRED"
  | "ALREADY_ADDED_PLANET"
  | null;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PLANET_SIZE = SCREEN_WIDTH * 0.65;

const CORE_PLANET_ID = -1;
const CORE_NAME = "핵심 기억";

const BOX_H = 81;
const R = BOX_H / 2;

const EDGE_W = 30;
const MID_ALPHA = 0.32;

const CORE_PLANET = {
  id: CORE_PLANET_ID,
  name: CORE_NAME,
  typeId: 1,
  design: getPlanetDesign(1),
  isCore: true,
};

const getTodayKST = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  const kstDate = new Date(now.getTime() - offset);
  return kstDate.toISOString().split("T")[0];
};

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

  const [isAddPlanetOpen, setIsAddPlanetOpen] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [planets, setPlanets] = useState<any[]>([CORE_PLANET]);
  const [diaries, setDiaries] = useState<DiaryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastSelectedPlanetNames, setLastSelectedPlanetNames] =
    useState<string>("");

  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  const [planetSheetVisible, setPlanetSheetVisible] = useState(false);
  const [targetDiaryId, setTargetDiaryId] = useState<number | string | null>(
    null
  );
  const [selectedPlanetIds, setSelectedPlanetIds] = useState<number[]>([]);
  const [initialPlanetIds, setInitialPlanetIds] = useState<number[]>([]);

  const [shareSheetOpen, setShareSheetOpen] = useState(false);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendsLoading, setFriendsLoading] = useState(false);
  const [selectedFriendIds, setSelectedFriendIds] = useState<
    Array<number | string>
  >([]);
  const [shareSubmitting, setShareSubmitting] = useState(false);
  const [shareSuccessOpen, setShareSuccessOpen] = useState(false);

  const [planetAddSuccessOpen, setPlanetAddSuccessOpen] = useState(false);
  const [deleteSuccessOpen, setDeleteSuccessOpen] = useState(false);
  const [deletedName, setDeletedName] = useState("");

  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [pendingDiary, setPendingDiary] = useState<DiaryData | null>(null);

  const [disabledFriendIds, setDisabledFriendIds] = useState<
    (number | string)[]
  >([]);

  const floatAnim = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      "SHOW_DELETE_SUCCESS",
      (data) => {
        console.log(data.name);
        setDeletedName(data.name || "행성");
        setDeleteSuccessOpen(true);
      }
    );

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (planets.length === 0) {
      setCurrentIndex(0);
      return;
    }
    setCurrentIndex((prev) => Math.min(prev, planets.length - 1));
  }, [planets.length]);

  useEffect(() => {
    if (planets.length === 0) return;
    planetListRef.current?.scrollToIndex({
      index: currentIndex,
      animated: true,
    });
  }, [currentIndex, planets.length]);

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2600,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: -1,
          duration: 2600,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ]),
      { resetBeforeIteration: false }
    );
    anim.start();
    return () => anim.stop();
  }, []);

  const fetchHomeData = useCallback(async () => {
    try {
      setIsLoading(true);
      const today = getTodayKST();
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
      const sortedDiaries = dList.map(toDiaryData).reverse();
      setDiaries(sortedDiaries);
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

  const openShareSheet = async (diaryId: number | string) => {
    setDiaryModalOpen(false);
    setSelectedDiary(null);
    setTargetDiaryId(diaryId);
    setSelectedFriendIds([]);
    await Promise.all([fetchFriends(), fetchFriendsSended(diaryId)]);
    requestAnimationFrame(() => setShareSheetOpen(true));
  };

  const submitShare = useCallback(
    async (receiverIds: Array<number | string>) => {
      if (!targetDiaryId || shareSubmitting) return;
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

  const handleAddPlanetFromDiaryPopup = async (diaryId: number | string) => {
    setDiaryModalOpen(false);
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
            return memories.some((m: any) => String(m.id) === String(diaryId))
              ? pid
              : null;
          } catch {
            return null;
          }
        })
      );
      const checked = results.filter((x): x is number => x != null);
      setSelectedPlanetIds(checked);
      setInitialPlanetIds(checked);
    } catch {
      setSelectedPlanetIds([]);
      setInitialPlanetIds([]);
    } finally {
      requestAnimationFrame(() => setPlanetSheetVisible(true));
    }
  };

  const togglePlanetSelect = (planetId: number) => {
    if (initialPlanetIds.includes(planetId)) return;
    setSelectedPlanetIds((prev) =>
      prev.includes(planetId)
        ? prev.filter((id) => id !== planetId)
        : [...prev, planetId]
    );
  };

  const currentPlanet = planets[currentIndex];

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-white">
      <CustomHeader
        left={
          <View style={{ marginLeft: 3 }}>
            <BellIcon />
          </View>
        }
        onLeftPress={() => navigation.navigate("Alarm")}
        title={<LogoIcon size={75} />}
        right={<PlusPlanetIcon />}
        onRightPress={() => setIsAddPlanetOpen(true)}
      />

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
                onMomentumScrollEnd={(e) => {
                  const x = e.nativeEvent.contentOffset.x;
                  setCurrentIndex(Math.round(x / SCREEN_WIDTH));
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
                      <Animated.View
                        style={{
                          transform: [
                            {
                              translateY: floatAnim.interpolate({
                                inputRange: [-1, 1],
                                outputRange: [-8, 8],
                              }),
                            },
                          ],
                        }}
                      >
                        <Image
                          resizeMode="contain"
                          source={item.design.source}
                          style={{
                            width: PLANET_SIZE * (item.design.sizeScale || 1),
                            height: PLANET_SIZE * (item.design.sizeScale || 1),
                          }}
                        />
                      </Animated.View>
                    </TouchableOpacity>
                  </View>
                )}
              />
              <TouchableOpacity
                onPress={() =>
                  planetListRef.current?.scrollToIndex({
                    index: currentIndex - 1,
                    animated: true,
                  })
                }
                disabled={currentIndex === 0}
                style={{
                  position: "absolute",
                  left: 16,
                  top: "50%",
                  marginTop: -16,
                }}
              >
                <LeftArrowIcon
                  size={32}
                  color={currentIndex === 0 ? "#D1D1D1" : "#4A5086"}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  planetListRef.current?.scrollToIndex({
                    index: currentIndex + 1,
                    animated: true,
                  })
                }
                disabled={currentIndex === planets.length - 1}
                style={{
                  position: "absolute",
                  right: 16,
                  top: "50%",
                  marginTop: -16,
                }}
              >
                <RightArrowIcon
                  size={32}
                  color={
                    currentIndex === planets.length - 1
                      ? "rgba(74, 80, 134, 0.1)"
                      : "#4A5086"
                  }
                />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <Text className="text-gray-400">등록된 행성이 없습니다.</Text>
        )}
      </View>

      <View className="w-full px-6 pb-10">
        <Text
          allowFontScaling={false}
          className="font-bold text-[16px] mb-4 ml-2 text-[#333]"
        >
          오늘의 기억 구슬들
        </Text>
        <BubbleBox
          className="bg-[#E9E9FA] overflow-hidden min-h-[81px]"
          style={{ position: "relative", paddingVertical: 2 }}
        >
          {isLoading ? (
            <ActivityIndicator color="#A29AE8" style={{ marginTop: 10 }} />
          ) : (
            <>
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
                      key={String(item.id)}
                      onPress={() => {
                        setSelectedDiary(item);
                        setDiaryModalOpen(true);
                      }}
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
              {/* 왼쪽 그래디언트 */}
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: EDGE_W,
                  borderTopLeftRadius: R,
                  borderBottomLeftRadius: R,
                  overflow: "hidden",
                }}
              >
                <LinearGradient
                  colors={[
                    `rgba(226,226,246,0.95)`,
                    `rgba(226,226,246,${MID_ALPHA})`,
                    `rgba(226,226,246,0)`,
                  ]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={{ flex: 1 }}
                />
              </View>

              {/* 오른쪽 그래디언트 */}
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  right: 0,
                  top: 0,
                  bottom: 0,
                  width: EDGE_W,
                  borderTopRightRadius: R,
                  borderBottomRightRadius: R,
                  overflow: "hidden",
                }}
              >
                <LinearGradient
                  colors={[
                    `rgba(226,226,246,0.95)`,
                    `rgba(226,226,246,${MID_ALPHA})`,
                    `rgba(226,226,246,0)`,
                  ]}
                  start={{ x: 1, y: 0.5 }}
                  end={{ x: 0, y: 0.5 }}
                  style={{ flex: 1 }}
                />
              </View>
            </>
          )}
        </BubbleBox>
      </View>

      <DiaryPopup
        isVisible={diaryModalOpen}
        onClose={() => setDiaryModalOpen(false)}
        data={selectedDiary}
        onDelete={(id) => {
          setDiaryModalOpen(false);
          setPendingDiary(
            diaries.find((x) => String(x.id) === String(id)) || null
          );
          setPendingAction("DELETE_MEMORY");
        }}
        onFavorite={handleToggleFavorite}
        onSend={(id) => openShareSheet(id)}
        onAddPlanet={handleAddPlanetFromDiaryPopup}
      />

      <PlanetPickerSheet
        visible={planetSheetVisible}
        onClose={() => setPlanetSheetVisible(false)}
        selectedPlanetIds={selectedPlanetIds}
        disabledPlanetIds={initialPlanetIds}
        onTogglePlanet={togglePlanetSelect}
        title="기억 섬에 추가하기"
        confirmText="추가하기"
        onSubmit={async (ids) => {
          if (!targetDiaryId) return;
          const newIds = ids.filter((id) => !initialPlanetIds.includes(id));
          if (newIds.length === 0) {
            setPlanetSheetVisible(false);
            requestAnimationFrame(() =>
              setPendingAction("SELECT_PLANET_REQUIRED")
            );
            return;
          }
          const selectedNames = planets
            .filter((p) => newIds.includes(p.id))
            .map((p) => p.name)
            .join(", ");
          setLastSelectedPlanetNames(selectedNames);
          try {
            await Promise.all(
              newIds.map((pid) =>
                api.post("/planet/addMemoryToPlanet", {
                  planet_id: pid,
                  memory_id: targetDiaryId,
                })
              )
            );
            setPlanetSheetVisible(false);
            setTargetDiaryId(null);
            setSelectedPlanetIds([]);
            setInitialPlanetIds([]);
            requestAnimationFrame(() => setPlanetAddSuccessOpen(true));
          } catch (e) {
            Alert.alert("오류", "행성에 담지 못했습니다.");
          }
        }}
      />

      <FriendShareSheet
        visible={shareSheetOpen}
        onClose={() => setShareSheetOpen(false)}
        friends={friends}
        loading={friendsLoading}
        selectedFriendIds={selectedFriendIds}
        onToggleFriend={(id) =>
          setSelectedFriendIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
          )
        }
        onSubmit={submitShare}
        disabledFriendIds={disabledFriendIds}
      />

      <AddPlanetModal
        visible={isAddPlanetOpen}
        onClose={() => setIsAddPlanetOpen(false)}
        onSuccess={(name, id) => {
          console.log(`${name} 행성이 추가되었습니다.`);
          // 4. 행성 추가 성공 시, 홈 화면 데이터를 새로고침
          fetchHomeData();
        }}
      />

      {/* 성공 알람 모달 섹션 */}
      <AlarmModal
        isVisible={planetAddSuccessOpen}
        onClose={() => setPlanetAddSuccessOpen(false)}
        onConfirm={() => setPlanetAddSuccessOpen(false)}
        title={
          <Text>
            기억을{" "}
            <Text style={{ color: "#A29AE8", fontWeight: "800" }}>
              {lastSelectedPlanetNames}
            </Text>
            에 담았습니다!
          </Text>
        }
        description="행성 상세 페이지에서 확인할 수 있어요."
        confirmText="확인"
        hideCancel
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

      {/* 행성 삭제 성공 모달 */}
      <AlarmModal
        isVisible={deleteSuccessOpen}
        onClose={() => setDeleteSuccessOpen(false)}
        onConfirm={() => setDeleteSuccessOpen(false)}
        title={
          <Text>
            <Text style={{ color: "#A29AE8", fontWeight: "800" }}>
              {deletedName}
            </Text>{" "}
            행성이 삭제되었습니다.
          </Text>
        }
        description="행성 속 기억들은 안전하게 보관되어 있어요."
        confirmText="확인"
        hideCancel
      />

      <AlarmModal
        isVisible={pendingAction === "DELETE_MEMORY"}
        onClose={() => setPendingAction(null)}
        onConfirm={async () => {
          if (pendingDiary) await handleDeleteDiary(pendingDiary.id);
          setPendingAction(null);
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
        isVisible={pendingAction === "SELECT_PLANET_REQUIRED"}
        onClose={() => setPendingAction(null)}
        onConfirm={() => {
          setPendingAction(null);
          setPlanetSheetVisible(true);
        }}
        title={<Text>아무 행성도 선택되지 않았습니다.</Text>}
        description="다시 선택하시겠어요?"
        confirmText="다시 선택"
        cancelText="취소"
      />
    </SafeAreaView>
  );
}
