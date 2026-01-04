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
  Dimensions,
} from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../../navigation/types";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const scale = (size: number) => (SCREEN_WIDTH / 390) * size;

const SHADOW_IMAGE = require("@/src/assets/img/shadow.png");

const PLANET_OPTIONS = [
  { id: 1, source: require("@/src/assets/img/행성9.png"), size: { w: scale(107), h: scale(100) } },
  { id: 2, source: require("@/src/assets/img/행성8.png"), size: { w: scale(119), h: scale(100) } },
  { id: 3, source: require("@/src/assets/img/행성4.png"), size: { w: scale(106), h: scale(100) } },
  { id: 4, source: require("@/src/assets/img/행성1.png"), size: { w: scale(86), h: scale(90) } },
  { id: 5, source: require("@/src/assets/img/행성2.png"), size: { w: scale(125), h: scale(90) } },
];

const ALREADY_OWNED_PLANET_IDS = [5];

export default function AddPlanetScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, "PlanetAddModal">>();

  const isEdit = route.params?.isEdit ?? false;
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

    const isImageTaken = ALREADY_OWNED_PLANET_IDS.includes(selectedPlanetId);
    const isCurrentOriginalImage = isEdit && selectedPlanetId === route.params?.currentImageId;

    if (isImageTaken && !isCurrentOriginalImage) {
      Alert.alert("경고", "이미 사용 중인 이미지입니다. 다른 이미지를 선택해주세요.");
      return;
    }

    setIsLoading(true);
    try {
      navigation.goBack();
    } catch (error) {
      Alert.alert("오류", "처리에 실패했습니다.");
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
        className="bg-white rounded-t-[40px] absolute bottom-0 w-full"
        style={{ height: "65%", paddingHorizontal: scale(28), paddingTop: scale(16), paddingBottom: scale(40) }}
      >
        <View className="items-center mb-6">
          <View style={{ width: scale(64), height: scale(6), backgroundColor: "#E5E5E5", borderRadius: 100 }} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View className="flex-1">
              <View style={{ marginBottom: scale(32) }}>
                <Text style={{ fontSize: scale(16), fontWeight: "bold", marginBottom: scale(12), color: "black" }}>
                  {isEdit ? "행성 이름을 수정해주세요." : "행성 이름을 설정해주세요."}
                </Text>
                <TextInput
                  style={{
                    width: "100%",
                    height: scale(56),
                    borderWidth: 2,
                    borderColor: "#495B89",
                    borderRadius: scale(15),
                    paddingHorizontal: scale(20),
                    fontSize: scale(16),
                  }}
                  placeholder="취미"
                  placeholderTextColor="#B2B2B2"
                  value={planetName}
                  onChangeText={setPlanetName}
                  maxLength={12}
                />
              </View>

              <View style={{ marginBottom: scale(24) }}>
                <Text style={{ fontSize: scale(16), fontWeight: "bold", marginBottom: scale(16), color: "black" }}>
                  원하는 행성 이미지를 골라주세요.
                </Text>

                <View style={{ width: "100%", borderWidth: 2, borderColor: "#495B89", borderRadius: scale(15), padding: scale(20) }}>
                  <View style={styles.planetGrid}>
                    {PLANET_OPTIONS.map((item) => {
                      const isOwnedByOthers =
                        ALREADY_OWNED_PLANET_IDS.includes(item.id) &&
                        !(isEdit && item.id === route.params?.currentImageId);
                      const isSelected = selectedPlanetId === item.id;

                      return (
                        <TouchableOpacity
                          key={item.id}
                          onPress={() => setSelectedPlanetId(item.id)}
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
                                { width: scale(103), height: item.size.h + scale(15) },
                              ]}
                              resizeMode="contain"
                            />
                          )}
                          <Image
                            source={item.source}
                            style={{ width: item.size.w, height: item.size.h, zIndex: 1 }}
                            resizeMode="contain"
                          />
                          {isOwnedByOthers && (
                            <Text style={[styles.ownedText, { fontSize: scale(10) }]}>보유 중</Text>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </View>

              <View className="items-end mt-auto">
                <TouchableOpacity
                  onPress={handleConfirm}
                  disabled={isLoading}
                  style={[
                    styles.confirmButton,
                    {
                      paddingHorizontal: scale(40),
                      paddingVertical: scale(14),
                      borderRadius: scale(10),
                      backgroundColor: planetName.trim() && selectedPlanetId ? "#A29AE8" : "#D1D1D1",
                    },
                  ]}
                >
                  <Text style={{ color: "white", fontWeight: "bold", fontSize: scale(16) }}>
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
    gap: scale(21),
    paddingBottom: scale(15),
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
    bottom: scale(-35),
    zIndex: 0,
  },
  confirmButton: {
    
  },
  ownedText: {
    position: "absolute",
    bottom: scale(-5),
    color: "#666",
    fontWeight: "bold",
  },
});