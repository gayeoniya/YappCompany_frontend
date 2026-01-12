import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
  disabledPlanetIds?: number[];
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
  disabledPlanetIds = [],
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

  // 애니메이션 설정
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
      // 부모 컴포넌트에서 onSubmit이 성공하면 알람 모달을 띄우도록 연동하세요.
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
      {/* 배경 오버레이 */}
      <Pressable
        className="flex-1"
        style={{ backgroundColor: "rgba(0,0,0,0.25)" }}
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
          {/* 상단 핸들 표시 */}
          <View className="items-center pb-5">
            <View className="w-12 h-1.5 rounded-full bg-[#E6E6E6]" />
          </View>

          <Text className="text-[#495B89] text-xl font-bold text-center">
            {title}
          </Text>

          <View className="mt-10">
            {loading ? (
              <View className="py-10">
                <ActivityIndicator color="#A29AE8" />
              </View>
            ) : planets.length === 0 ? (
              <View className="py-10">
                <Text className="text-center text-[#9A9A9A] font-bold">
                  {emptyText}
                </Text>
              </View>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row px-1">
                  {planets.map((p) => {
                    const isDisabled = disabledPlanetIds.includes(p.id); // 이미 이 일기가 포함된 행성
                    const isOn = selectedPlanetIds.includes(p.id); // 현재 사용자가 터치해서 선택한 행성
                    const planetSource = getPlanetDesign(p.image || 1).source;

                    return (
                      <TouchableOpacity
                        key={p.id}
                        onPress={() => handlePlanetPress(p.id, isOn)}
                        disabled={isDisabled}
                        activeOpacity={0.8}
                        style={{
                          width: 100,
                          alignItems: "center",
                          marginRight: 14,
                          opacity: isDisabled ? 0.25 : 1, // 이미 보낸 건 흐리게 유지
                        }}
                      >
                        {/* 🟢 수정된 부분: isDisabled가 아닐 때만 isOn 배경색이 보이도록 조건 수정 */}
                        <View
                          className={`items-center justify-center rounded-[28px] ${
                            !isDisabled && isOn
                              ? "bg-[#EFEFEF]"
                              : "bg-transparent"
                          }`}
                          style={{
                            width: "100%",
                            paddingVertical: 18,
                          }}
                        >
                          <Text
                            className="text-[13px] text-[#4B4B4B] font-bold"
                            numberOfLines={1}
                          >
                            {p.name}
                          </Text>

                          <Image
                            source={planetSource}
                            style={{ width: 66, height: 66, marginTop: 10 }}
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

          {/* 하단 확인 버튼 */}
          <TouchableOpacity
            onPress={handleConfirm}
            disabled={!canSubmit}
            className={`mt-10 w-full py-4 rounded-2xl items-center ${
              canSubmit ? "bg-[#A29AE8]" : "bg-[#D7D3F3]"
            }`}
          >
            <Text className="text-white text-lg font-extrabold">
              {confirmText}
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
}
