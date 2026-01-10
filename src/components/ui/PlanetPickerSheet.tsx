import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import api from "@/src/api/api";
import { getPlanetDesign } from "@/src/constants/planet";

type PlanetItem = {
  id: number;
  name: string;
  image: number;
};

type Props = {
  visible: boolean;
  onClose: () => void;

  // 선택 상태는 부모가 들고, 이 컴포넌트는 UI만 담당
  selectedPlanetIds: number[];
  onTogglePlanet: (planetId: number) => void;

  // "선택만 하고 닫기"면 생략 가능
  onSubmit?: (selectedPlanetIds: number[]) => void | Promise<void>;

  title?: string;
  confirmText?: string;
  emptyText?: string;
  maxSelect?: number;
};

const SCREEN_H_FOR_ANIM = 800; // 애니메이션용 대략값 (실제 높이 계산 불필요)

export default function PlanetPickerSheet({
  visible,
  onClose,
  selectedPlanetIds,
  onTogglePlanet,
  onSubmit,
  title = "기억 섬에 추가하기",
  confirmText = "선택",
  emptyText = "아직 만든 행성이 없어요.",
  maxSelect,
}: Props) {
  const insets = useSafeAreaInsets();

  const [planets, setPlanets] = useState<PlanetItem[]>([]);
  const [loading, setLoading] = useState(false);

  // 시트 높이/애니메이션
  const sheetH = Math.min(420, Math.floor(SCREEN_H_FOR_ANIM * 0.48));
  const translateY = useRef(new Animated.Value(sheetH)).current;

  const fetchMyPlanets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/planet/getMyPlanets");
      const list = Array.isArray(res.data) ? res.data : [];
      setPlanets(list);
    } catch {
      setPlanets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const openAnim = useCallback(() => {
    Animated.timing(translateY, {
      toValue: 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [translateY]);

  const closeAnim = useCallback(() => {
    Animated.timing(translateY, {
      toValue: sheetH,
      duration: 200,
      useNativeDriver: true,
    }).start(() => onClose());
  }, [translateY, sheetH, onClose]);

  // visible 켜질 때: 데이터 fetch + 시트 열기 애니메이션
  useEffect(() => {
    if (!visible) return;
    fetchMyPlanets();
    openAnim();
  }, [visible, fetchMyPlanets, openAnim]);

  const canSubmit = useMemo(() => {
    if (!maxSelect) return true;
    return selectedPlanetIds.length <= maxSelect;
  }, [selectedPlanetIds.length, maxSelect]);

  const handlePlanetPress = useCallback(
    (planetId: number, isOn: boolean) => {
      if (maxSelect && !isOn && selectedPlanetIds.length >= maxSelect) return;
      onTogglePlanet(planetId);
    },
    [maxSelect, onTogglePlanet, selectedPlanetIds.length]
  );

  const handleConfirm = useCallback(async () => {
    if (!canSubmit) return;

    if (onSubmit) {
      await onSubmit(selectedPlanetIds);
    }

    closeAnim();
  }, [canSubmit, onSubmit, selectedPlanetIds, closeAnim]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={closeAnim}
    >
      {/* 바깥 영역 탭 시 닫기 */}
      <Pressable
        className="flex-1"
        style={{ backgroundColor: "rgba(0,0,0,0.2)" }}
        onPress={closeAnim}
      />

      <Animated.View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          transform: [{ translateY }],
        }}
      >
        <View
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}
          className="bg-white rounded-t-[32px] px-6 pt-4"
        >
          {/* 핸들 */}
          <View className="items-center pb-5">
            <View className="w-12 h-1.5 rounded-full bg-[#E6E6E6]" />
          </View>

          {/* 타이틀 */}
          <Text className="text-[#495B89] text-xl font-bold text-center">
            {title}
          </Text>

          {/* 행성 리스트 */}
          <View className="mt-10">
            {loading ? (
              <ActivityIndicator />
            ) : planets.length === 0 ? (
              <Text className="text-center text-[#9A9A9A]">{emptyText}</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row">
                  {planets.map((p) => {
                    const isOn = selectedPlanetIds.includes(p.id);
                    const planetSource = getPlanetDesign(p.image || 1).source;

                    return (
                      <Pressable
                        key={p.id}
                        onPress={() => handlePlanetPress(p.id, isOn)}
                        style={{
                          width: 110,
                          alignItems: "center",
                          marginRight: 18,
                        }}
                      >
                        <Text
                          className="text-2xs text-[#4B4B4B] font-bold"
                          numberOfLines={1}
                        >
                          {p.name}
                        </Text>

                        <Image
                          source={planetSource}
                          style={{ width: 74, height: 74, marginTop: 12 }}
                          resizeMode="contain"
                        />

                        <View
                          style={{
                            marginTop: 10,
                            width: 14,
                            height: 14,
                            borderRadius: 7,
                            borderWidth: 2,
                            borderColor: "#BFBFBF",
                            backgroundColor: isOn ? "#BFBFBF" : "transparent",
                          }}
                        />
                      </Pressable>
                    );
                  })}
                </View>
              </ScrollView>
            )}
          </View>

          {/* 확인 버튼 */}
          <TouchableOpacity
            onPress={handleConfirm}
            disabled={!canSubmit}
            className={`mt-10 w-full py-4 rounded-2xl items-center ${
              canSubmit ? "bg-[#A29AE8]" : "bg-[#D7D3F3]"
            }`}
          >
            <Text className="text-white text-lg font-bold">{confirmText}</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
}