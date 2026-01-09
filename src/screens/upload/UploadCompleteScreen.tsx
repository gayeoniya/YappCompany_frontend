import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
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
  Alert,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { UploadStackParamList, UploadNavigationProp } from "./uploadTypes"; //
import MemoCard from "@/src/components/memo";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import api from "@/src/api/api"; //

type Props = NativeStackScreenProps<UploadStackParamList, "Complete">;

type EmotionItem = {
  id: number;
  label: string;
  source: any;
};

const EMOTIONS: EmotionItem[] = [
  { id: 0, label: "기쁨", source: require("@/src/assets/planet/joy_orb.png") },
  { id: 1, label: "슬픔", source: require("@/src/assets/planet/sad_orb.png") },
  { id: 2, label: "웃김", source: require("@/src/assets/planet/laugh_orb.png") },
  { id: 3, label: "화남", source: require("@/src/assets/planet/angry_orb.png") },
  { id: 4, label: "불안", source: require("@/src/assets/planet/fear_orb.png") },
  { id: 5, label: "설렘", source: require("@/src/assets/planet/romantic_orb.png") },
  { id: 6, label: "놀람", source: require("@/src/assets/planet/surprise_orb.png") },
  { id: 7, label: "기쁨, 슬픔", source: require("@/src/assets/img/슬픔.png") },
  { id: 8, label: "기쁨, 웃김", source: require("@/src/assets/img/슬픔.png") },
  { id: 9, label: "기쁨, 화남", source: require("@/src/assets/img/슬픔.png") },
  { id: 10, label: "기쁨, 불안", source: require("@/src/assets/img/슬픔.png") },
  { id: 11, label: "기쁨, 설렘", source: require("@/src/assets/img/슬픔.png") },
  { id: 12, label: "기쁨, 놀람", source: require("@/src/assets/img/슬픔.png") },
  { id: 13, label: "슬픔, 웃김", source: require("@/src/assets/img/슬픔.png") },
  { id: 14, label: "슬픔, 화남", source: require("@/src/assets/img/슬픔.png") },
  { id: 15, label: "슬픔, 불안", source: require("@/src/assets/img/슬픔.png") },
  { id: 16, label: "슬픔, 설렘", source: require("@/src/assets/img/슬픔.png") },
  { id: 17, label: "슬픔, 놀람", source: require("@/src/assets/img/슬픔.png") },
  { id: 18, label: "웃김, 화남", source: require("@/src/assets/img/슬픔.png") },
  { id: 19, label: "웃김, 불안", source: require("@/src/assets/img/슬픔.png") },
  { id: 20, label: "웃김, 설렘", source: require("@/src/assets/img/슬픔.png") },
  { id: 21, label: "웃김, 놀람", source: require("@/src/assets/img/슬픔.png") },
  { id: 22, label: "화남, 불안", source: require("@/src/assets/img/슬픔.png") },
  { id: 23, label: "화남, 설렘", source: require("@/src/assets/img/슬픔.png") },
  { id: 24, label: "화남, 놀람", source: require("@/src/assets/img/슬픔.png") },
  { id: 25, label: "불안, 설렘", source: require("@/src/assets/img/슬픔.png") },
  { id: 26, label: "불안, 놀람", source: require("@/src/assets/img/슬픔.png") },
  { id: 27, label: "설렘, 놀람", source: require("@/src/assets/img/슬픔.png") },
];

/**
 * 2. 복합 감정 매핑 함수 (0~27)
 * 선택된 기본 감정들을 조합하여 최종 정수 코드를 반환합니다.
 */
const getFinalEmotionCode = (ids: number[]): number => {
  if (ids.length === 0) return 0;
  if (ids.length === 1) return ids[0];

  // 순서와 상관없이 매핑하기 위해 정렬 (예: [1, 0] -> "0,1")
  const sorted = [...ids].sort((a, b) => a - b);
  const key = sorted.join(",");

  const mapping: { [key: string]: number } = {
    "0,1": 7,
    "0,2": 8,
    "0,3": 9,
    "0,4": 10,
    "0,5": 11,
    "0,6": 12,
    "1,2": 13,
    "1,3": 14,
    "1,4": 15,
    "1,5": 16,
    "1,6": 17,
    "2,3": 18,
    "2,4": 19,
    "2,5": 20,
    "2,6": 21,
    "3,4": 22,
    "3,5": 23,
    "3,6": 24,
    "4,5": 25,
    "4,6": 26,
    "5,6": 27,
  };

  return mapping[key] ?? ids[0];
};

/**
 * 3. 라벨 변환 함수
 * 사용자가 어떤 순서로 선택하든 항상 기쁨->슬픔 순서(ID 순서)로 표시합니다.
 */
function idsToLabel(ids: number[]) {
  // 선택된 ID들을 오름차순으로 정렬하여 텍스트 순서를 고정함
  const sortedIds = [...ids].sort((a, b) => a - b);
  const labels = sortedIds
    .map((id) => EMOTIONS.find((e) => e.id === id)?.label)
    .filter((v): v is string => Boolean(v));
  return labels.length ? labels.join(", ") : "미지정";
}

