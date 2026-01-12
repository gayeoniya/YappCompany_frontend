import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";

import api from "@/src/api/api";
import { PLANET_OPTIONS } from "@/src/constants/planet";
import { RootStackParamList } from "../../navigation/types";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const scale = (size: number) => (SCREEN_WIDTH / 390) * size;

const SHADOW_IMAGE = require("@/src/assets/img/shadow.png");

export default function AddPlanetScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RootStackParamList, "PlanetAddModal">>();

  const isEdit = route.params?.isEdit ?? false;

  const [planetName, setPlanetName] = useState(route.params?.currentName || "");
  const [selectedPlanetId, setSelectedPlanetId] = useState<number | null>(
    route.params?.currentImageId || null
  );

  const [ownedPlanetIds, setOwnedPlanetIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  // 이미 사용 중인 행성 이미지(id) 목록 조회
  useEffect(() => {
    const fetchOwnedPlanets = async () => {
      try {
        setIsFetching(true);
        const response = await api.get("/planet/getMyPlanets");
        const ownedImages = response.data.map((planet: any) => planet.image);
        setOwnedPlanetIds(ownedImages);
      } catch (error) {
        console.error("사용 현황 행성 로드 실패", error);
      } finally {
        setIsFetching(false);
      }
    };

    fetchOwnedPlanets();
  }, []);

  // 생성/수정 저장
  const handleConfirm = async () => {
    if (!planetName.trim() || selectedPlanetId === null) {
      Alert.alert("알림", "이름과 이미지를 모두 선택해주세요.");
      return;
    }

    setIsLoading(true);

    try {
      if (isEdit) {
        const planetId = route.params?.planetId;

        if (!planetId) {
          Alert.alert("오류", "행성 ID를 찾을 수 없습니다.");
          return;
        }

        await api.patch(`/planet/updatePlanet/${planetId}`, {
          name: planetName,
          image: selectedPlanetId,
        });

        if (route.params?.onSuccess) {
          route.params.onSuccess(planetName, selectedPlanetId);
        }

        navigation.goBack();
        return;
      }

      await api.post("/planet/create", {
        name: planetName,
        image: selectedPlanetId,
      });

      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert("오류", "저장에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* 바깥 영역 터치 시 닫기 */}
      <TouchableWithoutFeedback onPress={() => navigation.goBack()}>
        <View style={styles.overlay} />
      </TouchableWithoutFeedback>

      <View style={styles.modalContent}>
        <View style={styles.handle} />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* 내부 영역 터치 시 키보드 내리기 */}
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              <View>
                <Text style={styles.sectionTitle}>
                  {isEdit
                    ? "행성 이름을 수정해주세요"
                    : "행성 이름을 설정해주세요"}
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="취미"
                  placeholderTextColor="#B2B2B2"
                  value={planetName}
                  onChangeText={setPlanetName}
                  maxLength={12}
                />

                <Text style={styles.sectionTitle}>
                  원하는 행성 이미지를 선택해주세요
                </Text>

                <View style={styles.planetPickerContainer}>
                  {isFetching ? (
                    <ActivityIndicator color="#A29AE8" />
                  ) : (
                    <View style={styles.planetGrid}>
                      {PLANET_OPTIONS.filter((item) => item.id !== 1).map(
                        (item) => {
                          // 이미 보유 중인 행성은 비활성화 (단, 수정 중 현재 이미지면 예외)
                          const isOwnedByOthers =
                            ownedPlanetIds.includes(item.id) &&
                            !(
                              isEdit && item.id === route.params?.currentImageId
                            );

                          const isSelected = selectedPlanetId === item.id;
                          const itemH = scale(100);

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
                              {/* 선택 시 그림자 표시 */}
                              {isSelected && (
                                <Image
                                  source={SHADOW_IMAGE}
                                  style={[
                                    styles.shadowImage,
                                    {
                                      width: scale(90),
                                      height: itemH + scale(15),
                                    },
                                  ]}
                                  resizeMode="contain"
                                />
                              )}

                              <Image
                                source={item.source}
                                style={{
                                  width: itemH * (item.sizeScale || 1),
                                  height: itemH * (item.sizeScale || 1),
                                }}
                                resizeMode="contain"
                              />

                              {isOwnedByOthers && (
                                <Text style={styles.ownedText}>보유 중</Text>
                              )}
                            </TouchableOpacity>
                          );
                        }
                      )}
                    </View>
                  )}
                </View>

                <View style={{ alignItems: "flex-end", marginTop: 20 }}>
                  <TouchableOpacity
                    onPress={handleConfirm}
                    disabled={
                      isLoading || !planetName.trim() || !selectedPlanetId
                    }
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
                    {isLoading ? (
                      <ActivityIndicator color="white" />
                    ) : (
                      <Text style={styles.confirmButtonText}>확인</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)" },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    position: "absolute",
    bottom: 0,
    width: "100%",
    height: "70%",
    paddingHorizontal: scale(25),
    paddingTop: scale(16),
    paddingBottom: scale(40),
  },
  handle: {
    width: scale(64),
    height: scale(6),
    backgroundColor: "#E5E5E5",
    borderRadius: 100,
    alignSelf: "center",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: scale(16),
    fontWeight: "bold",
    marginBottom: scale(12),
    color: "black",
    marginHorizontal: 1,
  },
  input: {
    alignSelf: "stretch",
    height: scale(56),
    borderWidth: 2,
    borderColor: "#495B89",
    borderRadius: scale(15),
    paddingHorizontal: scale(20),
    fontSize: scale(16),
    marginBottom: scale(30),
    marginHorizontal: 1,
  },
  planetPickerContainer: {
    alignSelf: "stretch",
    borderWidth: 2,
    borderColor: "#495B89",
    borderRadius: scale(15),
    padding: scale(10),
    minHeight: scale(150),
  },
  planetGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    columnGap: scale(20),
    rowGap: scale(8),
  },
  planetItem: {
    width: "28%",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  shadowImage: { position: "absolute", bottom: scale(-34), zIndex: 0 },
  ownedText: {
    position: "absolute",
    bottom: scale(-10),
    color: "#666",
    fontWeight: "bold",
    fontSize: scale(10),
  },
  confirmButton: {
    paddingHorizontal: scale(40),
    paddingVertical: scale(14),
    borderRadius: scale(10),
    minWidth: scale(120),
    alignItems: "center",
  },
  confirmButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: scale(16),
  },
});
