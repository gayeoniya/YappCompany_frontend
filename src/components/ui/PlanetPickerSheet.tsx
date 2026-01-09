import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  Modal,
  Pressable,
  Animated,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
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

  /** 선택 상태는 부모(Home/Upload)가 들고, 이 컴포넌트는 UI만 담당 */
  selectedPlanetIds: number[];
  onTogglePlanet: (planetId: number) => void;

  /** UploadComplete처럼 "선택만 하고 닫기"면 onSubmit 생략 가능 */
  onSubmit?: (selectedPlanetIds: number[]) => void | Promise<void>;

  title?: string;
  confirmText?: string;
  emptyText?: string;
  maxSelect?: number; // 필요하면 제한
};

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
  const screenH = 800; // 애니메이션용 대략값(실제 높이 계산 불필요)
  const SHEET_H = Math.min(420, Math.floor(screenH * 0.48));
  const translateY = useRef(new Animated.Value(SHEET_H)).current;

  const openAnim = useCallback(() => {
    Animated.timing(translateY, {
      toValue: 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [translateY]);

  const closeAnim = useCallback(() => {
    Animated.timing(translateY, {
      toValue: SHEET_H,
      duration: 200,
      useNativeDriver: true,
    }).start(() => onClose());
  }, [translateY, SHEET_H, onClose]);

  const fetchMyPlanets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/planet/getMyPlanets");
      const list = Array.isArray(res.data) ? res.data : [];
      setPlanets(list);
    } catch (e) {
      setPlanets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // visible 켜질 때: 데이터 fetch + 애니메이션
  useEffect(() => {
    if (!visible) return;
    fetchMyPlanets();
    openAnim();
  }, [visible, fetchMyPlanets, openAnim]);

  const canSubmit = useMemo(() => {
    if (!maxSelect) return true;
    return selectedPlanetIds.length <= maxSelect;
  }, [selectedPlanetIds.length, maxSelect]);

  const handleConfirm = async () => {
    if (!canSubmit) return;
    if (onSubmit) {
      await onSubmit(selectedPlanetIds);
    }
    closeAnim();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={closeAnim}
    >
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
          <View className="items-center pb-5">
            <View className="w-12 h-1.5 rounded-full bg-[#E6E6E6]" />
          </View>

          <Text className="text-[#495B89] text-xl font-bold text-center">
            {title}
          </Text>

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
                        onPress={() => {
                          if (maxSelect && !isOn && selectedPlanetIds.length >= maxSelect)
                            return;
                          onTogglePlanet(p.id);
                        }}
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