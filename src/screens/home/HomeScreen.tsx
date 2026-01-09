import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";

import BubbleBox from "@/src/components/ui/BubbleBox";
import { RootStackParamList } from "@/src/navigation/types";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { BellIcon, LogoIcon, PlusPlanetIcon } from "@/src/components/icons";
import DiaryPopup, { DiaryData } from "@/src/components/ui/DiaryPopup";
import { getPlanetDesign } from "@/src/constants/planet";
import { getBubbleImage } from "@/src/constants/bubble";
import PlanetPickerSheet from "@/src/components/ui/PlanetPickerSheet";

import api from "@/src/api/api";

type Props = NativeStackScreenProps<RootStackParamList, "Main">;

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

// 1. 날짜 포맷팅 함수
const getTodayKST = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  const kstDate = new Date(now.getTime() - offset);
  return kstDate.toISOString().split("T")[0];
};

export default function HomeScreen() {
  const navigation = useNavigation<Props["navigation"]>();
  const route = useRoute<Props["route"]>();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [planets, setPlanets] = useState<any[]>([CORE_PLANET]);
  const [diaries, setDiaries] = useState<DiaryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  const [planetSheetVisible, setPlanetSheetVisible] = useState(false);
  const [targetDiaryId, setTargetDiaryId] = useState<number | string | null>(null);
  const [selectedPlanetIds, setSelectedPlanetIds] = useState<number[]>([]);

  useEffect(() => {
    if (planets.length === 0) {
      setCurrentIndex(0);
      return;
    }
    setCurrentIndex((prev) => Math.min(prev, planets.length - 1));
  }, [planets.length]);

  // 2. 데이터 변환 유틸리티
  const toDiaryData = (m: any): DiaryData => ({
    id: m.id,
    date: m.created_at ?? m.createdAt ?? new Date().toISOString(),
    content: m.content ?? "",
    emotion: m.emotion != null ? Number(m.emotion) : 0,
    isFavorite: !!(m.is_core || m.isCore),
    diaryImage: m.photo_url ? { uri: m.photo_url } : null,
    from: m.from_nickname,
  });

  const fetchHomeData = useCallback(async () => {
    try {
      setIsLoading(true);
      const today = getTodayKST();

      // 행성 목록과 오늘의 구슬 병렬 호출
      const [planetRes, diaryRes] = await Promise.all([
        api.get("/planet/getMyPlanets"),
        api.get(`/memory/showDateMemory/${today}`), // 오늘의 기억 구슬 백엔드 연결
      ]);

      // 행성 데이터 매핑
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

      // 구슬 데이터 매핑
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

  // 3. 즐겨찾기 연동 핸들러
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

  // 4. 삭제 연동 핸들러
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

  const handleAddPlanetFromDiaryPopup = async (diaryId: number | string) => {
    setDiaryModalOpen(false);
    setSelectedDiary(null);

    setTargetDiaryId(diaryId);

    try {
      // 1) 내 행성 목록
      const planetRes = await api.get("/planet/getMyPlanets");
      const pList = Array.isArray(planetRes.data)
        ? planetRes.data
        : planetRes.data?.planets ?? [];

      const planetIds: number[] = pList
        .map((p: any) => Number(p.id))
        .filter((id: number) => !Number.isNaN(id));

      // 2) 각 행성의 memory 목록 조회 (병렬)
      const results = await Promise.all(
        planetIds.map(async (pid) => {
          try {
            const res = await api.get(`/planet/getEachPlanet/${pid}`);
            const memories = res.data?.memories ?? [];
            const has = memories.some((m: any) => String(m.id) === String(diaryId));
            return has ? pid : null;
          } catch {
            return null;
          }
        })
      );

      // 3) 체크해야 할 행성 ids 세팅
      const checked = results.filter((x): x is number => x != null);
      setSelectedPlanetIds(checked);

      requestAnimationFrame(() => setPlanetSheetVisible(true));
      return;
    } catch (e) {
      setSelectedPlanetIds([]);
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

  // 5. 행성에 구슬 추가 핸들러 (새로 추가)
  const handleAddPlanet = (diaryId: number | string) => {
    console.log(`${diaryId}번 구슬을 행성에 추가하는 로직 실행`);
    // 행성 선택 모달화면으로 넘어가도록 
  };

  const prevPlanet = () =>
    currentIndex > 0 && setCurrentIndex(currentIndex - 1);

  const nextPlanet = () =>
    currentIndex < planets.length - 1 && setCurrentIndex(currentIndex + 1);

  const handleBubblePress = (diary: DiaryData) => {
    setSelectedDiary(diary);
    setDiaryModalOpen(true);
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

            <View className="flex-row items-center w-full px-4">
              <TouchableOpacity
                onPress={prevPlanet}
                disabled={currentIndex === 0}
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

              <View style={{ flex: 1, alignItems: "center" }}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() =>
                    navigation.navigate("PlanetDetail", {
                      planetId: currentPlanet.id,
                      typeId: currentPlanet.typeId ?? 1,
                      planetName: currentPlanet.name,
                      isCore: !!currentPlanet.isCore,
                      planetImage: currentPlanet.design.source,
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
                      source={currentPlanet.design.source}
                      style={{
                        // 기준 크기에 scale 값을 곱함
                        width:
                          PLANET_SIZE * (currentPlanet.design.sizeScale || 1),
                        height:
                          PLANET_SIZE * (currentPlanet.design.sizeScale || 1),
                      }}
                      resizeMode="contain"
                    />
                  </View>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={nextPlanet}
                disabled={currentIndex === planets.length - 1}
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

      <DiaryPopup
        isVisible={diaryModalOpen}
        onClose={() => setDiaryModalOpen(false)}
        data={selectedDiary}
        onDelete={handleDeleteDiary}
        onFavorite={handleToggleFavorite}
        onSend={handleSendDiary}
        onAddPlanet={handleAddPlanetFromDiaryPopup}
      />

      <PlanetPickerSheet
        visible={planetSheetVisible}
        onClose={() => setPlanetSheetVisible(false)}
        selectedPlanetIds={selectedPlanetIds}
        onTogglePlanet={togglePlanetSelect}
        title="기억 섬에 추가하기"
        confirmText="선택"
        onSubmit={async (ids) => {
          if (!targetDiaryId) return;

          await Promise.all(
            ids.map((planetId) =>
              api.post("/planet/addMemoryToPlanet", {
                planet_id: planetId,
                memory_id: targetDiaryId,
              })
            )
          );

          setTargetDiaryId(null);
          setPlanetSheetVisible(false);
        }}
      />
    </SafeAreaView>
  );
}