export default function UploadCompleteScreen({ route }: Props) {
  const navigation = useNavigation<UploadNavigationProp>();
  const insets = useSafeAreaInsets();
  const { text, image, emotion_code } = route.params;

  // 상태 관리: 기본 감정 ID(0~6) 배열을 저장함
  const [savedEmotionIds, setSavedEmotionIds] = useState<number[]>([
    emotion_code,
  ]);
  const [selected, setSelected] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);

  // 애니메이션 관련
  const screenH = Dimensions.get("window").height;
  const SHEET_H = Math.min(460, Math.floor(screenH * 0.55));
  const translateY = useRef(new Animated.Value(SHEET_H)).current;

  // ✅ UI 및 서버 전송에 쓰일 최종 매핑 코드 (0~27) 계산
  const finalEmotionCode = useMemo(
    () => getFinalEmotionCode(savedEmotionIds),
    [savedEmotionIds]
  );

  // 상단에 표시될 감정 텍스트 (정렬된 순서)
  const emotionLabelText = useMemo(
    () => idsToLabel(savedEmotionIds),
    [savedEmotionIds]
  );

  const openSheet = () => {
    setSelected([]); // 열 때는 항상 초기화
    setSheetVisible(true);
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
    }).start(() => setSheetVisible(false));
  };

  const toggleSelect = useCallback((id: number) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return prev;
      return [...prev, id];
    });
  }, []);

  const applyEmotion = () => {
    if (selected.length === 0) return;
    setSavedEmotionIds([...selected]);
    closeSheet();
  };

  const handleSaveMemory = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      // ✅ 최종 매핑된 정수 코드를 서버로 전송
      formData.append("emotion", finalEmotionCode.toString());
      formData.append("content", text);
      if (image) {
        formData.append("photo", {
          uri: image,
          name: "memory.jpg",
          type: "image/jpeg",
        } as any);
      }
      const response = await api.post("/memory/create", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (response.status === 200 || response.status === 201) {
        Alert.alert("성공", "기억이 저장되었습니다.");
        navigation.getParent()?.goBack();
      }
    } catch (error) {
      Alert.alert("오류", "저장에 실패했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const backAction = () => {
      if (sheetVisible) {
        closeSheet();
        return true;
      }
      navigation.getParent()?.goBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [sheetVisible]);

  return (
    <>
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 bg-white px-6 justify-between"
      >
        <View className="items-center pt-10">
          <Text className="text-2xl font-bold text-[#4A5086] text-center">
            이 찰나에서 느껴진 감정은{"\n"}
            <Text className="text-[#A29AE8]">{`'${emotionLabelText}'`}</Text>
            이에요.
          </Text>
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

        {/* ✅ 메모 카드: 단일 ID가 아닌 최종 매핑 코드(0~27)를 전달하여 색상을 변경함 */}
        <View className="flex-1 justify-center items-center w-full">
          <View className="w-full -mt-4">
            <MemoCard
              emotion={finalEmotionCode}
              content={text}
              photo_url={image ?? undefined}
              created_at={new Date().toISOString()}
            />
          </View>
        </View>

        <View className="pb-4">
          <TouchableOpacity
            onPress={handleSaveMemory}
            disabled={isSubmitting}
            className={`w-full h-14 rounded-2xl items-center justify-center ${
              isSubmitting ? "bg-gray-300" : "bg-[#A29AE8]"
            }`}
          >
            {isSubmitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white text-lg font-bold">확인</Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <Modal
        visible={sheetVisible}
        transparent
        animationType="none"
        onRequestClose={closeSheet}
      >
        <Pressable
          className="flex-1"
          style={{ backgroundColor: "rgba(0,0,0,0.2)" }}
          onPress={closeSheet}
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
            <View className="items-center pb-8">
              <View className="w-12 h-1.5 rounded-full bg-[#E6E6E6]" />
            </View>
            <Text className="text-[#495B89] text-xl font-bold text-center">
              원하는 감정 구슬을 선택해주세요.
            </Text>
            <Text className="text-[#9A9A9A] text-sm text-center mt-2">
              최대 두 개까지 선택 가능해요.
            </Text>

            <View className="mt-8">
              <View className="flex-row justify-between mb-4">
                {EMOTIONS.slice(0, 4).map((e) => {
                  const isOn = selected.includes(e.id);
                  return (
                    <Pressable
                      key={e.id}
                      onPress={() => toggleSelect(e.id)}
                      style={{
                        width: "23%",
                        paddingVertical: 12,
                        borderRadius: 20,
                        backgroundColor: isOn
                          ? "rgba(37, 41, 49, 0.05)"
                          : "transparent",
                        alignItems: "center",
                      }}
                    >
                      <Image
                        source={e.source}
                        style={{ width: 56, height: 56 }}
                        resizeMode="contain"
                      />
                      <Text className={`mt-2 text-xs font-bold text-[#4B4B4B]`}>
                        {e.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <View className="flex-row justify-center space-x-4">
                {EMOTIONS.slice(4, 7).map((e) => {
                  const isOn = selected.includes(e.id);
                  return (
                    <Pressable
                      key={e.id}
                      onPress={() => toggleSelect(e.id)}
                      style={{
                        width: "23%",
                        paddingVertical: 12,
                        borderRadius: 20,
                        backgroundColor: isOn
                          ? "rgba(37, 41, 49, 0.05)"
                          : "transparent",
                        alignItems: "center",
                        marginHorizontal: 4,
                      }}
                    >
                      <Image
                        source={e.source}
                        style={{ width: 56, height: 56 }}
                        resizeMode="contain"
                      />
                      <Text className={`mt-2 text-xs font-bold text-[#4B4B4B]`}>
                        {e.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <TouchableOpacity
              onPress={applyEmotion}
              disabled={selected.length === 0}
              className={`mt-8 w-full py-4 rounded-2xl items-center ${
                selected.length === 0 ? "bg-[#D7D3F3]" : "bg-[#A29AE8]"
              }`}
            >
              <Text className="text-white text-lg font-bold">선택</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Modal>
    </>
  );
}
