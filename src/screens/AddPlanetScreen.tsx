import React, { useState } from "react";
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
} from "react-native";
import { useNavigation } from "@react-navigation/native";

const SHADOW_IMAGE = require("@/src/assets/img/shadow.png");

// 행성 이미지 데이터
const PLANET_OPTIONS = [
  {
    id: 1,
    source: require("@/src/assets/img/행성9.png"),
    size: { w: 107, h: 100 },
  },
  {
    id: 2,
    source: require("@/src/assets/img/planet8.png"),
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

// 중복 검사 (테스트용)
const ALREADY_OWNED_PLANET_IDS = [5];

export default function AddPlanetScreen() {
  const navigation = useNavigation();
  const [planetName, setPlanetName] = useState("");
  const [selectedPlanetId, setSelectedPlanetId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 확인 버튼 클릭 시 실행되는 유효성 검사 및 저장 로직
  const handleConfirm = async () => {
    // [검사 1] 이름 입력 여부
    if (!planetName.trim()) {
      Alert.alert("알림", "섬 이름을 입력해주세요.");
      return;
    }

    // [검사 2] 이미지 선택 여부
    if (selectedPlanetId === null) {
      Alert.alert("알림", "원하는 섬 이미지를 골라주세요.");
      return;
    }

    // [검사 3] 중복 검사 (최종 확인 단계)
    if (ALREADY_OWNED_PLANET_IDS.includes(selectedPlanetId)) {
      Alert.alert("경고", "이미 선택된 섬입니다. 다른 이미지를 선택해주세요.");
      return;
    }

    // --- 저장 프로세스 시작 ---
    setIsLoading(true);
    try {
      // 나중에 백엔드 API 연결 시점:
      // await axios.post('/planets', { name: planetName, imageId: selectedPlanetId });

      console.log("저장 데이터:", {
        name: planetName,
        planetId: selectedPlanetId,
      });

      Alert.alert("성공", "새로운 섬이 생성되었습니다!", [
        { text: "확인", onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert("오류", "저장에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="flex-1">
      {/* 배경 클릭 시 뒤로가기 */}
      <TouchableWithoutFeedback onPress={() => navigation.goBack()}>
        <View className="flex-1 bg-black/40" />
      </TouchableWithoutFeedback>

      <View
        className="bg-white rounded-t-[40px] px-7 pt-5 pb-10 absolute bottom-0 w-full"
        style={{ height: "65%" }}
      >
        <View className="items-center mb-6">
          <View className="w-12 h-1.5 bg-[#E5E5E5] rounded-full" />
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
                  섬 이름을 설정해주세요.
                </Text>
                <TextInput
                  className="w-full h-14 border-2 border-[#495B89] rounded-[15px] px-5 text-[16px]"
                  placeholder="취미섬"
                  placeholderTextColor="#D1D1D1"
                  value={planetName}
                  onChangeText={setPlanetName}
                  maxLength={12}
                />
              </View>

              {/* 2. 섬 이미지 선택 */}
              <View className="mb-6">
                <Text className="text-[16px] font-bold mb-4 text-black">
                  원하는 섬 이미지를 골라주세요.
                </Text>

                <View className="w-full border-2 border-[#495B89] rounded-[15px] p-5">
                  <View style={styles.planetGrid}>
                    {PLANET_OPTIONS.map((item) => {
                      const isOwned = ALREADY_OWNED_PLANET_IDS.includes(
                        item.id
                      );
                      const isSelected = selectedPlanetId === item.id;

                      return (
                        <TouchableOpacity
                          key={item.id}
                          onPress={() => setSelectedPlanetId(item.id)}
                          // [중요] 이미 보유 중이면 클릭 불가 처리
                          disabled={isOwned}
                          style={[
                            styles.planetItem,
                            { opacity: isOwned ? 0.3 : 1 }, // 보유 중이면 흐리게
                          ]}
                        >
                          {/* 선택된 이미지의 그림자 효과 */}
                          {isSelected && (
                            <Image
                              source={SHADOW_IMAGE}
                              style={[
                                styles.shadowImage,
                                { width: 103, height: item.size.h + 15 },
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

                          {/* 보유 중일 때 '보유 중' 텍스트 표시 (선택 사항) */}
                          {isOwned && (
                            <Text style={styles.ownedText}>보유 중</Text>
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
                    {isLoading ? "생성 중..." : "확인"}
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
