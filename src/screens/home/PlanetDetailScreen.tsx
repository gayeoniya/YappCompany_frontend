import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  ImageBackground,
  Text,
  TouchableOpacity,
  View,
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

// ✅ 리팩토링된 모듈 Import
import MemoryActionManager from "@/src/components/common/MemoryActionManager";
import { useMemoryActions } from "@/src/hooks/useMemoryActions";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { Ionicons } from "@expo/vector-icons";

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PLANET_IMG_HEIGHT = 200;

// 구슬 슬롯 너비 계산 (화면 너비의 88%에서 패딩 제외하고 5등분)
const SLOT_WIDTH = (SCREEN_WIDTH * 0.88 - 60) / 5;

const chunkArray = (arr: any[], size: number) =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );

const toDiaryData = (m: any): DiaryData => ({
  id: m.id,
  date: m.created_at ?? m.createdAt ?? new Date().toISOString(),
  content: m.content ?? "",
  emotion: m.emotion != null ? Number(m.emotion) : 0,
  isFavorite: !!(m.is_core || m.isCore),
  diaryImage: m.photo_url ? { uri: m.photo_url } : null,
  from: m.from_nickname,
});

export default function PlanetDetailScreen({ route, navigation }: Props) {
  const {
    planetId,
    typeId = 1,
    planetName = "core",
    isCore: isCoreParam,
  } = route.params;

  const isCore = !!isCoreParam;
  const planetDesign = getPlanetDesign(typeId);

  // --- [로컬 상태] ---
  const [currentPlanetName, setCurrentPlanetName] =
    useState<string>(planetName);
  const [currentTypeId, setCurrentTypeId] = useState<number>(typeId);
  const [bubbles, setBubbles] = useState<DiaryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 일기 팝업 상태
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  // 행성 삭제 모달 상태
  const [isDeletePlanetModalOpen, setIsDeletePlanetModalOpen] = useState(false);

  // --- [데이터 로드] ---
  const fetchDiaries = useCallback(async () => {
    try {
      setIsLoading(true);
      if (isCore) {
        const res = await api.get("/memory/getCoreMemory");
        const list = Array.isArray(res.data) ? res.data : res.data?.data ?? [];
        setBubbles(list.map(toDiaryData));
        return;
      }

      const [planetRes, coreRes] = await Promise.all([
        api.get(`/planet/getEachPlanet/${planetId}`),
        api.get("/memory/getCoreMemory"),
      ]);

      if (planetRes.data) {
        if (planetRes.data.name) setCurrentPlanetName(planetRes.data.name);
        if (planetRes.data.image) setCurrentTypeId(planetRes.data.image);
      }

      const coreList = Array.isArray(coreRes.data)
        ? coreRes.data
        : coreRes.data?.data ?? [];
      const coreIdSet = new Set(coreList.map((m: any) => String(m.id)));
      const memories = planetRes.data?.memories ?? [];

      const mapped = (Array.isArray(memories) ? memories : []).map((m: any) => {
        const d = toDiaryData(m);
        return { ...d, isFavorite: coreIdSet.has(String(d.id)) };
      });

      setBubbles(mapped);
    } finally {
      setIsLoading(false);
    }
  }, [isCore, planetId]);

  // ✅ 액션 관리자 (훅) 사용
  const memoryActions = useMemoryActions(fetchDiaries);

  useFocusEffect(
    useCallback(() => {
      fetchDiaries();
    }, [fetchDiaries])
  );

  // --- [행성 삭제 로직] ---
  const handleDeletePlanet = async () => {
    Alert.alert("행성 삭제", "정말로 이 행성을 삭제하시겠습니까?", [
      { text: "취소", style: "cancel" },
      {
        text: "삭제",
        style: "destructive",
        onPress: performDelete, // 실제 삭제 로직 실행
      },
    ]);
  };
  const performDelete = async () => {
    try {
      // 여기에 API 삭제 요청 로직이 들어갑니다.
      const planetNameToDelete = currentPlanetName;
      try {
        await api.delete(`/planet/delete/${planetId}`);
        navigation.goBack();
      } catch (error) {
        console.error(error);
      }

      console.log("행성 삭제 성공");

      // 삭제 성공 후 알림 모달 띄우기
      Alert.alert("삭제 완료", "행성이 성공적으로 삭제되었습니다.", [
        {
          text: "확인",
          onPress: () => {
            // 3. 확인 누르면 홈으로 이동
            // popToTop()은 스택을 다 비우고 첫 화면(홈)으로 돌아갑니다.
            navigation.popToTop();
            // 또는 navigation.navigate('Home');
          },
        },
      ]);
    } catch (error) {
      Alert.alert("오류", "삭제 중 문제가 발생했습니다.");
      console.error(error);
    }
  };

  const actualRows = chunkArray(bubbles, 5);
  const displayRows = [...actualRows];
  while (displayRows.length < 4) displayRows.push([]);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* Header */}
      <CustomHeader
        left={<LeftArrowIcon size={24} />}
        onLeftPress={() => navigation.goBack()}
        title={
          <View className="flex-row ">
            <Text className="text-2xl text-[#A29AE8] font-bold">
              {currentPlanetName}
            </Text>
            <Text className="text-2xl text-[#4A5086] font-bold"> 행성</Text>
          </View>
        }
        right={
          <View className="flex-row gap-1">
            <Ionicons name="trash-outline" size={24} color="#4A5086" />
          </View>
        }
        onRightPress={handleDeletePlanet}
      />
      <View className="w-full flex-row justify-between items-center px-6 py-2">
        <View className="flex-row items-center gap-x-4">
          {!isCore && (
            <>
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
              <TouchableOpacity
                onPress={() => setIsDeletePlanetModalOpen(true)}
              >
                <TrashIcon size={24} color="#4A5086" />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      {/* Planet Image Area */}
      <View
        className="items-center justify-center py-2.5"
        style={{ height: PLANET_IMG_HEIGHT + 40 }}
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

      {/* Bubble List Area */}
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
              className="mt-[50px]"
            />
          ) : (
            <FlatList
              data={displayRows}
              keyExtractor={(_, index) => `row-${index}`}
              contentContainerStyle={{
                paddingHorizontal: SCREEN_WIDTH * 0.06,
                paddingVertical: 35,
              }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item: rowItems }) => (
                <View className="bg-white/45 rounded-[40px] flex-row justify-between items-center px-4 mb-5 h-[81px] border border-white/20">
                  {[0, 1, 2, 3, 4].map((index) => {
                    const bubble = rowItems[index];
                    return (
                      <View
                        key={`slot-${index}`}
                        className="aspect-square items-center justify-center"
                        style={{ width: SLOT_WIDTH }}
                      >
                        {bubble ? (
                          <TouchableOpacity
                            onPress={() => {
                              setSelectedDiary(bubble);
                              setDiaryModalOpen(true);
                            }}
                            onLongPress={
                              !isCore
                                ? () =>
                                    memoryActions.actions.openDelete(bubble.id)
                                : undefined
                            }
                            delayLongPress={600}
                            activeOpacity={0.7}
                          >
                            <Image
                              source={getBubbleImage(bubble.emotion)}
                              className="w-[55px] h-[55px]"
                              resizeMode="contain"
                            />
                          </TouchableOpacity>
                        ) : (
                          <View className="w-[70%] h-[70%]" />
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
        onClose={() => setDiaryModalOpen(false)}
        data={selectedDiary}
        onDelete={(id) => {
          setDiaryModalOpen(false);
          memoryActions.actions.openDelete(id);
        }}
        onFavorite={async (id) => {
          await memoryActions.actions.toggleFavorite(id);
          setBubbles((prev) =>
            prev.map((b) =>
              b.id === id ? { ...b, isFavorite: !b.isFavorite } : b
            )
          );
          setSelectedDiary((prev) =>
            prev ? { ...prev, isFavorite: !prev.isFavorite } : null
          );
          if (isCore) setBubbles((prev) => prev.filter((b) => b.id !== id));
        }}
        onSend={(id) => {
          setDiaryModalOpen(false);
          memoryActions.actions.openShare(id);
        }}
        hideDelete={isCore}
      />

      {/* 모달 관리자 */}
      <MemoryActionManager
        state={memoryActions.state}
        actions={memoryActions.actions}
        setters={memoryActions.setters}
      />

      {/* 행성 삭제 확인 모달 */}
      <AlarmModal
        isVisible={isDeletePlanetModalOpen}
        onClose={() => setIsDeletePlanetModalOpen(false)}
        onConfirm={handleDeletePlanet}
        title={
          <Text>
            <Text style={{ color: "#A29AE8" }}>{currentPlanetName} 행성</Text>을
            삭제할까요?
          </Text>
        }
        description="행성 속 기억들은 삭제되지 않아요."
        confirmText="삭제"
      />
    </SafeAreaView>
  );
}
