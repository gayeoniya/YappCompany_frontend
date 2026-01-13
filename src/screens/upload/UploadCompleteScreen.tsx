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
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { UploadStackParamList, UploadNavigationProp } from "./uploadTypes";
import MemoCard from "@/src/components/ui/MemoCard";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import api from "@/src/api/api";
import AlarmModal from "@/src/components/ui/AlarmModal";

type Props = NativeStackScreenProps<UploadStackParamList, "Complete">;

type EmotionItem = {
  id: number;
  label: string;
  source: any;
};

// ✅ Planet type (Swagger 기준)
type PlanetItem = {
  id: number;
  name: string;
  image: number;
  created_at: string;
};

// ✅ Friend type (Swagger 캡쳐 기준)
type FriendItem = {
  id: number; // 친구 관계 id(추정)
  user_ID: string; // receiver_id로 사용할 값(캡쳐에 user_ID)
  user_name: string;
  profile_img?: string | null;
  intro?: string | null;
};

const EMOTIONS: EmotionItem[] = [
  { id: 0, label: "기쁨", source: require("@/src/assets/planet/joy_orb.png") },
  { id: 1, label: "슬픔", source: require("@/src/assets/planet/sad_orb.png") },
  {
    id: 2,
    label: "웃김",
    source: require("@/src/assets/planet/laugh_orb.png"),
  },
  {
    id: 3,
    label: "화남",
    source: require("@/src/assets/planet/angry_orb.png"),
  },
  { id: 4, label: "불안", source: require("@/src/assets/planet/fear_orb.png") },
  {
    id: 5,
    label: "설렘",
    source: require("@/src/assets/planet/romantic_orb.png"),
  },
  {
    id: 6,
    label: "놀람",
    source: require("@/src/assets/planet/surprise_orb.png"),
  },

  // (0~27 매핑용 더미들 유지)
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

const getPlanetImageSource = (imageIndex: number) => {
  switch (imageIndex) {
    case 0:
      return require("@/src/assets/planet_img/planet_0.png");
    case 1:
      return require("@/src/assets/planet_img/planet_1.png");
    case 2:
      return require("@/src/assets/planet_img/planet_2.png");
    case 3:
      return require("@/src/assets/planet_img/planet_3.png");
    case 4:
      return require("@/src/assets/planet_img/planet_4.png");
    default:
      return require("@/src/assets/planet_img/planet_5.png");
  }
};

const getFinalEmotionCode = (ids: number[]): number => {
  if (ids.length === 0) return 0;
  if (ids.length === 1) return ids[0];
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

const TRASH_ICON = require("@/src/assets/img/go_back.png");

const ROW_HEIGHT = 104;
const VISIBLE_ROWS = 2;
const LIST_HEIGHT = ROW_HEIGHT * VISIBLE_ROWS;

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const COLS = 4;
const GAP_X = 14;
const ITEM_W = Math.floor(
  (SCREEN_WIDTH - 48 /* px-6*2 */ - GAP_X * (COLS - 1)) / COLS
);

// 카드(아이콘+이름) 크기: 이름이 박스 안에 들어가도록
const CARD_W = 80;
const CARD_PAD_Y = 10;

function idsToLabel(ids: number[]) {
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
  
  // 성공 모달 상태
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);

  // 삭제 모달 상태
  const [isDiscardModalVisible, setIsDiscardModalVisible] = useState(false);

  const [savedEmotionIds, setSavedEmotionIds] = useState<number[]>([
    emotion_code,
  ]);
  const [selected, setSelected] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 감정 바텀시트
  const [sheetVisible, setSheetVisible] = useState(false);

  // is_core
  const [isCore, setIsCore] = useState<0 | 1>(0);

  // 행성 바텀시트
  const [planetSheetVisible, setPlanetSheetVisible] = useState(false);
  const [planetsLoading, setPlanetsLoading] = useState(false);
  const [planets, setPlanets] = useState<PlanetItem[]>([]);
  const [selectedPlanetIds, setSelectedPlanetIds] = useState<number[]>([]);

  // ✅ 친구 바텀시트
  const [friendSheetVisible, setFriendSheetVisible] = useState(false);
  const [friendsLoading, setFriendsLoading] = useState(false);
  const [friends, setFriends] = useState<FriendItem[]>([]);
  const [selectedFriendIds, setSelectedFriendIds] = useState<string[]>([]); // user_ID들

  // 애니메이션
  const screenH = Dimensions.get("window").height;

  const SHEET_H = Math.min(460, Math.floor(screenH * 0.55));
  const translateY = useRef(new Animated.Value(SHEET_H)).current;

  const PLANET_SHEET_H = Math.min(420, Math.floor(screenH * 0.48));
  const translateYPlanet = useRef(new Animated.Value(PLANET_SHEET_H)).current;

  // ✅ 친구 시트 애니메이션
  const FRIEND_SHEET_H = Math.min(520, Math.floor(screenH * 0.62));
  const translateYFriend = useRef(new Animated.Value(FRIEND_SHEET_H)).current;

  const finalEmotionCode = useMemo(
    () => getFinalEmotionCode(savedEmotionIds),
    [savedEmotionIds]
  );

  const emotionLabelText = useMemo(
    () => idsToLabel(savedEmotionIds),
    [savedEmotionIds]
  );

  // ---------------------------
  // 감정 시트 open/close
  // ---------------------------
  const openSheet = () => {
    setSelected([]);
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

  // ---------------------------
  // 행성 목록
  // ---------------------------
  const fetchMyPlanets = useCallback(async () => {
    setPlanetsLoading(true);
    try {
      const res = await api.get("/planet/getMyPlanets");
      setPlanets(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setPlanets([]);
    } finally {
      setPlanetsLoading(false);
    }
  }, []);

  const openPlanetSheet = useCallback(async () => {
    await fetchMyPlanets();
    setPlanetSheetVisible(true);
    Animated.timing(translateYPlanet, {
      toValue: 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [fetchMyPlanets, translateYPlanet]);

  const closePlanetSheet = useCallback(() => {
    Animated.timing(translateYPlanet, {
      toValue: PLANET_SHEET_H,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setPlanetSheetVisible(false));
  }, [translateYPlanet]);

  const togglePlanetSelect = useCallback((planetId: number) => {
    setSelectedPlanetIds((prev) =>
      prev.includes(planetId)
        ? prev.filter((id) => id !== planetId)
        : [...prev, planetId]
    );
  }, []);

  // ---------------------------
  // ✅ 친구 목록
  // ---------------------------
  const fetchFriendList = useCallback(async () => {
    setFriendsLoading(true);
    try {
      // ✅ swagger 기준: /friend/list
      const res = await api.get("/friend/list");
      const arr = Array.isArray(res.data) ? (res.data as FriendItem[]) : [];
      setFriends(arr);
    } catch (e) {
      setFriends([]);
    } finally {
      setFriendsLoading(false);
    }
  }, []);

  const openFriendSheet = useCallback(async () => {
    await fetchFriendList();

    setFriendSheetVisible(true);
    Animated.timing(translateYFriend, {
      toValue: 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [fetchFriendList, translateYFriend]);

  const closeFriendSheet = useCallback(() => {
    Animated.timing(translateYFriend, {
      toValue: FRIEND_SHEET_H,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setFriendSheetVisible(false));
  }, [translateYFriend]);

  const toggleFriendSelect = useCallback((receiverId: string) => {
    setSelectedFriendIds((prev) =>
      prev.includes(receiverId)
        ? prev.filter((id) => id !== receiverId)
        : [...prev, receiverId]
    );
  }, []);

  // ---------------------------
  // 감정 선택 토글/적용
  // ---------------------------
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

  // ---------------------------
  // ✅ 공통: 기억 생성 -> memoryId 반환
  // ---------------------------
  const createMemoryReturnId = useCallback(async (): Promise<number> => {
    const formData = new FormData();
    formData.append("emotion", finalEmotionCode.toString());
    formData.append("content", text);
    formData.append("is_core", isCore.toString());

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

    const memoryId =
      response?.data?.memory?.id ??
      response?.data?.id ??
      response?.data?.memory_id;

    if (!memoryId) throw new Error("MEMORY_ID_NOT_FOUND");
    return Number(memoryId);
  }, [finalEmotionCode, text, isCore, image]);

  // ✅ 공통: 행성 추가
  const addMemoryToSelectedPlanets = useCallback(
    async (memoryId: number) => {
      if (selectedPlanetIds.length === 0) return;
      await Promise.all(
        selectedPlanetIds.map((planetId) =>
          api.post("/planet/addMemoryToPlanet", {
            planet_id: planetId,
            memory_id: memoryId,
          })
        )
      );
    },
    [selectedPlanetIds]
  );

  // ✅ 공통: 친구 공유
  const shareMemoryToFriends = useCallback(
    async (memoryId: number, receiverIds: string[]) => {
      if (receiverIds.length === 0) return;
      // swagger 예시: { memory_id: "string", receiver_id: "string" }
      await Promise.all(
        receiverIds.map((rid) =>
          api.post("/friend/share", {
            memory_id: String(memoryId),
            receiver_id: rid,
          })
        )
      );
    },
    []
  );

  // ---------------------------
  // 하단 확인(내 저장)
  // ---------------------------
  const handleSaveMemory = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const memoryId = await createMemoryReturnId();

      // 1) 행성 추가
      await addMemoryToSelectedPlanets(memoryId);

      // 2) 친구 선택이 있으면 공유까지
      if (selectedFriendIds.length > 0) {
        await shareMemoryToFriends(memoryId, selectedFriendIds);
      }

      setIsSuccessModalVisible(true);

    } catch (error) {
      Alert.alert("오류", "저장에 실패했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------------------------
  // 휴지통(임시 삭제)
  // ---------------------------
  const handleDiscard = () => {
    if (isSubmitting) return;
    setIsDiscardModalVisible(true);
  };

  // ---------------------------
  // 안드로이드 뒤로가기 처리(시트 우선 닫기)
  // ---------------------------
  useEffect(() => {
    const backAction = () => {
      if (friendSheetVisible) {
        closeFriendSheet();
        return true;
      }
      if (planetSheetVisible) {
        closePlanetSheet();
        return true;
      }
      if (sheetVisible) {
        closeSheet();
        return true;
      }
      handleDiscard();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [
    sheetVisible,
    planetSheetVisible,
    friendSheetVisible,
    closePlanetSheet,
    closeFriendSheet,
    navigation,
  ]);

  return (
    <>
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 bg-white px-6 justify-between"
      >
        {/* 뒤로/삭제 */}
        <View
          style={{
            position: "absolute",
            left: 12,
            top: Math.max(insets.top, 12),
            zIndex: 50,
          }}
        >
          <TouchableOpacity
            onPress={handleDiscard}
            disabled={isSubmitting}
            activeOpacity={0.7}
            style={{
              width: 40,
              height: 40,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Image
              source={TRASH_ICON}
              style={{
                width: 24,
                height: 24,
                opacity: isSubmitting ? 0.4 : 1,
              }}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        {/* 상단 문구 */}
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

        {/* 메모 카드 */}
        <View className="flex-1 justify-center items-center w-full">
          <View className="w-full -mt-4">
            <MemoCard
              emotion={finalEmotionCode}
              content={text}
              photo_url={image ?? undefined}
              created_at={new Date().toISOString()}
              onHeartPress={(liked: boolean) => setIsCore(liked ? 1 : 0)}
              onPlanetPress={openPlanetSheet}
              // ✅ ADD: 메모 하단 오른쪽 아이콘(공유) -> 친구 바텀시트 오픈
              onSendPress={openFriendSheet}
            />
          </View>
        </View>

        {/* 하단 확인 버튼(내 저장) */}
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
              <Text className="text-white text-lg font-bold">저장</Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
      {/* ===================== 저장 성공 알람 모달 ===================== */}
      <AlarmModal
        isVisible={isSuccessModalVisible}
        onClose={() => {
            setIsSuccessModalVisible(false);
            navigation.getParent()?.goBack(); // 배경 눌러도 뒤로가기
          }}
        onConfirm={() => {
          setIsSuccessModalVisible(false);
          navigation.getParent()?.goBack(); // 모달 확인 후 이전 화면으로 이동
        }}
        title="기억 저장 성공"
        description="기억이 저장되었습니다"
        confirmText="확인"
        hideCancel={true} // 성공 알림이므로 취소 버튼 숨김
      />
      {/* ===================== 삭제 확인 알람 모달  ===================== */}
      <AlarmModal
        isVisible={isDiscardModalVisible}
        onClose={() => setIsDiscardModalVisible(false)} // 취소 시 닫기만 함
        onConfirm={() => {
          setIsDiscardModalVisible(false);
          navigation.getParent()?.goBack(); // 확인(삭제) 시 뒤로 가기 실행
        }}
        title="기억을 삭제할까요?"
        description={"정말 삭제하시겠습니까?\n작성한 내용은 저장되지 않습니다."}
        confirmText="삭제"
        cancelText="취소"
      />
      {/* ===================== 감정 바텀시트 ===================== */}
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

      {/* ===================== 행성 바텀시트 ===================== */}
      <Modal
        visible={planetSheetVisible}
        transparent
        animationType="none"
        onRequestClose={closePlanetSheet}
      >
        <Pressable
          className="flex-1"
          style={{ backgroundColor: "rgba(0,0,0,0.2)" }}
          onPress={closePlanetSheet}
        />

        <Animated.View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            transform: [{ translateY: translateYPlanet }],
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
              기억 섬에 추가하기
            </Text>

            <View className="mt-10">
              {planetsLoading ? (
                <ActivityIndicator />
              ) : planets.length === 0 ? (
                <Text className="text-center text-[#9A9A9A]">
                  아직 만든 행성이 없어요.
                </Text>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View className="flex-row">
                    {planets.map((p) => {
                      const isOn = selectedPlanetIds.includes(p.id);
                      return (
                        <Pressable
                          key={p.id}
                          onPress={() => togglePlanetSelect(p.id)}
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
                            source={getPlanetImageSource(p.image)}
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
              onPress={closePlanetSheet}
              className="mt-10 w-full py-4 rounded-2xl items-center bg-[#A29AE8]"
            >
              <Text className="text-white text-lg font-bold">선택</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Modal>

      {/* ===================== ✅ 친구에게 보내기 바텀시트 ===================== */}
      <Modal
        visible={friendSheetVisible}
        transparent
        animationType="none"
        onRequestClose={closeFriendSheet}
      >
        {/* 바깥 영역 탭 시 닫기 */}
        <Pressable
          className="flex-1"
          style={{ backgroundColor: "rgba(0,0,0,0.25)" }}
          onPress={closeFriendSheet}
        />

        <Animated.View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            transform: [{ translateY: translateYFriend }],
          }}
        >
          <View
            style={{ paddingBottom: Math.max(insets.bottom, 16) }}
            className="bg-white rounded-t-[32px] px-6 pt-4"
          >
            {/* 핸들 */}
            <View className="items-center pb-4">
              <View className="w-12 h-1.5 rounded-full bg-[#E6E6E6]" />
            </View>

            {/* 타이틀/서브 */}
            <Text className="text-[#495B89] text-xl font-extrabold text-center">
              친구에게 보내기
            </Text>
            <Text className="text-[#B2B2B2] text-[13px] font-bold text-center mt-2">
              함께 기억할 친구를 선택해주세요.
            </Text>

            {/* 목록 (4열, 2줄 높이 제한) */}
            <View className="mt-6" style={{ height: LIST_HEIGHT }}>
              {friendsLoading ? (
                <View className="flex-1 items-center justify-center">
                  <ActivityIndicator />
                </View>
              ) : friends.length === 0 ? (
                <View className="flex-1 items-center justify-center">
                  <Text className="text-[#9A9A9A] font-bold">
                    친구가 없어요.
                  </Text>
                </View>
              ) : (
                <ScrollView showsVerticalScrollIndicator={false}>
                  <View
                    className="flex-row flex-wrap"
                    style={{ columnGap: GAP_X, rowGap: 18 }}
                  >
                    {friends.map((f) => {
                      const isOn = selectedFriendIds.includes(f.user_ID);

                      return (
                        <TouchableOpacity
                          key={`${f.user_ID}-${f.id}`}
                          onPress={() => toggleFriendSelect(f.user_ID)}
                          activeOpacity={0.8}
                          style={{ width: ITEM_W, alignItems: "center" }}
                        >
                          {/* 아이콘 + 이름을 같은 박스 안에 */}
                          <View
                            className={`items-center justify-center rounded-3xl ${
                              isOn ? "bg-[#EFEFEF]" : "bg-transparent"
                            }`}
                            style={{
                              width: CARD_W,
                              paddingVertical: CARD_PAD_Y,
                            }}
                          >
                            {/* 프로필 */}
                            {f.profile_img ? (
                              <Image
                                source={{ uri: f.profile_img }}
                                style={{
                                  width: 42,
                                  height: 42,
                                  borderRadius: 21,
                                }}
                              />
                            ) : (
                              // 기본 아이콘(원하면 프로젝트 기본 프로필 이미지로 교체 가능)
                              <View
                                style={{
                                  width: 34,
                                  height: 34,
                                  borderRadius: 17,
                                  borderWidth: 2,
                                  borderColor: "#111",
                                }}
                              />
                            )}

                            {/* 이름: 박스 내부 */}
                            <Text
                              className="mt-2 font-bold text-[13px] text-[#111]"
                              numberOfLines={1}
                            >
                              {f.user_name}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>
              )}
            </View>

            {/* 보내기 버튼 (디자인만 동일 / 동작은 '선택완료') */}
            <TouchableOpacity
              onPress={closeFriendSheet}
              disabled={selectedFriendIds.length === 0}
              className={`mt-6 w-full py-4 rounded-2xl items-center ${
                selectedFriendIds.length > 0 ? "bg-[#A29AE8]" : "bg-[#D7D3F3]"
              }`}
            >
              <Text className="text-white text-[16px] font-extrabold">
                보내기
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Modal>
    </>
  );
}
