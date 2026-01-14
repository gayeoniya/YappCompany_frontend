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
} from "react-native-reanimated";

import BubbleBox from "@/src/components/ui/BubbleBox";
import CustomHeader from "@/src/components/ui/CustomHeader";
// ✅ 변경: DiaryPopup -> MemoPopup (MemoData 타입도 여기서 가져옴)
import MemoPopup, { MemoData } from "@/src/components/ui/MemoPopup";

import {
  BellIcon,
  LogoIcon,
  PlusPlanetIcon,
  LeftArrowIcon,
  RightArrowIcon,
} from "@/src/components/icons";

import { getBubbleImage } from "@/src/constants/bubble";
import { RootStackParamList } from "@/src/navigation/types";

import AddPlanetModal from "@/src/components/ui/AddPlanetModal";
// ❌ 삭제: useMemoryActions, MemoryActionManager (팝업이 스스로 처리함)
import { useHomeData } from "@/src/hooks/useHomeData";

type Props = NativeStackScreenProps<RootStackParamList, "Main">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const EDGE_W = 30;
const MID_ALPHA = 0.32;
const R = 81 / 2;

export default function HomeScreen() {
  const navigation = useNavigation<Props["navigation"]>();
  const planetListRef = useRef<FlatList<any>>(null);

  // ✅ 1. 데이터 관리자
  const { planets, diaries, isLoading, refresh } = useHomeData();

  // --- [UI 상태] ---
  const [isAddPlanetOpen, setIsAddPlanetOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // ✅ 팝업 상태 관리 (타입을 MemoData로 변경)
  const [memoPopupOpen, setMemoPopupOpen] = useState(false);
  const [selectedMemo, setSelectedMemo] = useState<MemoData | null>(null);

  // ✅ 2. Reanimated: 둥둥 떠다니는 애니메이션
  const floatY = useSharedValue(0);

  useEffect(() => {
    const hangTimeEasing = Easing.bezier(0.37, 0, 0.63, 1);
    floatY.value = withRepeat(
      withSequence(
        withTiming(-18, { duration: 2200, easing: hangTimeEasing }),
        withTiming(18, { duration: 2200, easing: hangTimeEasing })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  // ✅ 3. 화면 포커스 시 데이터 갱신
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  useEffect(() => {
    if (planets.length === 0) {
      setCurrentIndex(0);
    } else if (currentIndex >= planets.length) {
      setCurrentIndex(planets.length - 1);
    }
  }, [planets.length]);

  const currentPlanet = planets[currentIndex];

  const handleScrollTo = (index: number) => {
    if (index < 0 || index >= planets.length) return;
    setCurrentIndex(index);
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

            <View className="w-full h-[55%] justify-center">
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
                      <Animated.View style={animatedStyle} className="mt-10">
                        <Image
                          resizeMode="contain"
                          source={item.design.source}
                          className="h-[92%] aspect-square"
                          style={{
                            transform: [{ scale: item.design.sizeScale || 1 }],
                          }}
                        />
                      </Animated.View>
                    </TouchableOpacity>
                  </View>
                )}
              />

              {/* 화살표 버튼들 */}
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
                        // ✅ 데이터 타입 변환 필요 시 여기서 처리 (현재는 호환됨)
                        setSelectedMemo(item as MemoData);
                        setMemoPopupOpen(true);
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

              {/* 그라데이션 오버레이들 */}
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

      {/* ✅ MemoPopup: 이제 팝업이 스스로 모든 액션을 처리합니다. */}
      {/* onUpdate: 팝업에서 삭제/수정 등 변경사항이 생기면 목록을 새로고침 */}
      <MemoPopup
        isVisible={memoPopupOpen}
        onClose={() => setMemoPopupOpen(false)}
        data={selectedMemo}
        onUpdate={refresh}
      />

      <AddPlanetModal
        visible={isAddPlanetOpen}
        onClose={() => setIsAddPlanetOpen(false)}
        onSuccess={() => refresh()}
      />
    </SafeAreaView>
  );
}
