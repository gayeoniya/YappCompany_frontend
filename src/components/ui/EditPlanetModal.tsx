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

interface EditPlanetModalProps {
  visible: boolean;
  onClose: () => void;
  // 수정 성공 시 상위 컴포넌트(PlanetDetail) 상태 업데이트를 위해 필요
  onSuccess?: (name: string, imageId: number) => void;

  // ✅ 수정 모드 필수 데이터
  planetId: number;
  initialName: string;
  initialImageId: number;
}

export default function EditPlanetModal({
  visible,
  onClose,
  onSuccess,
  planetId,
  initialName,
  initialImageId,
}: EditPlanetModalProps) {
  const [planetName, setPlanetName] = useState(initialName);
  const [selectedPlanetId, setSelectedPlanetId] = useState<number | null>(
    initialImageId
  );
  const [ownedPlanetIds, setOwnedPlanetIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  // ✅ 모달이 열릴 때 기존 데이터로 초기화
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
      // ✅ 오직 수정(Update) 로직만 수행
      await api.patch(`/planet/updatePlanet/${planetId}`, {
        name: planetName,
        image: selectedPlanetId,
      });

      if (onSuccess) onSuccess(planetName, selectedPlanetId);
      onClose();
    } catch (error) {
      console.error(error);
      Alert.alert("오류", "행성 수정에 실패했습니다.");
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
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View className="pb-5">
            {/* --- 섹션 1: 이름 입력 --- */}
            <Text className="text-lg font-bold mb-3 text-gray-600 ml-2">
              행성 이름을 수정해주세요
            </Text>

            <View className="w-full h-14 border-2 border-[#495B89] rounded-2xl mb-8 overflow-hidden">
              <TextInput
                className="flex-1 px-5 text-base text-black"
                placeholder="취미"
                placeholderTextColor="#B2B2B2"
                value={planetName}
                onChangeText={setPlanetName}
                maxLength={12}
                style={{
                  paddingVertical: 0,
                  textAlignVertical: "center",
                  lineHeight: undefined,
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
                      // 현재 내 행성 이미지인 경우(isMyCurrent)에는 보유중 체크 제외
                      const isMyCurrent = item.id === initialImageId;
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
