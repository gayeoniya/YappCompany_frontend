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
  selectedPlanetIds: number[];
  disabledPlanetIds?: number[]; // 👈 이미 구슬이 포함된 행성 ID 목록 추가
  onTogglePlanet: (planetId: number) => void;
  onSubmit?: (selectedPlanetIds: number[]) => void | Promise<void>;
  title?: string;
  confirmText?: string;
  emptyText?: string;
  maxSelect?: number;
};

const SCREEN_H_FOR_ANIM = 800;

export default function PlanetPickerSheet({
  visible,
  onClose,
  selectedPlanetIds,
  disabledPlanetIds = [], // 👈 기본값 빈 배열 설정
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
      // 👈 이미 선택된(비활성화된) 행성이면 클릭 무시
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
    closeAnim();
  }, [canSubmit, onSubmit, selectedPlanetIds, closeAnim]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={closeAnim}>
      <Pressable className="flex-1" style={{ backgroundColor: "rgba(0,0,0,0.2)" }} onPress={closeAnim} />
      <Animated.View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          transform: [{ translateY }],
        }}
      >
        <View style={{ paddingBottom: Math.max(insets.bottom, 16) }} className="bg-white rounded-t-[32px] px-6 pt-4">
          <View className="items-center pb-5">
            <View className="w-12 h-1.5 rounded-full bg-[#E6E6E6]" />
          </View>

          <Text className="text-[#495B89] text-xl font-bold text-center">{title}</Text>

          <View className="mt-10">
            {loading ? (
              <ActivityIndicator />
            ) : planets.length === 0 ? (
              <Text className="text-center text-[#9A9A9A]">{emptyText}</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row">
                  {planets.map((p) => {
                    const isDisabled = disabledPlanetIds.includes(p.id); 
                    const isOn = selectedPlanetIds.includes(p.id);
                    const planetSource = getPlanetDesign(p.image || 1).source;

                    return (
                      <Pressable
                        key={p.id}
                        onPress={() => handlePlanetPress(p.id, isOn)}
                        disabled={isDisabled} 
                        style={{
                          width: 110,
                          alignItems: "center",
                          marginRight: 18,
                          opacity: isDisabled ? 0.25 : 1, 
                        }}
                      >
                        <Text className="text-2xs text-[#4B4B4B] font-bold" numberOfLines={1}>
                          {p.name}
                        </Text>

                        <Image
                          source={planetSource}
                          style={{ width: 74, height: 74, marginTop: 12 }}
                          resizeMode="contain"
                        />

                        {/* 체크박스 UI 부분 */}
                        <View
                          style={{
                            marginTop: 10,
                            width: 14,
                            height: 14,
                            borderRadius: 7,
                            borderWidth: 2,
                            borderColor: isDisabled ? "#E0E0E0" : "#BFBFBF",
                            backgroundColor: isDisabled 
                              ? "#E0E0E0" 
                              : (isOn ? "#BFBFBF" : "transparent"),
                          }}
                        />
                      </Pressable>
                    );
                  })}
                </View>
              </ScrollView>
            )}
          </View>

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