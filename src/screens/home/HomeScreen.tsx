import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Easing,
  FlatList,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  useFocusEffect,
  useNavigation,
  useRoute,
  RouteProp,
} from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

import AlarmModal from "@/src/components/ui/AlarmModal";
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
const PLANET_SIZE = SCREEN_WIDTH * 0.65;
const EDGE_W = 30;
const MID_ALPHA = 0.32;
const R = 81 / 2;

export default function HomeScreen() {
  const navigation = useNavigation<Props["navigation"]>();
  const route = useRoute<RouteProp<RootStackParamList, "Main">>(); // ✅ Route 추가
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

  // 행성 삭제 알림용
  const [deleteSuccessOpen, setDeleteSuccessOpen] = useState(false);
  const [deletedName, setDeletedName] = useState("");

  const floatAnim = useRef(new Animated.Value(-1)).current;

  // ✅ 3. 네비게이션 파라미터 감지 (행성 삭제 후 복귀 처리)
  useFocusEffect(
    useCallback(() => {
      // 행성 상세 화면에서 'deletedPlanetName'을 가지고 돌아왔다면
      if (route.params?.deletedPlanetName) {
        setDeletedName(route.params.deletedPlanetName);
        setDeleteSuccessOpen(true);
        refresh(); // 데이터 갱신

        // 파라미터 초기화 (다시 포커스될 때 알림이 또 뜨지 않도록)
        navigation.setParams({ deletedPlanetName: undefined } as any);
      }
    }, [route.params?.deletedPlanetName, refresh, navigation])
  );

  useEffect(() => {
    if (planets.length === 0) {
      setCurrentIndex(0);
      return;
    }
    setCurrentIndex((prev) => Math.min(prev, planets.length - 1));
  }, [planets.length]);

  useEffect(() => {
    if (planets.length > 0) {
      planetListRef.current?.scrollToIndex({
        index: currentIndex,
        animated: true,
      });
    }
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
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  const currentPlanet = planets[currentIndex];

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

      {/* --- 행성 캐러셀 --- */}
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

            {/* 동적 크기(SCREEN_WIDTH)를 사용하므로 style 유지 */}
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
                    className="items-center justify-center"
                    style={{ width: SCREEN_WIDTH, height: PLANET_SIZE }}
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

              {/* 왼쪽 화살표: absolute left-4 top-1/2 -mt-4 */}
              <TouchableOpacity
                onPress={() =>
                  planetListRef.current?.scrollToIndex({
                    index: currentIndex - 1,
                    animated: true,
                  })
                }
                disabled={currentIndex === 0}
                className="absolute left-4 top-1/2 -mt-4"
              >
                <LeftArrowIcon
                  size={32}
                  color={currentIndex === 0 ? "#D1D1D1" : "#4A5086"}
                />
              </TouchableOpacity>

              {/* 오른쪽 화살표: absolute right-4 top-1/2 -mt-4 */}
              <TouchableOpacity
                onPress={() =>
                  planetListRef.current?.scrollToIndex({
                    index: currentIndex + 1,
                    animated: true,
                  })
                }
                disabled={currentIndex === planets.length - 1}
                className="absolute right-4 top-1/2 -mt-4"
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
          className="font-bold text-[16px] mb-4 ml-2 text-[#333]"
        >
          오늘의 기억 구슬들
        </Text>

        {/* min-h-[81px] py-0.5 */}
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

      {/* ✅ 모달 관리자 & 행성 추가 모달 */}
      <MemoryActionManager
        state={memoryActions.state}
        actions={memoryActions.actions}
        setters={memoryActions.setters}
      />

      <AddPlanetModal
        visible={isAddPlanetOpen}
        onClose={() => setIsAddPlanetOpen(false)}
        onSuccess={() => refresh()}
      />

      {/* 행성 삭제 성공 알림 */}
      <AlarmModal
        isVisible={deleteSuccessOpen}
        onClose={() => setDeleteSuccessOpen(false)}
        onConfirm={() => setDeleteSuccessOpen(false)}
        title={
          <Text>
            <Text className="text-[#A29AE8] font-extrabold">{deletedName}</Text>{" "}
            행성이 삭제되었습니다.
          </Text>
        }
        description="행성 속 기억들은 안전하게 보관되어 있어요."
        confirmText="확인"
        hideCancel
      />
    </SafeAreaView>
  );
}
