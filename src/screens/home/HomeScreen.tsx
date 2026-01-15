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
  RefreshControl,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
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
import AddPlanetModal from "@/src/components/ui/AddPlanetModal";
import {
  BellIcon,
  LogoIcon,
  PlusPlanetIcon,
  LeftArrowIcon,
  RightArrowIcon,
} from "@/src/components/icons";

import { getBubbleImage } from "@/src/constants/bubble";
import { useHomeData, HomeMemory } from "@/src/hooks/useHomeData";
import { RootStackParamList } from "@/src/navigation/types";

// ✅ MemoPopup 관련 import 모두 제거함!

type Props = NativeStackScreenProps<RootStackParamList, "Main">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function HomeScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const planetListRef = useRef<FlatList<any>>(null);

  // 1. 데이터 관리자
  const { planets, bubbles, isLoading, refresh } = useHomeData();

  // --- [UI 상태] ---
  const [isAddPlanetOpen, setIsAddPlanetOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  // 2. Reanimated: 둥둥 떠다니는 애니메이션
  const floatY = useSharedValue(0);

  useEffect(() => {
    const hangTimeEasing = Easing.bezier(0.37, 0, 0.63, 1);
    floatY.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 2200, easing: hangTimeEasing }),
        withTiming(8, { duration: 2200, easing: hangTimeEasing })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  // 3. 화면 포커스 시 데이터 갱신
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  // 당겨서 새로고침
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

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

  // ✅ 4. 구슬 클릭 핸들러 (타입을 HomeMemory로 수정)
  const handleBubblePress = (memo: HomeMemory) => {
    // 현지 시간(한국) 기준으로 날짜 객체 생성
    const dateObj = new Date(memo.date);

    // 'ko-KR' 로케일을 사용하여 YYYY-MM-DD 형식 추출
    // 년, 월, 일을 2자리 숫자로 강제하여 포맷팅
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const day = String(dateObj.getDate()).padStart(2, "0");

    const targetDate = `${year}-${month}-${day}`;

    navigation.navigate("DailyMemory", {
      date: targetDate,
      memoryId: memo.id,
    });
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <CustomHeader
        left={
          <View className="ml-1">
            <TouchableOpacity onPress={() => navigation.navigate("Alarm")}>
              <BellIcon />
            </TouchableOpacity>
          </View>
        }
        title={<LogoIcon size={75} />}
        right={<PlusPlanetIcon />}
        onRightPress={() => setIsAddPlanetOpen(true)}
      />

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* --- 행성 캐러셀 영역 --- */}
        <View className="h-[420px] items-center justify-center mt-4">
          {currentPlanet ? (
            <>
              <Text
                allowFontScaling={false}
                className="text-[24px] font-extrabold mb-6"
              >
                <Text className="text-[#A29AE8]">{currentPlanet.name}</Text>
                <Text className="text-[#4A5086]"> 행성</Text>
              </Text>

              <View className="w-full h-[300px] justify-center">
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
                        <Animated.View style={animatedStyle} className="mt-2">
                          <Image
                            resizeMode="contain"
                            source={item.design.source}
                            className="h-[102%] aspect-square"
                            style={{
                              transform: [
                                { scale: item.design.sizeScale || 1 },
                              ],
                            }}
                          />
                        </Animated.View>
                      </TouchableOpacity>
                    </View>
                  )}
                />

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
            <View className="flex-1 justify-center items-center">
              <Text className="text-gray-400">등록된 행성이 없습니다.</Text>
            </View>
          )}
        </View>

        {/* --- 하단 구슬 리스트 --- */}
        <View className="w-full px-6 pb-10 mt-2">
          <Text
            allowFontScaling={false}
            className="font-bold text-lg mb-4 ml-6 text-gray-700"
          >
            오늘의 기억 구슬들
          </Text>

          <BubbleBox className="bg-[#E9E9FA] overflow-hidden min-h-[81px] py-0.5 relative rounded-2xl">
            {isLoading ? (
              <View className="flex-1 justify-center items-center py-4">
                <ActivityIndicator color="#A29AE8" size="small" />
              </View>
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
                {bubbles.length > 0 ? (
                  bubbles.map((item) => (
                    <TouchableOpacity
                      key={String(item.id)}
                      onPress={() => handleBubblePress(item)}
                      activeOpacity={0.7}
                      className="mr-0"
                    >
                      <Image
                        source={getBubbleImage(item.emotion)}
                        className="w-[65px] h-[65px]"
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text className="text-gray-400 ml-2 font-medium">
                    오늘 수집한 기억 구슬이 없어요.
                  </Text>
                )}
              </ScrollView>
            )}
          </BubbleBox>
        </View>
      </ScrollView>

      {/* 행성 추가 모달 */}
      <AddPlanetModal
        visible={isAddPlanetOpen}
        onClose={() => setIsAddPlanetOpen(false)}
        onSuccess={() => refresh()}
      />
    </SafeAreaView>
  );
}
