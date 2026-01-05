import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
  Dimensions,
  ImageBackground,
  Modal,
  Pressable,
  ScrollView,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";
import AlarmModal from "@/src/components/ui/AlarmModal";

type Props = NativeStackScreenProps<RootStackParamList, "PlanetDetail">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PLANET_IMG_WIDTH = SCREEN_WIDTH * 0.7;
const PLANET_IMG_HEIGHT = PLANET_IMG_WIDTH * 0.75;

const MODAL_WIDTH = SCREEN_WIDTH * 0.85;
const IMAGE_ASPECT_RATIO = 330 / 467;

// 디폴트 섬(즐겨찾기)의 ID를 정의합니다 (백엔드랑 연결할 때 정해야함)
// 백엔드랑 아이디 정해서 -> 디폴트 섬 이름, 사진 고정시키기 추가로 하기 
const DEFAULT_PLANET_ID = 1;

const TEST_BUBBLES = Array.from({ length: 13 }, (_, i) => ({ id: i }));

const chunkArray = (arr: any[], size: number) => {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );
};

export default function PlanetDetailScreen({ route, navigation }: Props) {
  const { planetName, planetId, planetImage } = route.params;

  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  const actualRows = chunkArray(TEST_BUBBLES, 5);
  const displayRows = [...actualRows];
  while (displayRows.length < 4) {
    displayRows.push([]);
  }

  const handleDelete = () => {
    setIsDeleteModalVisible(false);
    navigation.goBack();
  };

  const closeDiaryModal = () => {
    setDiaryModalOpen(false);
    setIsImageLoaded(false);
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* 1. 헤더 */}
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
            onPress={() =>
              navigation.navigate("PlanetAddModal", {
                isEdit: true,
                planetId,
                currentName: planetName,
                currentImageId: planetId,
              })
            }
          >
            <Image
              source={require("@/src/assets/img/edit.png")}
              style={{ width: 22, height: 22 }}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {/* 2. 즐겨찾기(디폴트) 섬이 아닐 때만 삭제 버튼 노출 */}
          {planetId !== DEFAULT_PLANET_ID && (
            <TouchableOpacity onPress={() => setIsDeleteModalVisible(true)}>
              <Image
                source={require("@/src/assets/img/trash.png")}
                style={{ width: 22, height: 22 }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 3. 행성 이미지 영역 */}
      <View className="items-center justify-center py-6">
        <Image
          source={planetImage}
          style={{ width: PLANET_IMG_WIDTH, height: PLANET_IMG_HEIGHT }}
          resizeMode="contain"
        />
      </View>

      {/* 4. 하단 구슬 박스 영역 */}
      <View className="flex-1 bg-[#E6E8F0]">
        <ImageBackground
          source={require("@/src/assets/img/starball.png")}
          resizeMode="contain"
          style={{ flex: 1 }}
        >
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
                        <TouchableOpacity
                          onPress={() => setDiaryModalOpen(true)}
                          activeOpacity={0.7}
                        >
                          <Image
                            source={require("@/src/assets/img/슬픔.png")}
                            style={styles.bubbleImage}
                            resizeMode="contain"
                          />
                        </TouchableOpacity>
                      ) : (
                        <View style={styles.emptySlot} />
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          />
        </ImageBackground>
      </View>

      {/* 일기 팝업 모달 */}
      <Modal
        animationType="fade"
        transparent
        visible={diaryModalOpen}
        onRequestClose={closeDiaryModal}
      >
        <View className="flex-1 bg-black/35 justify-center items-center px-6">
          <Pressable className="absolute inset-0" onPress={closeDiaryModal} />
          <View
            style={{
              opacity: isImageLoaded ? 1 : 0,
              width: MODAL_WIDTH,
              aspectRatio: IMAGE_ASPECT_RATIO,
            }}
          >
            <ImageBackground
              source={require("@/src/assets/img/설렘+웃낌.png")}
              resizeMode="stretch"
              className="w-full h-full"
              onLoadEnd={() => setIsImageLoaded(true)}
            >
              <View className="absolute top-[4%] left-[7%] flex-row items-baseline gap-2">
                <Text className="text-[16px] font-semibold text-[#111]">
                  2025. 11. 7. MON
                </Text>
                <Text className="text-[11px] font-semibold text-[#222]">
                  8:25 PM
                </Text>
              </View>
              <TouchableOpacity
                onPress={closeDiaryModal}
                className="absolute top-[3%] right-[5%] w-10 h-10 items-center justify-center"
              >
                <Image
                  source={require("@/src/assets/img/cancel.png")}
                  style={{ width: "60%", height: "60%" }}
                  resizeMode="contain"
                />
              </TouchableOpacity>
              <View className="absolute top-[14%] left-[11%] right-[11%] bottom-[16%]">
                <ScrollView showsVerticalScrollIndicator={false}>
                  <Text className="text-[15px] text-[#111] leading-[24px]">
                    와 진짜 오늘 농구 찢었다 ㅏ 던지기만 하면 3점슛이 들어가네
                    ㅋㅋ...
                  </Text>
                </ScrollView>
              </View>
              <View className="absolute bottom-[5%] right-[7%]">
                <Text className="text-[15px] font-semibold text-[#111]">
                  FROM. 서연이
                </Text>
              </View>
            </ImageBackground>
          </View>
        </View>
      </Modal>

      <AlarmModal
        isVisible={isDeleteModalVisible}
        onClose={() => setIsDeleteModalVisible(false)}
        onConfirm={handleDelete}
        title={
          <Text>
            <Text style={{ color: "#A29AE8" }}>{planetName}</Text> 행성을{"\n"}
            영구적으로 삭제할까요?
          </Text>
        }
        description="행성 속 기억들은 삭제되지 않아요."
        confirmText="삭제"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SCREEN_WIDTH * 0.06,
    paddingVertical: 35,
    paddingBottom: 40,
  },
  whiteRowBox: {
    backgroundColor: "rgba(255, 255, 255, 0.45)",
    borderRadius: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 20,
    height: 81,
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
    width: 55,
    height: 55,
  },
  emptySlot: {
    width: "70%",
    height: "70%",
  },
});
