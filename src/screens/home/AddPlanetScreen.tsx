import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
  StyleSheet,
  Pressable
} from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../../navigation/types";

const SHADOW_IMAGE = require("@/src/assets/img/shadow.png");

const PLANET_OPTIONS = [
  {
    id: 1,
    source: require("@/src/assets/img/행성9.png"),
    size: { w: 107, h: 100 },
  },
  {
    id: 2,
    source: require("@/src/assets/img/행성8.png"),
    size: { w: 119, h: 100 },
  },
  {
    id: 3,
    source: require("@/src/assets/img/행성4.png"),
    size: { w: 106, h: 100 },
  },
  {
    id: 4,
    source: require("@/src/assets/img/행성1.png"),
    size: { w: 86, h: 90 },
  },
  {
    id: 5,
    source: require("@/src/assets/img/행성2.png"),
    size: { w: 125, h: 90 },
  },
];

// 임시 중복 데이터 (서버 연결 전까지 유지)
const ALREADY_OWNED_PLANET_IDS = [5];

export default function AddPlanetScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, "PlanetAddModal">>();

  // 수정 모드 여부 확인
  const isEdit = route.params?.isEdit ?? false;

  // 상태 초기화 (수정 모드라면 전달받은 값 사용)
  const [planetName, setPlanetName] = useState(route.params?.currentName || "");
  const [selectedPlanetId, setSelectedPlanetId] = useState<number | null>(
    route.params?.currentImageId || null
  );
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    if (!planetName.trim()) {
      Alert.alert("알림", "섬 이름을 입력해주세요.");
      return;
    }

    if (selectedPlanetId === null) {
      Alert.alert("알림", "원하는 섬 이미지를 골라주세요.");
      return;
    }

    // 중복 검사 (수정 모드일 때는 현재 내가 쓰고 있는 이미지는 허용)
    const isImageTaken = ALREADY_OWNED_PLANET_IDS.includes(selectedPlanetId);
    const isCurrentOriginalImage =
      isEdit && selectedPlanetId === route.params?.currentImageId;

    if (isImageTaken && !isCurrentOriginalImage) {
      Alert.alert(
        "경고",
        "이미 사용 중인 이미지입니다. 다른 이미지를 선택해주세요."
      );
      return;
    }

    setIsLoading(true);
    try {
      if (isEdit) {
        // --- 수정 API 로직 (PATCH/PUT) ---
        console.log("데이터 수정 시도:", {
          id: route.params?.planetId,
          newName: planetName,
          newImageId: selectedPlanetId,
        });
      } else {
        // --- 생성 API 로직 (POST) ---
        console.log("데이터 생성 시도:", {
          name: planetName,
          imageId: selectedPlanetId,
        });
      }

      Alert.alert(
        "성공",
        isEdit
          ? "행성 정보가 수정되었습니다!"
          : "새로운 행성이 생성되었습니다!",
        [{ text: "확인", onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert("오류", "처리에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="flex-1">
      <TouchableWithoutFeedback onPress={() => navigation.goBack()}>
        <View className="flex-1 bg-black/40" />
      </TouchableWithoutFeedback>

      <View
        className="bg-white rounded-t-[40px] px-7 pt-4 pb-10 absolute bottom-0 w-full"
        style={{ height: "65%" }}
      >
        <View className="items-center mb-6">
          <View className="w-16 h-1.5 bg-[#E5E5E5] rounded-full" />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View className="flex-1">
              {/* 1. 섬 이름 설정 */}
              <View className="mb-8">
                <Text className="text-[16px] font-bold mb-3 text-black">
                  {isEdit
                    ? "행성 이름을 수정해주세요."
                    : "행성 이름을 설정해주세요."}
                </Text>
                <TextInput
                  className="w-full h-14 border-2 border-[#495B89] rounded-[15px] px-5 text-[16px]"
                  placeholder="취미"
                  placeholderTextColor="#B2B2B2"
                  value={planetName}
                  onChangeText={setPlanetName}
                  maxLength={12}
                />
              </View>

              {/* 2. 섬 이미지 선택 */}
              <View className="mb-6">
                <Text className="text-[16px] font-bold mb-4 text-black">
                  원하는 행성 이미지를 골라주세요.
                </Text>

                <View className="w-full border-2 border-[#495B89] rounded-[15px] p-5">
                  <View style={styles.planetGrid}>
                    {PLANET_OPTIONS.map((item) => {
                      // 보유 중이지만 내가 현재 쓰고 있는 이미지는 제외하고 비활성화
                      const isOwnedByOthers =
                        ALREADY_OWNED_PLANET_IDS.includes(item.id) &&
                        !(isEdit && item.id === route.params?.currentImageId);
                      const isSelected = selectedPlanetId === item.id;

                      return (
                        <TouchableOpacity
                          key={item.id}
                          onPressIn={() => setSelectedPlanetId(item.id)}
                          disabled={isOwnedByOthers}
                          style={[
                            styles.planetItem,
                            { opacity: isOwnedByOthers ? 0.3 : 1 },
                          ]}
                        >
                          {isSelected && (
                            <Image
                              source={SHADOW_IMAGE}
                              style={[
                                styles.shadowImage,
                                { width: 103, height: item.size.h + 15 },
                                { opacity: isSelected ? 1 : 0 },
                              ]}
                              resizeMode="contain"
                            />
                          )}

                          <Image
                            source={item.source}
                            style={{
                              width: item.size.w,
                              height: item.size.h,
                              zIndex: 1,
                            }}
                            resizeMode="contain"
                          />

                          {isOwnedByOthers && (
                            <Text style={[styles.ownedText, { opacity: isOwnedByOthers ? 1 : 0 }]}>
                              보유 중
                            </Text>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </View>

              {/* 3. 하단 확인 버튼 */}
              <View className="items-end mt-auto">
                <TouchableOpacity
                  onPress={handleConfirm}
                  disabled={isLoading}
                  style={[
                    styles.confirmButton,
                    {
                      backgroundColor:
                        planetName.trim() && selectedPlanetId
                          ? "#A29AE8"
                          : "#D1D1D1",
                    },
                  ]}
                >
                  <Text className="text-white font-bold text-[16px]">
                    {isLoading ? "처리 중..." : "확인"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  planetGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 21,
    paddingBottom: 15,
  },
  planetItem: {
    width: "28%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  shadowImage: {
    position: "absolute",
    width: 90,
    bottom: -35,
    zIndex: 0,
  },
  confirmButton: {
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 12,
  },
  ownedText: {
    position: "absolute",
    bottom: -5,
    fontSize: 10,
    color: "#666",
    fontWeight: "bold",
  },
});
