import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
  Modal,
  Pressable,
  Dimensions,
  Platform,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

// 1. 기기 크기 대응을 위한 수치 계산
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const PLANET_IMG_WIDTH = SCREEN_WIDTH * 0.7; 
const PLANET_IMG_HEIGHT = PLANET_IMG_WIDTH * 0.75; 

const TEST_BUBBLES = Array.from({ length: 13 }, (_, i) => ({ id: i }));

const chunkArray = (arr: any[], size: number) => {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );
};

export default function PlanetDetailScreen({ route, navigation }: Props) {
  const { planetName, planetId } = route.params;
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

  const actualRows = chunkArray(TEST_BUBBLES, 5);
  const displayRows = [...actualRows];
  while (displayRows.length < 4) {
    displayRows.push([]);
  }

  const handleDeleteConfirm = () => {
    setIsDeleteModalVisible(false);
    navigation.goBack();
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* 1. 헤더 (고정 높이 대신 여백 활용) */}
      <View className="w-full flex-row justify-between items-center px-6 py-2">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-1">
          <Image
            source={require("@/src/assets/img/go_back.png")}
            style={{ width: 32, height: 32 }}
            resizeMode="contain"
          />
        </TouchableOpacity>
        
        <View className="absolute left-0 right-0 items-center -z-10">
          <Text allowFontScaling={false} className="text-[18px] font-bold">
            <Text className="text-[#A29AE8]">{planetName}</Text>
            <Text className="text-[#4A5086]"> 행성</Text>
          </Text>
        </View>

        <View className="flex-row items-center gap-x-4">
          <TouchableOpacity
            onPress={() => navigation.navigate("PlanetAddModal", { isEdit: true, planetId })}
          >
            <Image
              source={require("@/src/assets/img/edit.png")}
              style={{ width: 22, height: 22 }}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setIsDeleteModalVisible(true)}>
            <Image
              source={require("@/src/assets/img/trash.png")}
              style={{ width: 22, height: 22 }}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. 행성 이미지 영역 (화면 크기에 비례) */}
      <View className="items-center justify-center py-6">
        <Image
          source={require("@/src/assets/img/행성5.png")}
          style={{ width: PLANET_IMG_WIDTH, height: PLANET_IMG_HEIGHT }}
          resizeMode="contain"
        />
      </View>

      {/* 3. 하단 구슬 박스 영역 (남은 화면 전체 활용) */}
      <View className="flex-1 bg-[#E6E8F0] overflow-hidden">
        <Image
          source={require("@/src/assets/img/starball.png")}
          resizeMode="cover"
          style={StyleSheet.absoluteFill}
        />

        <FlatList
          data={displayRows}
          keyExtractor={(_, index) => `row-${index}`}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: rowItems }) => (
            <View style={styles.whiteRowBox}>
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
                      <View style={styles.emptySlot} />
                    )}
                  </View>
                );
              })}
            </View>
          )}
        />
      </View>

      {/* 4. 커스텀 삭제 확인 모달 */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isDeleteModalVisible}
        onRequestClose={() => setIsDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setIsDeleteModalVisible(false)} />
          <View style={styles.modalContent}>
            <Text allowFontScaling={false} style={styles.modalMessage}>
              <Text style={{ color: "#A29AE8", fontSize: 18, fontVariant: ['tabular-nums'], fontWeight: "bold" }}>{planetName}</Text>
              <Text style={{ fontSize: 18, fontWeight: "bold" }}> 행성을{"\n"}영구적으로 삭제할까요?</Text>
              {"\n\n"}
              <Text style={{ color: "#B2B2B2", fontSize: 13, fontWeight: "600" }}>
                행성 속 기억들은 삭제되지 않아요.
              </Text>
            </Text>

            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setIsDeleteModalVisible(false)}
              >
                <Text allowFontScaling={false} style={styles.cancelButtonText}>취소</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={handleDeleteConfirm}
              >
                <Text allowFontScaling={false} style={styles.deleteButtonText}>삭제</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SCREEN_WIDTH * 0.06, // 기기 너비의 6% 여백
    paddingVertical: 20,
    paddingBottom: 40,
  },
  whiteRowBox: {
    backgroundColor: "rgba(255, 255, 255, 0.45)", 
    borderRadius: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 16,
    height: 80,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  bubbleSlot: {
    width: (SCREEN_WIDTH * 0.88 - 60) / 5,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  bubbleImage: {
    width: "90%",
    height: "90%",
  },
  emptySlot: {
    width: "70%",
    height: "70%",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  modalContent: {
    width: SCREEN_WIDTH * 0.75,
    backgroundColor: "white",
    borderRadius: 20,
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  modalMessage: {
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 24,
  },
  modalButtonContainer: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#EDEDED",
  },
  deleteButton: {
    backgroundColor: "#A29AE8",
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#555",
  },
  deleteButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "bold",
  },
});