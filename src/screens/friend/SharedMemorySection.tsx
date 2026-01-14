import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";

const { width: SCREEN_W } = Dimensions.get("window");

type PageKey = "all" | "sent" | "received";

type Props<T extends { sender_ID: string }> = {
  friendName: string;
  friendId: string; // 친구 user_ID
  beads: T[];

  MarbleSlots: React.ComponentType<{
    beads: T[];
    onPressBead: (b: T) => void;
  }>;

  onPressBead: (b: T) => void;
  sidePadding?: number;
};

export default function SharedMemorySection<T extends { sender_ID: string }>({
  friendName,
  friendId,
  beads,
  MarbleSlots,
  onPressBead,
  sidePadding = 29,
}: Props<T>) {
  const [page, setPage] = useState(0);
  const listRef = useRef<FlatList>(null);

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

  const CARD_W = SCREEN_W - sidePadding * 2;

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.round(x / CARD_W);
    setPage(idx);
  };

  return (
    <View style={{ paddingHorizontal: sidePadding, paddingTop: 31 }}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 13 }}>
        <Text numberOfLines={1} style={{ fontSize: 20, fontWeight: "800", color: "#A29AE8" }}>
          {friendName}
        </Text>
        <Text numberOfLines={1} style={{ fontSize: 20, fontWeight: "800", color: "#252831" }}>
          {pages[page]?.titleRight ?? "님과 나의 추억"}
        </Text>
      </View>

      {/* <View style={{
        backgroundColor: "#E6E9F0",
        borderRadius: 15,
        paddingTop: 10,
        paddingBottom: 16,
        position: "relative",
        }}
      > */}
        {/* Dots */}
        <View
          pointerEvents="none"
          style={{
            flexDirection: "row",
            justifyContent: "center",
            marginBottom: 8,
            gap: 6,
          }}
        >
          {pages.map((_, i) => (
            <View
              key={i}
              style={{
                width: i === page ? 14 : 6,
                height: 6,
                borderRadius: 99,
                backgroundColor: i === page ? "#A29AE8" : "#D1D5DB",
              }}
            />
          ))}
        </View>

        {/* Slides */}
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
          //contentContainerStyle={{ paddingTop: 18 }}
          renderItem={({ item }) => (
            <View style={{ width: CARD_W, paddingHorizontal: 16 }}>
              {item.data.length > 0 ? (
                <MarbleSlots beads={item.data} onPressBead={onPressBead} />
              ) : (
                <View
                  style={{
                    backgroundColor: "#F3F4F6",
                    borderRadius: 15,
                    paddingVertical: 36,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 14, fontWeight: "700", color: "#9CA3AF" }}>
                    {item.emptyText}
                  </Text>
                </View>
              )}
            </View>
          )}
        />
      </View>    
    //</View>
  );
}
