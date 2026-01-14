import React, { useCallback, useMemo } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getPlanetDesign } from "@/src/constants/planet";
import BottomSheetModal from "@/src/components/ui/BottomSheetModal";

// 타입 정의
export type PlanetItem = {
  id: number;
  name: string;
  image: number;
};

type Props = {
  visible: boolean;
  onClose: () => void;

  // ✅ [변경] 이제 부모로부터 행성 리스트를 받습니다.
  planets: PlanetItem[];

  selectedPlanetIds: number[];
  disabledPlanetIds?: number[];
  onTogglePlanet: (planetId: number) => void;
  onSubmit?: (selectedPlanetIds: number[]) => void | Promise<void>;
  title?: string;
  confirmText?: string;
  emptyText?: string;
  maxSelect?: number;
};

export default function PlanetPickerModal({
  visible,
  onClose,
  planets, // ✅ Props 사용
  selectedPlanetIds,
  disabledPlanetIds = [],
  onTogglePlanet,
  onSubmit,
  title = "기억 섬에 추가하기",
  confirmText = "선택",
  emptyText = "아직 만든 행성이 없어요.",
  maxSelect,
}: Props) {
  const insets = useSafeAreaInsets();

  // ❌ 로딩 상태, API 호출 로직 제거됨 (부모가 처리)

  // 선택 가능 여부 체크
  const canSubmit = useMemo(() => {
    if (!maxSelect) return selectedPlanetIds.length > 0;
    return (
      selectedPlanetIds.length > 0 && selectedPlanetIds.length <= maxSelect
    );
  }, [selectedPlanetIds.length, maxSelect]);

  const handlePlanetPress = useCallback(
    (planetId: number, isOn: boolean) => {
      if (disabledPlanetIds.includes(planetId)) return;
      if (maxSelect && !isOn && selectedPlanetIds.length >= maxSelect) return;
      onTogglePlanet(planetId);
    },
    [maxSelect, onTogglePlanet, selectedPlanetIds.length, disabledPlanetIds]
  );

  const handleConfirm = useCallback(async () => {
    if (!canSubmit) return;
    if (onSubmit) {
      await onSubmit(selectedPlanetIds);
    }
    onClose();
  }, [canSubmit, onSubmit, selectedPlanetIds, onClose]);

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={{ paddingBottom: Math.max(insets.bottom, 10) }}>
        {/* 타이틀 */}
        <Text className="text-[#495B89] text-xl font-bold text-center mb-6">
          {title}
        </Text>

        {/* 컨텐츠 영역 */}
        <View>
          {planets.length === 0 ? (
            <View className="py-10">
              <Text className="text-center text-[#9A9A9A] font-bold">
                {emptyText}
              </Text>
            </View>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row px-1">
                {planets.map((p) => {
                  const isDisabled = disabledPlanetIds.includes(p.id);
                  const isOn = selectedPlanetIds.includes(p.id);
                  const planetSource = getPlanetDesign(p.image || 1).source;

                  return (
                    <TouchableOpacity
                      key={p.id}
                      onPress={() => handlePlanetPress(p.id, isOn)}
                      disabled={isDisabled}
                      activeOpacity={0.8}
                      className="mr-3 items-center"
                      style={{ width: 100, opacity: isDisabled ? 0.3 : 1 }}
                    >
                      {/* 선택 시 배경 표시 */}
                      <View
                        className={`w-full items-center justify-center rounded-[28px] py-4 ${
                          !isDisabled && isOn
                            ? "bg-[#EFEFEF]"
                            : "bg-transparent"
                        }`}
                      >
                        <Text
                          className="text-[13px] text-[#4B4B4B] font-bold mb-2"
                          numberOfLines={1}
                        >
                          {p.name}
                        </Text>

                        <Image
                          source={planetSource}
                          style={{ width: 66, height: 66 }}
                          resizeMode="contain"
                        />
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          )}
        </View>

        {/* 확인 버튼 (여백 수정됨: mt-4) */}
        <TouchableOpacity
          onPress={handleConfirm}
          disabled={!canSubmit}
          className={`mt-4 w-full py-4 rounded-2xl items-center ${
            canSubmit ? "bg-[#A29AE8]" : "bg-[#D7D3F3]"
          }`}
        >
          <Text className="text-white text-lg font-extrabold">
            {confirmText}
          </Text>
        </TouchableOpacity>
      </View>
    </BottomSheetModal>
  );
}
