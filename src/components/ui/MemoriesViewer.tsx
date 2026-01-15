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

  // 기능 핸들러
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
  // 3. Effects (핵심 수정 부분)
  // ----------------------------------------------------------------

  // ✅ [수정] 진입 시 "촤르륵" 애니메이션 & 인덱스 변경 시 부드러운 이동
  useEffect(() => {
    if (flatListRef.current && containerWidth > 0 && memories.length > 0) {
      // 🚨 방어 로직: 목표가 0번(첫 번째)이라면 이미 거기에 있습니다.
      // 굳이 스크롤 명령을 예약하지 않아야, 사용자가 미리 스크롤했을 때 튕기는 현상을 막습니다.
      if (initialIndex === 0) {
        setActiveIndex(0);
        return;
      }

      // 목표가 0번이 아닐 때만 "촤르륵" 이동 예약
      const timer = setTimeout(() => {
        flatListRef.current?.scrollToOffset({
          offset: initialIndex * ITEM_SIZE,
          animated: true,
        });
        setActiveIndex(initialIndex);
      }, 800);

      return () => clearTimeout(timer);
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

  // ✅ [수정] 삭제 직후 배열 길이가 줄었을 때 안전하게 인덱스 접근
  // 예: 5개 중 마지막 삭제 -> activeIndex가 4인데 memories 길이는 4(0~3)가 됨 -> 에러 방지
  const safeIndex = Math.min(activeIndex, memories.length - 1);
  const activeMemory = memories[safeIndex] || memories[0];

  return (
    <View
      className="flex-1 w-full"
      onLayout={(e: LayoutChangeEvent) =>
        setContainerWidth(e.nativeEvent.layout.width)
      }
    >
      {/* 1) 상단: 메모 카드 */}
      <View className="flex-1 justify-center items-center px-4 pb-2">
        {/* activeMemory가 있을 때만 렌더링 */}
        {activeMemory && (
          <MemoCard
            emotion={activeMemory.emotion}
            content={activeMemory.content}
            photo_url={activeMemory.photo_url}
            created_at={activeMemory.created_at}
            isLiked={activeMemory.isFavorite}
            onHeartPress={() => onHeartPress?.(activeMemory)}
            onPlanetPress={() => onPlanetPress?.(activeMemory)}
            onSendPress={() => onSendPress?.(activeMemory)}
            onDeletePress={() => onDeletePress?.(activeMemory)}
            className="w-full max-w-[350px]"
          />
        )}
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
