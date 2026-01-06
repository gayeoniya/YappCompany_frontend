import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  BackHandler,
  Modal,
  Pressable,
  Animated,
  Dimensions,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import MemoCard from "@/src/components/memo";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

type EmotionItem = {
  id: number;
  label: string;
  source: any;
};

const EMOTIONS: EmotionItem[] = [
  { id: 0, label: "기쁨", source: require("@/src/assets/img/슬픔.png") },
  { id: 1, label: "슬픔", source: require("@/src/assets/img/슬픔.png") },
  { id: 2, label: "웃김", source: require("@/src/assets/img/슬픔.png") },
  { id: 3, label: "화남", source: require("@/src/assets/img/슬픔.png") },
  { id: 4, label: "불안", source: require("@/src/assets/img/슬픔.png") },
  { id: 5, label: "설렘", source: require("@/src/assets/img/슬픔.png") },
  { id: 6, label: "놀람", source: require("@/src/assets/img/슬픔.png") },
];

function idsToLabel(ids: number[]) {
  const labels = ids
    .map((id) => EMOTIONS.find((e) => e.id === id)?.label)
    .filter((v): v is string => Boolean(v));
  return labels.length ? labels.join(", ") : "미지정";
}

export default function UploadCompleteScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  /**
   * ✅ Gemini 결과(예측 감정) → 화면 상단에 보여줄 "현재 감정"
   * - 1개/2개 모두 가능
   * - 이 값은 "선택" 버튼을 눌렀을 때만 변경됨
   */
  const [savedEmotionIds, setSavedEmotionIds] = useState<number[]>([0]); // 예: [기쁨] or [웃김, 슬픔]

  // 임시 메모 데이터(실제로는 route.params로 받을 가능성이 큼)
  const memoryData = useMemo(
    () => ({
      content: "와 진짜 오늘 농구 찢었따ㅏ 던지기만 하면 3점슛이 들어가네 ㅋㅋ",
      photo_url:
        "https://cdn.royalcanin-weshare-online.io/uD_H93oBRYZmsWpcK7dZ/v5/bp-lot-1-shiba-couleur-human",
      created_at: new Date().toISOString(),
    }),
    []
  );

  const handleClose = () => {
    navigation.getParent()?.goBack();
  };

  /**
   * =========================
   * ✅ Bottom Sheet (편집용)
   * =========================
   */
  const [sheetVisible, setSheetVisible] = useState(false);

  // ✅ 바텀시트는 "수정" 목적이므로 처음엔 아무것도 선택되지 않게
  const [selected, setSelected] = useState<number[]>([]); // 최대 2개

  const screenH = Dimensions.get("window").height;
  const SHEET_H = Math.min(460, Math.floor(screenH * 0.55));
  const translateY = useRef(new Animated.Value(SHEET_H)).current;

  // ✅ 상단 텍스트는 "선택 버튼을 눌렀을 때만" 바뀌므로 savedEmotionIds만 봄
  const emotionLabelText = useMemo(
    () => idsToLabel(savedEmotionIds),
    [savedEmotionIds]
  );

  const openSheet = () => {
    // ✅ 열 때는 항상 선택 초기화 (기본 선택 없음)
    setSelected([]);

    setSheetVisible(true);
    translateY.setValue(SHEET_H);
    Animated.timing(translateY, {
      toValue: 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  };

  const closeSheet = () => {
    Animated.timing(translateY, {
      toValue: SHEET_H,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setSheetVisible(false);
      // ✅ 닫아도 savedEmotionIds는 그대로 (취소)
    });
  };

  const toggleSelect = (id: number) => {
    setSelected((prev) => {
      const exists = prev.includes(id);
      if (exists) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return prev; // 최대 2개
      return [...prev, id];
    });
  };

  // ✅ "선택" 버튼을 눌렀을 때만 상단 감정 변경
  const applyEmotion = () => {
    if (selected.length === 0) return;
    setSavedEmotionIds([...selected]);
    closeSheet();
  };

  /**
   * ✅ Android Back
   * - 시트 열려 있으면 닫기
   * - 아니면 화면 닫기
   */
  useEffect(() => {
    const backAction = () => {
      if (sheetVisible) {
        closeSheet();
        return true;
      }
      handleClose();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetVisible]);

  return (
    <>
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 bg-white px-6 justify-between"
      >
        {/* 1. 상단 텍스트 */}
        <View className="items-center pt-10">
          <Text className="text-2xl font-bold text-[#4A5086] text-center">
            이 찰나에서 느껴진 감정은{"\n"}
            <Text className="text-[#A29AE8]">{`'${emotionLabelText}'`}</Text>
            이에요.
          </Text>

          {/* 바텀시트 오픈 */}
          <TouchableOpacity
            className="mt-3 py-2"
            onPress={openSheet}
            activeOpacity={0.7}
          >
            <Text className="text-2sm text-[#9A9A9A] underline">
              이 감정이 맞지 않나요?
            </Text>
          </TouchableOpacity>
        </View>

        {/* 2. 메모 카드 */}
        <View className="flex-1 justify-center items-center w-full">
          <View className="w-full -mt-4">
            <MemoCard
              // ✅ MemoCard가 단일 emotion만 받는다면 대표 감정(첫 번째)
              emotion={savedEmotionIds[0] ?? 0}
              content={memoryData.content}
              photo_url={memoryData.photo_url}
              created_at={memoryData.created_at}
            />
          </View>
        </View>

        {/* 3. 하단 확인 버튼 (여기서 라우터 호출해서 DB 저장) */}
        <View className="pb-4">
          <TouchableOpacity
            onPress={() => {
              // ✅ 여기서 저장 API 호출하면 됨
              // 예: api.post("/memory/create", { emotions: savedEmotionIds, ... })
              handleClose();
            }}
            className="bg-[#A29AE8] w-full py-4 rounded-2xl items-center shadow-sm active:bg-[#9086e0]"
          >
            <Text className="text-white text-lg font-bold">확인</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* =========================
          ✅ Bottom Sheet Modal
         ========================= */}
      <Modal
        visible={sheetVisible}
        transparent
        animationType="none"
        onRequestClose={closeSheet}
      >
        {/* 배경(딤) - 누르면 취소(close) */}
        <Pressable
          className="flex-1"
          style={{ backgroundColor: "rgba(0,0,0,0.15)" }}
          onPress={closeSheet}
        />

        {/* 시트 본체 */}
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
            className="bg-white rounded-t-[28px] px-6 pt-4 shadow-2xl"
          >
            {/* 손잡이 */}
            <View className="items-center pb-7">
              <View className="w-12 h-1.5 rounded-full bg-[#E6E6E6]" />
            </View>

            <Text className="text-[#495B89] text-xl font-extrabold text-center">
              원하는 감정 구슬을 선택해주세요.
            </Text>
            <Text className="text-[#9A9A9A] text-sm text-center mt-2">
              감정은 최대 두 개까지 선택 가능해요.
            </Text>

            {/* 감정 그리드 (4 + 3) */}
            <View className="mt-8">
              <View className="flex-row justify-between">
                {EMOTIONS.slice(0, 4).map((e) => {
                  const isOn = selected.includes(e.id);
                  return (
                    <Pressable
                      key={e.id}
                      onPress={() => toggleSelect(e.id)}
                      style={{
                        width: "23%",
                        alignItems: "center",
                        paddingVertical: 10,
                        borderRadius: 16,
                        backgroundColor: isOn
                          ? "rgba(37, 41, 49, 0.05)"
                          : "transparent",
                      }}
                    >
                      <Image
                        source={e.source}
                        style={{ width: 62, height: 62 }}
                        resizeMode="contain"
                      />
                      <Text className="mt-2 text-[#4B4B4B] text-sm font-semibold">
                        {e.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View className="flex-row justify-between mt-4">
                {EMOTIONS.slice(4, 7).map((e, idx) => {
                  const isOn = selected.includes(e.id);
                  return (
                    <Pressable
                      key={e.id}
                      onPress={() => toggleSelect(e.id)}
                      style={{
                        width: "23%",
                        alignItems: "center",
                        paddingVertical: 10,
                        borderRadius: 16,
                        backgroundColor: isOn
                          ? "rgba(37, 41, 49, 0.05)"
                          : "transparent",
                        marginLeft: idx === 0 ? "12%" : 0,
                        marginRight: idx === 2 ? "12%" : 0,
                      }}
                    >
                      <Image
                        source={e.source}
                        style={{ width: 62, height: 62 }}
                        resizeMode="contain"
                      />
                      <Text className="mt-2 text-[#4B4B4B] text-sm font-semibold">
                        {e.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* 선택 버튼 */}
            <View className="mt-6">
              <TouchableOpacity
                onPress={applyEmotion}
                disabled={selected.length === 0}
                activeOpacity={0.85}
                className={`w-full py-4 rounded-2xl items-center ${
                  selected.length === 0 ? "bg-[#D7D3F3]" : "bg-[#A29AE8]"
                }`}
              >
                <Text className="text-white text-lg font-bold">선택</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </Modal>
    </>
  );
}
