import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  View,
  Text,
  Animated,
  FlatList,
  TouchableOpacity,
  Image,
  LayoutChangeEvent,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import MemoCard from "@/src/components/ui/MemoCard";
import { getBubbleImage } from "@/src/constants/bubble";

// ------------------------------------------------------------------
// 1. 타입 정의
// ------------------------------------------------------------------
export interface MemoryData {
  id: number | string;
  emotion: number;
  content: string;
  photo_url?: string;
  created_at: string;
  isFavorite?: boolean;
}

interface MemoriesViewerProps {
  memories: MemoryData[];
  initialIndex?: number;
  onIndexChange?: (index: number) => void;

  // ✅ [추가] 기능 핸들러 (클릭된 메모 데이터를 인자로 넘겨줌)
  onHeartPress?: (item: MemoryData) => void;
  onPlanetPress?: (item: MemoryData) => void;
  onSendPress?: (item: MemoryData) => void;
  onDeletePress?: (item: MemoryData) => void;
}

const ITEM_SIZE = 60;
const BUBBLE_SIZE = 50;

export default function MemoriesViewer({
  memories = [],
  initialIndex = 0,
  onIndexChange,
  onHeartPress,
  onPlanetPress,
  onSendPress,
  onDeletePress,
}: MemoriesViewerProps) {
  // ----------------------------------------------------------------
  // 2. State & Hooks
  // ----------------------------------------------------------------
  const [containerWidth, setContainerWidth] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const arrowAnim = useRef(new Animated.Value(0)).current;

  const SPACER_LEFT_ID = -1;
  const SPACER_RIGHT_ID = -2;

  const dataWithSpacers = useMemo(() => {
    if (!memories || memories.length === 0) return [];
    return [{ id: SPACER_LEFT_ID }, ...memories, { id: SPACER_RIGHT_ID }];
  }, [memories]);

  // ----------------------------------------------------------------
  // 3. Effects
  // ----------------------------------------------------------------

  // ✅ initialIndex가 바뀌거나 데이터가 로드되면 해당 위치로 이동
  useEffect(() => {
    if (
      flatListRef.current &&
      initialIndex >= 0 &&
      containerWidth > 0 &&
      memories.length > 0
    ) {
      // 약간의 지연 후 이동해야 레이아웃 계산 후 정확히 이동됨
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({
          offset: initialIndex * ITEM_SIZE,
          animated: false, // 초기 진입 시엔 애니메이션 없이 즉시 이동
        });
        setActiveIndex(initialIndex);
      }, 100);
    }
  }, [initialIndex, containerWidth, memories]);

  // 인덱스 변경 알림
  useEffect(() => {
    if (onIndexChange) {
      onIndexChange(activeIndex);
    }
  }, [activeIndex, onIndexChange]);

  // 화살표 애니메이션
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(arrowAnim, {
          toValue: -5,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(arrowAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // ----------------------------------------------------------------
  // 4. 로직 및 렌더링 함수
  // ----------------------------------------------------------------
  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    {
      useNativeDriver: true,
      listener: (event: any) => {
        const offsetX = event.nativeEvent.contentOffset.x;
        const index = Math.round(offsetX / ITEM_SIZE);

        if (index >= 0 && index < memories.length) {
          if (activeIndex !== index) {
            setActiveIndex(index);
          }
        }
      },
    }
  );

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    if (item.id === SPACER_LEFT_ID || item.id === SPACER_RIGHT_ID) {
      const spacerSize = (containerWidth - ITEM_SIZE) / 2;
      return <View style={{ width: Math.max(0, spacerSize) }} />;
    }

    const realIndex = index - 1;
    const inputRange = [
      (realIndex - 1) * ITEM_SIZE,
      realIndex * ITEM_SIZE,
      (realIndex + 1) * ITEM_SIZE,
    ];

    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.8, 1.3, 0.8],
      extrapolate: "clamp",
    });

    const translateY = scrollX.interpolate({
      inputRange,
      outputRange: [0, -15, 0],
      extrapolate: "clamp",
    });

    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0.5, 1, 0.5],
      extrapolate: "clamp",
    });

    return (
      <View
        style={{ width: ITEM_SIZE }}
        className="items-center justify-center"
      >
        <Animated.View
          style={{ transform: [{ scale }, { translateY }], opacity }}
        >
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              flatListRef.current?.scrollToOffset({
                offset: realIndex * ITEM_SIZE,
                animated: true,
              });
            }}
          >
            <Image
              source={getBubbleImage(item.emotion)}
              style={{ width: BUBBLE_SIZE, height: BUBBLE_SIZE }}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  };

  if (!memories || memories.length === 0) {
    return (
      <View
        className="flex-1 justify-center items-center p-4"
        onLayout={(e: LayoutChangeEvent) =>
          setContainerWidth(e.nativeEvent.layout.width)
        }
      >
        <Text className="text-gray-400 font-medium">
          저장된 기억이 없습니다.
        </Text>
      </View>
    );
  }

  const activeMemory = memories[activeIndex] || memories[0];

  return (
    <View
      className="flex-1 w-full"
      onLayout={(e: LayoutChangeEvent) =>
        setContainerWidth(e.nativeEvent.layout.width)
      }
    >
      {/* 1) 상단: 메모 카드 */}
      <View className="flex-1 justify-center items-center px-4 pb-2">
        <MemoCard
          emotion={activeMemory.emotion}
          content={activeMemory.content}
          photo_url={activeMemory.photo_url}
          created_at={activeMemory.created_at}
          isLiked={activeMemory.isFavorite}
          // ✅ 핸들러 연결
          onHeartPress={() => onHeartPress?.(activeMemory)}
          onPlanetPress={() => onPlanetPress?.(activeMemory)}
          onSendPress={() => onSendPress?.(activeMemory)}
          onDeletePress={() => onDeletePress?.(activeMemory)}
          className="w-full max-w-[350px]"
        />
      </View>

      {/* 2) 중단: 화살표 */}
      <View className="items-center justify-center pt-2 h-8">
        <Animated.View
          style={{
            transform: [{ translateY: arrowAnim }],
            opacity: 0.6,
          }}
        >
          <Ionicons name="chevron-up" size={24} color="#9CA3AF" />
        </Animated.View>
      </View>

      {/* 3) 하단: 구슬 리스트 */}
      <View className="h-[140px] justify-end items-center">
        {containerWidth > 0 && (
          <Animated.FlatList
            ref={flatListRef}
            data={dataWithSpacers}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={ITEM_SIZE}
            decelerationRate="fast"
            bounces={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            contentContainerStyle={{ alignItems: "center" }}
            getItemLayout={(data, index) => ({
              length: ITEM_SIZE,
              offset: ITEM_SIZE * index,
              index,
            })}
          />
        )}
      </View>
    </View>
  );
}
