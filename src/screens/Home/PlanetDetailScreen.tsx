import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
  Dimensions,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

// 테스트 데이터: 19개
const TEST_BUBBLES = Array.from({ length: 13 }, (_, i) => ({ id: i }));

// 데이터를 n개씩 묶어주는 함수 (컴포넌트 외부 선언으로 안정성 확보)
const chunkArray = (arr: any[], size: number) => {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );
};

export default function PlanetDetailScreen({ route, navigation }: Props) {
  const { planetName, planetId } = route.params;

  // 1. 데이터를 5개 단위로 묶기
  const actualRows = chunkArray(TEST_BUBBLES, 5);

  // 2. 최소 4줄 보장 로직 추가
  // 실제 데이터 줄이 4줄보다 적으면, 차이만큼 빈 배열([])을 추가합니다.
  const displayRows = [...actualRows];
  while (displayRows.length < 4) {
    displayRows.push([]); 
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* 1. 헤더 (기존 코드 유지) */}
      <View className="w-full flex-row justify-between items-center px-6 py-4 relative">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={require("@/src/assets/img/go_back.png")}
            style={{ width: 37, height: 37 }}
          />
        </TouchableOpacity>
        <View pointerEvents="none" className="absolute left-0 right-0 items-center justify-center">
          <Text className="text-[18px] font-bold">
            <Text className="text-[#A29AE8]">{planetName}</Text>
            <Text className="text-[#4A5086]"> 행성</Text>
          </Text>
        </View>
        <View className="flex-row items-center gap-x-3">
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("PlanetAddModal", {
                isEdit: true,
                planetId: planetId,
                currentName: planetName,
                currentImageId: 2,
              })
            }
          >
            <Image
              source={require("@/src/assets/img/edit.png")}
              style={{ width: 24, height: 24 }}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => {}}>
            <Image
              source={require("@/src/assets/img/trash.png")}
              style={{ width: 25, height: 25 }}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. 행성 이미지 영역 (기존 코드 유지) */}
      <View className="flex-1 items-center justify-center">
        <Image
          source={require("@/src/assets/img/행성5.png")}
          style={{ width: 281, height: 211 }}
          resizeMode="contain"
        />
      </View>

      {/* 3. 하단 구슬 박스 영역 */}
      <View className="w-full bg-[#E6E8F0]" style={{ height: 450 }}>
        <Image
          source={require("@/src/assets/img/starball.png")}
          resizeMode="cover"
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
          }}
        />

        <FlatList
          data={displayRows} // 최소 4줄이 적용된 데이터 사용
          keyExtractor={(_, index) => `row-${index}`}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: rowItems }) => (
            <View style={styles.whiteRowBox}>
              {/* 항상 5개의 칸을 생성 */}
              {[0, 1, 2, 3, 4].map((index) => {
                const bubble = rowItems[index];
                return (
                  <View key={`slot-${index}`} style={styles.bubbleSlot}>
                    {bubble ? (
                      <Image
                        source={require("@/src/assets/img/슬픔.png")}
                        style={styles.bubbleImage}
                        resizeMode="contain"
                      />
                    ) : (
                      // 데이터가 없는 칸(빈 줄 포함)은 빈 슬롯 유지
                      <View style={styles.emptySlot} />
                    )}
                  </View>
                );
              })}
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 24,
    paddingVertical: 30,
    paddingBottom: 40,
  },
  whiteRowBox: {
    backgroundColor: "white",
    borderRadius: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 16,
    height: 81,
  },
  bubbleSlot: {
    width: 55,
    height: 55,
    alignItems: "center",
    justifyContent: "center",
  },
  bubbleImage: {
    width: "100%",
    height: "100%",
  },
  emptySlot: {
    width: 45,
    height: 45,
  },
});
