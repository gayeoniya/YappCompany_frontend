import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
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
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated"; // ✅ Reanimated 사용

import BubbleBox from "@/src/components/ui/BubbleBox";
import CustomHeader from "@/src/components/ui/CustomHeader";
import DiaryPopup, { DiaryData } from "@/src/components/ui/DiaryPopup";

import {
  BellIcon,
  LogoIcon,
  PlusPlanetIcon,
  LeftArrowIcon,
  RightArrowIcon,
} from "@/src/components/icons";

import { getBubbleImage } from "@/src/constants/bubble";
import { RootStackParamList } from "@/src/navigation/types";

// ✅ 커스텀 훅 & 컴포넌트
import AddPlanetModal from "@/src/components/ui/AddPlanetModal";
import MemoryActionManager from "@/src/components/common/MemoryActionManager";
import { useMemoryActions } from "@/src/hooks/useMemoryActions";
import { useHomeData } from "@/src/hooks/useHomeData";

type Props = NativeStackScreenProps<RootStackParamList, "Main">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// 그라데이션 관련 상수
const EDGE_W = 30;
const MID_ALPHA = 0.32;
const R = 81 / 2;

export default function HomeScreen() {
  const navigation = useNavigation<Props["navigation"]>();
  const planetListRef = useRef<FlatList<any>>(null);

  // ✅ 1. 데이터 관리자
  const { planets, diaries, isLoading, refresh, updateFavoriteLocally } =
    useHomeData();

  // ✅ 2. 액션 관리자
  const memoryActions = useMemoryActions(refresh);

  // --- [UI 상태] ---
  const [isAddPlanetOpen, setIsAddPlanetOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [selectedDiary, setSelectedDiary] = useState<DiaryData | null>(null);

  // ✅ 3. Reanimated: 둥둥 떠다니는 애니메이션 (Hang Time 효과 적용)
  const floatY = useSharedValue(0);

  useEffect(() => {
    // 베지어 곡선으로 상하단에서 끈적하게 머무는 느낌 구현
    // (0.37, 0, 0.63, 1) -> Sine보다 끝부분 감속이 더 뚜렷함
    const hangTimeEasing = Easing.bezier(0.37, 0, 0.63, 1);

    floatY.value = withRepeat(
      withSequence(
        // 위로 18px 이동 (기존 8px -> 18px로 폭 증가)
        withTiming(-18, { duration: 2200, easing: hangTimeEasing }),
        // 아래로 18px 이동
        withTiming(18, { duration: 2200, easing: hangTimeEasing })
      ),
      -1, // 무한 반복
      true // reverse (왔다 갔다)
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  // ✅ 4. 화면 포커스 감지 (데이터 갱신)
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  // 행성 목록 변경 시 인덱스 안전장치
  useEffect(() => {
    if (planets.length === 0) {
      setCurrentIndex(0);
    } else if (currentIndex >= planets.length) {
      setCurrentIndex(planets.length - 1);
    }
  }, [planets.length]);

  const currentPlanet = planets[currentIndex];

  // ✅ 화살표 이동 핸들러
  const handleScrollTo = (index: number) => {
    if (index < 0 || index >= planets.length) return;
    setCurrentIndex(index); // 상태 즉시 반영 (UI 반응성 향상)
    planetListRef.current?.scrollToIndex({ index, animated: true });
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-white">
      <CustomHeader
        left={
          <View className="ml-1">
            <BellIcon />
          </View>
        }
        onLeftPress={() => navigation.navigate("Alarm")}
        title={<LogoIcon size={75} />}
        right={<PlusPlanetIcon />}
        onRightPress={() => setIsAddPlanetOpen(true)}
      />

      {/* --- 행성 캐러셀 영역 --- */}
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

            {/* ✅ 반응형 높이 설정 (화면 높이의 55% 차지) */}
            <View className="w-full h-[60%] justify-center">
              <FlatList
                ref={planetListRef}
                data={planets}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => String(item.id)}
                // getItemLayout은 FlatList 최적화에 필수
                getItemLayout={(_, index) => ({
                  length: SCREEN_WIDTH,
                  offset: SCREEN_WIDTH * index,
                  index,
                })}
                onMomentumScrollEnd={(e) => {
                  const x = e.nativeEvent.contentOffset.x;
                  const nextIndex = Math.round(x / SCREEN_WIDTH);
                  setCurrentIndex(nextIndex);
                }}
                renderItem={({ item }) => (
                  <View
                    className="items-center justify-center"
                    style={{ width: SCREEN_WIDTH, height: "100%" }}
                  >
                    <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() =>
                        navigation.navigate("PlanetDetail", {
                          planetId: item.id,
                          typeId: item.typeId ?? 1,
                          planetName: item.name,
                          isCore: !!item.isCore,
                          planetImage: item.design.source,
                        })
                      }
                      style={{
                        flex: 1,
                        width: "100%",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {/* ✅ Reanimated View 적용 */}
                      <Animated.View style={animatedStyle} className="mt-2">
                        <Image
                          resizeMode="contain"
                          source={item.design.source}
                          // 이미지 크기를 부모의 92%까지 키움 (화살표와 높이 밸런스 맞춤)
                          className="h-full aspect-square"
                          style={{
                            transform: [{ scale: item.design.sizeScale || 1 }],
                          }}
                        />
                      </Animated.View>
                    </TouchableOpacity>
                  </View>
                )}
              />

              {/* 왼쪽 화살표 */}
              <TouchableOpacity
                onPress={() => handleScrollTo(currentIndex - 1)}
                disabled={currentIndex === 0}
                className="absolute left-4 top-1/2 -mt-6 p-2"
              >
                <LeftArrowIcon
                  size={32}
                  color={currentIndex === 0 ? "#D1D1D1" : "#4A5086"}
                />
              </TouchableOpacity>

              {/* 오른쪽 화살표 */}
              <TouchableOpacity
                onPress={() => handleScrollTo(currentIndex + 1)}
                disabled={currentIndex === planets.length - 1}
                className="absolute right-4 top-1/2 -mt-6 p-2"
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

      {/* --- 하단 구슬 리스트 --- */}
      <View className="w-full px-6 pb-10">
        <Text
          allowFontScaling={false}
          className="font-bold text-lg mb-4 ml-6 text-gray-700"
        >
          오늘의 기억 구슬들
        </Text>

        <BubbleBox className="bg-[#E9E9FA] overflow-hidden min-h-[81px] py-0.5 relative">
          {isLoading ? (
            <ActivityIndicator color="#A29AE8" className="mt-2.5" />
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
                      className="mr-3"
                    >
                      <Image
                        source={getBubbleImage(item.emotion)}
                        className="w-[55px] h-[55px]"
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

              {/* 그라데이션 오버레이 (왼쪽) */}
              <View
                pointerEvents="none"
                className="absolute left-0 top-0 bottom-0 overflow-hidden"
                style={{
                  width: EDGE_W,
                  borderTopLeftRadius: R,
                  borderBottomLeftRadius: R,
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

              {/* 그라데이션 오버레이 (오른쪽) */}
              <View
                pointerEvents="none"
                className="absolute right-0 top-0 bottom-0 overflow-hidden"
                style={{
                  width: EDGE_W,
                  borderTopRightRadius: R,
                  borderBottomRightRadius: R,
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

      {/* --- 일기 상세 팝업 --- */}
      <DiaryPopup
        isVisible={diaryModalOpen}
        onClose={() => setDiaryModalOpen(false)}
        data={selectedDiary}
        onDelete={(id) => {
          setDiaryModalOpen(false);
          memoryActions.actions.openDelete(id);
        }}
        onFavorite={(id) => {
          memoryActions.actions.toggleFavorite(id);
          updateFavoriteLocally(id);
          setSelectedDiary((prev) =>
            prev ? { ...prev, isFavorite: !prev.isFavorite } : null
          );
        }}
        onSend={(id) => {
          setDiaryModalOpen(false);
          memoryActions.actions.openShare(id);
        }}
        onAddPlanet={(id) => {
          setDiaryModalOpen(false);
          memoryActions.actions.openAddToPlanet(id);
        }}
      />

      {/* ✅ 모달 관리자 & 행성 추가 모달 (수정된 규격 반영) */}
      <MemoryActionManager
        state={memoryActions.state}
        actions={memoryActions.actions}
        setters={memoryActions.setters}
      />

      <AddPlanetModal
        visible={isAddPlanetOpen}
        onClose={() => setIsAddPlanetOpen(false)}
        onSuccess={() => refresh()} // 성공 시 목록 갱신
      />
    </SafeAreaView>
  );
}
