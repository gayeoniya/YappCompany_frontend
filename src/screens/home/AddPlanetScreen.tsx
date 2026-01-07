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
  Dimensions,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../../navigation/types";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const scale = (size: number) => (SCREEN_WIDTH / 390) * size;

const SHADOW_IMAGE = require("@/src/assets/img/shadow.png");

// 행성 옵션(list) - id 로 이미지 백엔드 연결
const PLANET_OPTIONS = [
  {
    id: 1,
    source: require("@/src/assets/img/planet_img/planet_1.png"),
    size: { w: scale(107), h: scale(100) },
  },
  {
    id: 2,
    source: require("@/src/assets/img/planet_img/planet_2.png"),
    size: { w: scale(119), h: scale(100) },
  },
  {
    id: 3,
    source: require("@/src/assets/img/planet_img/planet_3.png"),
    size: { w: scale(106), h: scale(100) },
  },
  {
    id: 4,
    source: require("@/src/assets/img/planet_img/planet_4.png"),
    size: { w: scale(86), h: scale(90) },
  },
  {
    id: 5,
    source: require("@/src/assets/img/planet_img/planet_5.png"),
    size: { w: scale(125), h: scale(90) },
  },
];

export default function AddPlanetScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RootStackParamList, "PlanetAddModal">>();

  const isEdit = route.params?.isEdit ?? false;

  const [planetName, setPlanetName] = useState(route.params?.currentName || "");
  const [selectedPlanetId, setSelectedPlanetId] = useState<number | null>(
    route.params?.currentImageId || null
  );
  const [ownedPlanetIds, setOwnedPlanetIds] = useState<number[]>([]); // 백엔드에서 받아올 사용중인 이미지 ID들
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  // 초기 로드: 현재 사용자가 이미 보유한 행성 이미지 ID 목록 가져오기
  useEffect(() => {
    const fetchOwnedPlanets = async () => {
      try {
        setIsFetching(true);
        // [API 연결 지점]
        // const response = await axios.get("/api/planets/owned-ids");
        // setOwnedPlanetIds(response.data);

        // 테스트용 데이터
        setOwnedPlanetIds([5]);
      } catch (error) {
        console.error("이미지 사용 현황 로드 실패", error);
      } finally {
        setIsFetching(false);
      }
    };
    fetchOwnedPlanets();
  }, []);

  const handleConfirm = async () => {
    if (!planetName.trim()) {
      Alert.alert("알림", "섬 이름을 입력해주세요.");
      return;
    }
    if (selectedPlanetId === null) {
      Alert.alert("알림", "원하는 섬 이미지를 골라주세요.");
      return;
    }

    setIsLoading(true);
    try {
      const selectedPlanetSource = PLANET_OPTIONS.find(
        (p) => p.id === selectedPlanetId
      )?.source;

      if (isEdit) {
        // [API 연결 지점: 행성 수정]
        // await axios.patch(`/api/planets/${route.params.planetId}`, { name: planetName, imageId: selectedPlanetId });
        console.log("행성 수정 완료:", {
          name: planetName,
          imageId: selectedPlanetId,
        });

        // ★ 수정 시: 상세 화면(PlanetDetail)으로 돌아가며 수정된 데이터를 넘겨줌
        navigation.navigate("PlanetDetail", {
          planetId: route.params?.planetId, // 기존 ID 유지
          planetName: planetName, // 수정된 이름
          planetImage: selectedPlanetSource, // 수정된 이미지 소스
          shouldRefresh: true, // 새로고침 신호
        });
      } else {
        // [API 연결 지점: 행성 생성]
        // await axios.post("/api/planets", { name: planetName, imageId: selectedPlanetId });
        console.log("새 행성 생성 완료:", {
          name: planetName,
          imageId: selectedPlanetId,
        });

        // ★ 생성 시: 홈 화면(Main)으로 이동
        navigation.navigate("Main", { shouldRefresh: true });
      }
    } catch (error) {
      Alert.alert("오류", "저장에 실패했습니다. 다시 시도해주세요.");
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
        style={{
          height: "70%",
          paddingHorizontal: scale(28),
          paddingTop: scale(16),
          paddingBottom: scale(40),
        }}
      >
        <View className="items-center mb-6">
          <View
            style={{
              width: scale(64),
              height: scale(6),
              backgroundColor: "#E5E5E5",
              borderRadius: 100,
            }}
          />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ flexGrow: 1 }}
          >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              <View className="flex-1">
                {/* 행성 이름 입력 */}
                <View style={{ marginBottom: scale(32) }}>
                  <Text style={styles.sectionTitle}>
                    {isEdit
                      ? "행성 이름을 수정해주세요."
                      : "행성 이름을 설정해주세요."}
                  </Text>
                  <TextInput
                    style={styles.input}
                    placeholder="행성 이름 입력"
                    placeholderTextColor="#B2B2B2"
                    value={planetName}
                    onChangeText={setPlanetName}
                    maxLength={12}
                  />
                </View>

                {/* 행성 이미지 선택 */}
                <View style={{ marginBottom: scale(24) }}>
                  <Text style={styles.sectionTitle}>
                    원하는 행성 이미지를 골라주세요.
                  </Text>

                  <View style={styles.planetPickerContainer}>
                    {isFetching ? (
                      <ActivityIndicator size="small" color="#A29AE8" />
                    ) : (
                      <View style={styles.planetGrid}>
                        {PLANET_OPTIONS.map((item) => {
                          // 다른 행성에서 이미 사용 중인지 체크 (수정 중인 현재 행성 이미지는 제외)
                          const isOwnedByOthers =
                            ownedPlanetIds.includes(item.id) &&
                            !(
                              isEdit && item.id === route.params?.currentImageId
                            );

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
                                    {
                                      width: scale(103),
                                      height: item.size.h + scale(15),
                                    },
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
                                <Text
                                  style={[
                                    styles.ownedText,
                                    { fontSize: scale(10) },
                                  ]}
                                >
                                  보유 중
                                </Text>
                              )}
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}
                  </View>
                </View>

                {/* 하단 확인 버튼 */}
                <View className="items-end mt-6">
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
                      <ActivityIndicator size="small" color="white" />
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
  sectionTitle: {
    fontSize: scale(16),
    fontWeight: "bold",
    marginBottom: scale(12),
    color: "black",
  },
  input: {
    width: "100%",
    height: scale(56),
    borderWidth: 2,
    borderColor: "#495B89",
    borderRadius: scale(15),
    paddingHorizontal: scale(20),
    fontSize: scale(16),
  },
  planetPickerContainer: {
    width: "100%",
    borderWidth: 2,
    borderColor: "#495B89",
    borderRadius: scale(15),
    padding: scale(20),
    minHeight: scale(150),
    justifyContent: "center",
  },
  planetGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: scale(21),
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
  ownedText: {
    position: "absolute",
    bottom: scale(-5),
    color: "#666",
    fontWeight: "bold",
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
