import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Dimensions,
} from "react-native";
import api from "@/src/api/api";
import { PLANET_OPTIONS } from "@/src/constants/planet";
import BottomSheetModal from "@/src/components/ui/BottomSheetModal";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SHADOW_IMAGE = require("@/src/assets/img/shadow.png");

interface AddPlanetModalProps {
  visible: boolean;
  onClose: () => void;
  isEdit?: boolean;
  initialName?: string;
  initialImageId?: number | null;
  planetId?: number;
  onSuccess?: (name: string, imageId: number) => void;
}

export default function AddPlanetModal({
  visible,
  onClose,
  isEdit = false,
  initialName = "",
  initialImageId = null,
  planetId,
  onSuccess,
}: AddPlanetModalProps) {
  const [planetName, setPlanetName] = useState(initialName);
  const [selectedPlanetId, setSelectedPlanetId] = useState<number | null>(
    initialImageId
  );
  const [ownedPlanetIds, setOwnedPlanetIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    if (visible) {
      setPlanetName(initialName);
      setSelectedPlanetId(initialImageId);
      fetchOwnedPlanets();
    }
  }, [visible, initialName, initialImageId]);

  const fetchOwnedPlanets = async () => {
    try {
      setIsFetching(true);
      const response = await api.get("/planet/getMyPlanets");
      const list = Array.isArray(response.data)
        ? response.data
        : response.data?.planets || [];
      const ownedImages = list.map((planet: any) => planet.image);
      setOwnedPlanetIds(ownedImages);
    } catch (error) {
      console.error("사용 현황 행성 로드 실패", error);
    } finally {
      setIsFetching(false);
    }
  };

  const handleConfirm = async () => {
    if (!planetName.trim() || selectedPlanetId === null) {
      Alert.alert("알림", "이름과 이미지를 모두 선택해주세요.");
      return;
    }

    setIsLoading(true);

    try {
      if (isEdit) {
        if (!planetId) {
          Alert.alert("오류", "행성 ID를 찾을 수 없습니다.");
          return;
        }
        await api.patch(`/planet/updatePlanet/${planetId}`, {
          name: planetName,
          image: selectedPlanetId,
        });
        if (onSuccess) onSuccess(planetName, selectedPlanetId);
      } else {
        await api.post("/planet/create", {
          name: planetName,
          image: selectedPlanetId,
        });
        if (onSuccess) onSuccess(planetName, selectedPlanetId);
      }
      onClose();
    } catch (error) {
      console.error(error);
      Alert.alert("오류", "저장에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const imageSize = SCREEN_WIDTH * 0.22;

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="w-full"
        // 모달 위치에 따라 offset 조정 필요 (일반적으로 모달은 0이나 약간의 값)
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View className="pb-5">
            {/* ScrollView 제거 -> 일반 View로 감싸고 하단 패딩(pb-5)만 유지 */}

            {/* --- 섹션 1: 이름 입력 --- */}
            <Text className="text-lg font-bold mb-3 text-gray-600 ml-2">
              {isEdit ? "행성 이름을 수정해주세요" : "행성 이름을 설정해주세요"}
            </Text>

            <View className="w-full h-14 border-2 border-[#495B89] rounded-2xl mb-8 overflow-hidden">
              {/* 2. 입력창: 꽉 채우고(flex-1), 패딩 0으로 만들고, 수직 정렬 강제 */}
              <TextInput
                className="flex-1 px-5 text-base text-black"
                placeholder="취미"
                placeholderTextColor="#B2B2B2"
                value={planetName}
                onChangeText={setPlanetName}
                maxLength={12}
                // 👇 여기가 핵심입니다. Tailwind 대신 이걸로 제어하세요.
                style={{
                  paddingVertical: 0, // 위아래 패딩 강제 제거 (Android/iOS 공통)
                  textAlignVertical: "center", // Android 수직 중앙 정렬
                  lineHeight: undefined, // 줄간격 제거 (폰트 본연의 높이만 사용)
                }}
              />
            </View>

            {/* --- 섹션 2: 이미지 선택 --- */}
            <Text className="text-lg font-bold mb-3 text-gray-600 ml-2">
              원하는 행성 이미지를 선택해주세요
            </Text>

            <View className="w-full border-2 border-[#4A5086] rounded-2xl p-3 min-h-40">
              {isFetching ? (
                <View className="flex-1 items-center justify-center py-10">
                  <ActivityIndicator size="large" color="#A29AE8" />
                </View>
              ) : (
                <View className="flex-row flex-wrap justify-center gap-5 gap-y-4">
                  {PLANET_OPTIONS.filter((item) => item.id !== 1).map(
                    (item) => {
                      const isMyCurrent = isEdit && item.id === initialImageId;
                      const isOwnedByOthers =
                        ownedPlanetIds.includes(item.id) && !isMyCurrent;
                      const isSelected = selectedPlanetId === item.id;

                      return (
                        <TouchableOpacity
                          key={item.id}
                          onPress={() => setSelectedPlanetId(item.id)}
                          disabled={isOwnedByOthers}
                          className={`w-24 items-center justify-center mb-2 ${
                            isOwnedByOthers ? "opacity-30" : "opacity-100"
                          }`}
                        >
                          {isSelected && (
                            <Image
                              source={SHADOW_IMAGE}
                              className="absolute -bottom-8 -z-10"
                              style={{
                                width: imageSize * 0.9,
                                height: imageSize + 15,
                              }}
                              resizeMode="contain"
                            />
                          )}

                          <Image
                            source={item.source}
                            style={{
                              width: imageSize * (item.sizeScale || 1),
                              height: imageSize * (item.sizeScale || 1),
                            }}
                            resizeMode="contain"
                          />

                          {isOwnedByOthers && (
                            <Text className="absolute -bottom-2 text-[#666] font-bold text-xs">
                              보유 중
                            </Text>
                          )}
                        </TouchableOpacity>
                      );
                    }
                  )}
                </View>
              )}
            </View>

            {/* --- 확인 버튼 --- */}
            <View className="items-end mt-6">
              <TouchableOpacity
                onPress={handleConfirm}
                disabled={isLoading || !planetName.trim() || !selectedPlanetId}
                className={`px-10 py-3.5 rounded-xl min-w-32 items-center ${
                  planetName.trim() && selectedPlanetId
                    ? "bg-[#A29AE8]"
                    : "bg-[#D1D1D1]"
                }`}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-bold text-base">확인</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </BottomSheetModal>
  );
}
