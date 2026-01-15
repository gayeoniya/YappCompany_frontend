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
  Dimensions,
} from "react-native";
import api from "@/src/api/api";
import { PLANET_OPTIONS } from "@/src/constants/planet";
import BottomSheetModal from "@/src/components/ui/BottomSheetModal";
import { useAlert } from "@/src/context/AlertContext"; // ✅ 1. hook import

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SHADOW_IMAGE = require("@/src/assets/img/shadow.png");

interface EditPlanetModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: (name: string, imageId: number) => void;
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
  // ✅ 2. 전역 알림 리모컨 가져오기
  const { showAlert } = useAlert();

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
    // ✅ 3. 유효성 검사 알림 교체
    if (!planetName.trim() || selectedPlanetId === null) {
      showAlert({
        title: "알림",
        description: "이름과 이미지를 모두 선택해주세요.",
        hideCancel: true,
      });
      return;
    }

    setIsLoading(true);

    try {
      await api.patch(`/planet/updatePlanet/${planetId}`, {
        name: planetName,
        image: selectedPlanetId,
      });

      // 1. 부모 컴포넌트 업데이트
      if (onSuccess) onSuccess(planetName, selectedPlanetId);

      // 2. 수정 모달 닫기
      onClose();

      // ✅ 4. 성공 알림 띄우기 (0.3초 딜레이)
      setTimeout(() => {
        showAlert({
          title: "수정 완료",
          description: "행성 정보가 성공적으로 수정되었습니다.",
          hideCancel: true,
          closeOnConfirm: true,
        });
      }, 300);
    } catch (error) {
      console.error(error);
      // ✅ 5. 에러 알림 교체
      showAlert({
        title: "오류",
        description: "행성 수정에 실패했습니다.",
        hideCancel: true,
      });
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
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View className="pb-2">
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
                style={{ paddingVertical: 0 }}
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
                  <Text className="text-white font-bold text-base">수정</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </BottomSheetModal>
  );
}
