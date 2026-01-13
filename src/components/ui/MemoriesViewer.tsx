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
import { Ionicons } from "@expo/vector-icons"; // 아이콘 사용
import MemoCard from "@/src/components/ui/MemoCard";
import { getBubbleImage } from "@/src/constants/bubble";

// ------------------------------------------------------------------
// 1. 타입 정의
// ------------------------------------------------------------------
export interface MemoryData {
  id: number;
  emotion: number; // 0 ~ 27
  content: string;
  photo_url?: string;
  created_at: string; // ISO String
}

interface MemoriesViewerProps {
  memories: MemoryData[]; // 기억 리스트
  initialIndex?: number; // 시작 인덱스
  onIndexChange?: (index: number) => void; // 인덱스 변경 시 콜백
}

// ------------------------------------------------------------------
// 2. 상수 설정
// ------------------------------------------------------------------
const ITEM_SIZE = 60; // 구슬 영역 크기 (터치 영역 포함)
const BUBBLE_SIZE = 50; // 실제 구슬 이미지 크기

export default function MemoriesViewer({
  memories = [],
  initialIndex = 0,
  onIndexChange,
}: MemoriesViewerProps) {
  // ----------------------------------------------------------------
  // 3. State & Ref
  // ----------------------------------------------------------------
  const [containerWidth, setContainerWidth] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  // 화살표 애니메이션 (위아래 둥둥)
  const arrowAnim = useRef(new Animated.Value(0)).current;

  // Spacer용 ID 상수 (숫자형)
  const SPACER_LEFT_ID = -1;
  const SPACER_RIGHT_ID = -2;

  // ----------------------------------------------------------------
  // 4. 데이터 준비
  // ----------------------------------------------------------------
  const dataWithSpacers = useMemo(() => {
    if (!memories || memories.length === 0) return [];
    return [{ id: SPACER_LEFT_ID }, ...memories, { id: SPACER_RIGHT_ID }];
  }, [memories]);

  // 데이터 없음 처리
  if (!memories || memories.length === 0) {
    return (
      <View className="flex-1 justify-center items-center p-4">
        <Text className="text-gray-400 font-medium">
          저장된 기억이 없습니다.
        </Text>
      </View>
    );
  }

  // ----------------------------------------------------------------
  // 5. Effects (스크롤 & 애니메이션)
  // ----------------------------------------------------------------
  // 초기 인덱스 이동
  useEffect(() => {
    if (
      flatListRef.current &&
      initialIndex >= 0 &&
      containerWidth > 0 &&
      memories.length > 0
    ) {
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({
          offset: initialIndex * ITEM_SIZE,
          animated: false,
        });
      }, 100);
    }
  }, [initialIndex, containerWidth, memories]);

  // 인덱스 변경 알림
  useEffect(() => {
    if (onIndexChange) {
      onIndexChange(activeIndex);
    }
  }, [activeIndex, onIndexChange]);

  // 화살표 둥둥 애니메이션 (Loop)
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(arrowAnim, {
          toValue: -5, // 위로 5px
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(arrowAnim, {
          toValue: 0, // 원위치
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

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

  const activeMemory = memories[activeIndex] || memories[0];

  // ----------------------------------------------------------------
  // 6. 렌더링 (구슬 아이템)
  // ----------------------------------------------------------------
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
          style={{
            transform: [{ scale }, { translateY }],
            opacity,
          }}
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

  // ----------------------------------------------------------------
  // 7. 메인 구조
  // ----------------------------------------------------------------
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
          hideActions={false}
          onHeartPress={() => {}}
          onPlanetPress={() => {}}
          onSendPress={() => {}}
          className="w-full max-w-[350px]"
        />
      </View>

      {/* 2) 중단: 화살표 인디케이터 (메모와 구슬 사이) */}
      <View className="items-center justify-center pt-2">
        <View className="items-center opacity-60">
          <Ionicons name="chevron-up" size={24} color="#9CA3AF" />
        </View>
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
          />
        )}
      </View>
    </View>
  );
}
