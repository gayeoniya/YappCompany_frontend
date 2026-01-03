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
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

// 테스트 데이터
const TEST_BUBBLES = Array.from({ length: 13 }, (_, i) => ({ id: i }));

// 데이터를 n개씩 묶어주는 함수
const chunkArray = (arr: any[], size: number) => {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );
};

export default function PlanetDetailScreen({ route, navigation }: Props) {
  const { planetName, planetId } = route.params;

  // 1. 모달 열림/닫힘 상태 관리
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

  // 2. 데이터 줄 묶기 및 최소 4줄 보장 로직
  const actualRows = chunkArray(TEST_BUBBLES, 5);
  const displayRows = [...actualRows];
  while (displayRows.length < 4) {
    displayRows.push([]);
  }

  // 삭제 실행 함수
  const handleDeleteConfirm = () => {
    console.log(`${planetId}번 행성 삭제 로직 실행`);
    // API 호출 등을 여기에 작성
    setIsDeleteModalVisible(false);
    navigation.goBack(); // 삭제 후 홈으로 이동
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* 1. 헤더 */}
      <View className="w-full flex-row justify-between items-center px-6 py-4 relative">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={require("@/src/assets/img/go_back.png")}
            style={{ width: 37, height: 37 }}
          />
        </TouchableOpacity>
        <View
          pointerEvents="none"
          className="absolute left-0 right-0 items-center justify-center"
        >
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
          {/* 삭제 버튼 클릭 시 모달 Open */}
          <TouchableOpacity onPress={() => setIsDeleteModalVisible(true)}>
            <Image
              source={require("@/src/assets/img/trash.png")}
              style={{ width: 25, height: 25 }}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. 행성 이미지 영역 */}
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
          {/* 바깥 배경 터치 시 닫기 */}
          <Pressable
            style={styles.modalBackground}
            onPress={() => setIsDeleteModalVisible(false)}
          />

          <View style={styles.modalContent}>
            <Text style={styles.modalMessage}>
              <Text
                style={{ color: "#A29AE8", fontSize: 18, fontWeight: "bold" }}
              >
                {planetName}
              </Text>
              <Text style={{ fontSize: 18, fontWeight: "bold" }}> 행성을</Text>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  marginVertical: 8,
                }}
              >
                {"\n영구적으로 삭제할까요?\n"}
              </Text>
              <Text
                style={{ color: "#B2B2B2", fontSize: 13, fontWeight: "bold" }}
              >
                행성 속 기억들은 삭제되지 않아요.
              </Text>
            </Text>

            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setIsDeleteModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>취소</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={handleDeleteConfirm}
              >
                <Text style={styles.deleteButtonText}>삭제</Text>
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
    paddingHorizontal: 24,
    paddingVertical: 30,
    paddingBottom: 40,
  },
  whiteRowBox: {
    backgroundColor: "rgba(255, 255, 255, 0.4)",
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
  // 모달 관련 스타일
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  modalBackground: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  modalContent: {
    width: "75%",
    backgroundColor: "white",
    borderRadius: 15,
    paddingVertical: 24,
    paddingHorizontal: 17,
    alignItems: "center",
  },
  modalMessage: {
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  modalButtonContainer: {
    flexDirection: "row",
    width: "100%",
    gap: 14,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 15,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#EDEDED",
  },
  deleteButton: {
    backgroundColor: "#A29AE8",
  },
  cancelButtonText: {
    fontSize: 13,
    fontWeight: "bold",
  },
  deleteButtonText: {
    color: "white",
    fontSize: 13,
    fontWeight: "bold",
  },
});
