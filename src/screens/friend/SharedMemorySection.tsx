import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  TouchableOpacity,
  Image,
} from "react-native";
import { getBubbleImage } from "@/src/constants/bubble";

const { width: SCREEN_W } = Dimensions.get("window");

// ✅ Bead 타입 정의 (필요한 속성만 명시)
type SharedBead = {
  id: number;
  sender_ID: string;
  emotion: number;
  [key: string]: any; // 다른 속성 허용
};

type PageKey = "all" | "sent" | "received";

type Props<T extends SharedBead> = {
  friendName: string;
  friendId: string;
  beads: T[];
  onPressBead: (b: T) => void;
};

// ✅ [이동 완료] MarbleSlots: 이제 내부에서 관리합니다.
function MarbleSlots<T extends SharedBead>({
  beads,
  onPressBead,
}: {
  beads: T[];
  onPressBead: (b: T) => void;
}) {
  // 5개씩 끊어서 행(Row) 만들기
  const rows = useMemo(() => {
    const out: T[][] = [];
    for (let i = 0; i < beads.length; i += 5) out.push(beads.slice(i, i + 5));
    return out;
  }, [beads]);

  return (
    <View className="w-full">
      {rows.map((row, rowIdx) => {
        // 빈 슬롯 채우기 (null로 채움)
        const slots: (T | null)[] = [...row];
        while (slots.length < 5) slots.push(null);

        const isLast = rowIdx === rows.length - 1;

        return (
          <View
            key={rowIdx}
            // h-[81px] -> h-20 (80px) 표준값 사용, 원한다면 h-[81px] 유지 가능
            className={`w-full h-[81px] bg-gray-200/75 border border-gray-300/80 rounded-full flex-row justify-between items-center px-4 ${
              isLast ? "mb-0" : "mb-4"
            }`}
          >
            {slots.map((b, idx) => (
              <View
                key={idx}
                className="flex-1 items-center justify-center h-full"
              >
                {b ? (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => onPressBead(b)}
                    className="w-[65px] h-[65px] items-center justify-center"
                  >
                    <Image
                      source={getBubbleImage(b.emotion)}
                      className="w-full h-full"
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                ) : (
                  // 빈 공간 유지용
                  <View className="w-12 h-12" />
                )}
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}

export default function SharedMemorySection<T extends SharedBead>({
  friendName,
  friendId,
  beads,
  onPressBead,
}: Props<T>) {
  const [page, setPage] = useState(0);
  const listRef = useRef<FlatList>(null);

  // 데이터 필터링
  const received = useMemo(
    () => beads.filter((b) => b.sender_ID === friendId),
    [beads, friendId]
  );

  const sent = useMemo(
    () => beads.filter((b) => b.sender_ID !== friendId),
    [beads, friendId]
  );

  const pages = useMemo(
    () => [
      {
        key: "all" as PageKey,
        titleRight: "님과 나의 추억",
        data: beads,
        emptyText: "주고 받은 기억 구슬이 없어요",
      },
      {
        key: "sent" as PageKey,
        titleRight: "님에게 보낸 추억",
        data: sent,
        emptyText: "친구에게 공유한 기억 구슬이 없어요",
      },
      {
        key: "received" as PageKey,
        titleRight: "님에게 받은 추억",
        data: received,
        emptyText: "친구에게 받은 기억 구슬이 없어요",
      },
    ],
    [beads, sent, received]
  );

  // 스타일링 상수 (표준 클래스 px-4 = 16px 기준)
  // sidePadding을 props로 받지 않고 내부 표준값(16~20) 사용
  const PADDING_X = 16;
  const CARD_W = SCREEN_W - PADDING_X * 2;

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.round(x / CARD_W);
    setPage(idx);
  };

  return (
    <View className="pt-8 px-4">
      {/* 타이틀 헤더 */}
      <View className="flex-row items-center mb-3 ml-4">
        <Text
          numberOfLines={1}
          className="text-2xl font-extrabold text-[#A29AE8]"
        >
          {friendName}
        </Text>
        <Text
          numberOfLines={1}
          className="text-2xl font-extrabold text-[#252831]"
        >
          {pages[page]?.titleRight ?? "님과 나의 추억"}
        </Text>
      </View>

      {/* 인디케이터 (Dots) */}
      <View
        className="flex-row justify-center mb-2 gap-1.5"
        pointerEvents="none"
      >
        {pages.map((_, i) => (
          <View
            key={i}
            className={`h-1.5 rounded-full ${
              i === page ? "w-3.5 bg-[#A29AE8]" : "w-1.5 bg-gray-300"
            }`}
          />
        ))}
      </View>

      {/* 슬라이드 영역 */}
      <FlatList
        ref={listRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_W}
        decelerationRate="fast"
        onMomentumScrollEnd={onMomentumEnd}
        data={pages}
        keyExtractor={(it) => it.key}
        renderItem={({ item }) => (
          <View style={{ width: CARD_W }} className="px-4">
            {item.data.length > 0 ? (
              <MarbleSlots beads={item.data} onPressBead={onPressBead} />
            ) : (
              <View className="w-full h-[81px] bg-gray-200/75 border border-gray-300/80 rounded-full flex-row items-center justify-center px-4">
                <Text className="text-sm font-bold text-gray-400">
                  {item.emptyText}
                </Text>
              </View>
            )}
          </View>
        )}
      />
    </View>
  );
}
