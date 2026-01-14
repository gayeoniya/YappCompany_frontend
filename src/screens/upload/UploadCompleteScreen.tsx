import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  BackHandler,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { UploadStackParamList, UploadNavigationProp } from "./uploadTypes";
import { useMemoryUpload } from "@/src/hooks/useMemoryUpload";
// import { useAlert } from "@/src/context/AlertContext"; // ❌ 전역 알림 제거 (모달 충돌 방지)

// Components
import MemoCard from "@/src/components/ui/MemoCard";
import AlarmModal from "@/src/components/ui/AlarmModal"; // ✅ 로컬 모달 직접 사용
import PlanetPickerModal from "@/src/components/ui/PlanetPickerModal";
import FriendShareModal from "@/src/components/ui/FriendShareModal";
import EmotionPickerModal, {
  EMOTIONS,
} from "@/src/components/ui/EmotionPickerModal";

// Icons
import { LeftArrowIcon } from "@/src/components/icons";

type Props = NativeStackScreenProps<UploadStackParamList, "Complete">;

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
  const { text, image, emotion_code, emotion_labels } = route.params;
  const [displayEmotionLabels, setDisplayEmotionLabels] = useState<string[]>(
    Array.isArray(emotion_labels) ? emotion_labels : []
  );

  // const { showAlert } = useAlert(); // ❌ 사용 안 함

  const { state, actions } = useMemoryUpload({
    text,
    image: image ?? undefined,
    initialEmotionCode: emotion_code,
  });

  // --- [UI State] ---
  const [isEmotionModalOpen, setIsEmotionModalOpen] = useState(false);
  const [isPlanetModalOpen, setIsPlanetModalOpen] = useState(false);
  const [isFriendModalOpen, setIsFriendModalOpen] = useState(false);
  const [tempSelectedEmotions, setTempSelectedEmotions] = useState<number[]>(
    []
  );

  // ✅ [복구] 로컬 모달 상태 관리
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);
  const [isDiscardModalVisible, setIsDiscardModalVisible] = useState(false);
  const [isErrorModalVisible, setIsErrorModalVisible] = useState(false);

  // --- Handlers ---
  const openEmotionModal = () => {
    setTempSelectedEmotions([]);
    setIsEmotionModalOpen(true);
  };
  const handleToggleTempEmotion = (id: number) => {
    setTempSelectedEmotions((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return prev;
      return [...prev, id];
    });
  };
  const handleConfirmEmotion = () => {
    if (tempSelectedEmotions.length === 0) return;

    // 1. 저장/계산용 상태 업데이트
    actions.updateEmotions(tempSelectedEmotions);

    // 2. ✅ 화면 표시용 라벨 즉시 계산
    const labels = tempSelectedEmotions
      .map((id) => EMOTIONS.find((e) => e.id === id)?.label)
      .filter((v): v is string => Boolean(v));

    setDisplayEmotionLabels(labels);

    setIsEmotionModalOpen(false);
  };

  const openPlanetModal = () => {
    actions.fetchPlanets();
    setIsPlanetModalOpen(true);
  };
  const openFriendModal = () => {
    actions.fetchFriends();
    setIsFriendModalOpen(true);
  };

  // ✅ 저장 핸들러 (로컬 모달 열기)
  const handleSavePress = async () => {
    try {
      const success = await actions.submitMemory();
      if (success) {
        setIsSuccessModalVisible(true);
      }
    } catch (e) {
      // 기존 Native Alert 제거
      // Alert.alert("오류", "저장에 실패했습니다. 잠시 후 다시 시도해주세요.");

      // Custom AlarmModal 띄우기
      setIsErrorModalVisible(true);
    }
  };

  // ✅ 취소 핸들러 (로컬 모달 열기)
  const handleDiscard = () => {
    if (state.isSubmitting) return;
    setIsDiscardModalVisible(true); // 직접 true로 설정
  };

  // 성공 모달 확인 시 이동
  const handleSuccessConfirm = () => {
    setIsSuccessModalVisible(false);
    navigation.getParent()?.goBack();
  };

  // 삭제 모달 확인 시 이동
  const handleDiscardConfirm = () => {
    setIsDiscardModalVisible(false);
    navigation.getParent()?.goBack();
  };

  useEffect(() => {
    const backAction = () => {
      if (isEmotionModalOpen) {
        setIsEmotionModalOpen(false);
        return true;
      }
      if (isPlanetModalOpen) {
        setIsPlanetModalOpen(false);
        return true;
      }
      if (isFriendModalOpen) {
        setIsFriendModalOpen(false);
        return true;
      }

      handleDiscard(); // 모달이 없으면 삭제 확인창 띄움
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [isEmotionModalOpen, isPlanetModalOpen, isFriendModalOpen]);

  const mappedFriends = useMemo(
    () =>
      state.friends.map((f) => ({
        id: f.user_ID,
        name: f.user_name,
        avatarUri: f.profile_img,
      })),
    [state.friends]
  );

  const emotionLabelText = useMemo(
    () =>
      displayEmotionLabels.length > 0
        ? displayEmotionLabels.join(", ")
        : "미지정",
    [displayEmotionLabels]
  );

  return (
    <>
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 bg-white px-6 justify-between"
      >
        {/* 1. 상단 뒤로가기 */}
        <View
          className="absolute left-3 z-[100]"
          style={{ top: Math.max(insets.top, 12) }}
        >
          <TouchableOpacity
            onPress={handleDiscard}
            disabled={state.isSubmitting}
            activeOpacity={0.7}
            className="w-12 h-12 items-center justify-center bg-transparent"
          >
            <LeftArrowIcon
              size={24}
              color={state.isSubmitting ? "#D1D1D1" : "#4A5086"}
            />
          </TouchableOpacity>
        </View>

        {/* 2. 메인 텍스트 */}
        <View className="items-center pt-14">
          <Text className="text-2xl font-bold text-[#4A5086] text-center">
            이 찰나에서 느껴진 감정은{"\n"}
            <Text className="text-[#A29AE8]">{`'${emotionLabelText}'`}</Text>
            이에요.
          </Text>
          <TouchableOpacity
            className="mt-3 py-2"
            onPress={openEmotionModal}
            activeOpacity={0.7}
          >
            <Text className="text-2sm text-[#9A9A9A] underline">
              이 감정이 맞지 않나요?
            </Text>
          </TouchableOpacity>
        </View>

        {/* 3. 메모 카드 */}
        <View className="flex-1 justify-center items-center w-full">
          <View className="w-full -mt-4">
            <MemoCard
              emotion={state.finalEmotionCode}
              content={text}
              photo_url={image ?? undefined}
              created_at={new Date().toISOString()}
              isLiked={state.isCore === 1}
              onHeartPress={() => actions.toggleIsCore(state.isCore === 0)}
              onPlanetPress={openPlanetModal}
              onSendPress={openFriendModal}
              showHeart={true}
              showPlanet={true}
              showSend={true}
              showTrash={false}
            />
          </View>
        </View>

        {/* 4. 저장 버튼 */}
        <View className="pb-4">
          <TouchableOpacity
            onPress={handleSavePress}
            disabled={state.isSubmitting}
            className={`w-full h-14 rounded-2xl items-center justify-center ${
              state.isSubmitting ? "bg-gray-300" : "bg-[#A29AE8]"
            }`}
          >
            {state.isSubmitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white text-lg font-bold">저장</Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* ===================== MODALS ===================== */}

      <EmotionPickerModal
        visible={isEmotionModalOpen}
        onClose={() => setIsEmotionModalOpen(false)}
        selectedIds={tempSelectedEmotions}
        onToggle={handleToggleTempEmotion}
        onConfirm={handleConfirmEmotion}
      />

      <PlanetPickerModal
        visible={isPlanetModalOpen}
        onClose={() => setIsPlanetModalOpen(false)}
        planets={state.planets}
        selectedPlanetIds={state.selectedPlanetIds}
        onTogglePlanet={actions.togglePlanet}
      />

      <FriendShareModal
        visible={isFriendModalOpen}
        onClose={() => setIsFriendModalOpen(false)}
        friends={mappedFriends}
        loading={state.isFriendsLoading}
        selectedFriendIds={state.selectedFriendIds}
        onToggleFriend={actions.toggleFriend}
        onSubmit={() => setIsFriendModalOpen(false)}
      />

      {/* ✅ [복구] 로컬 AlarmModal 배치 (이제 무조건 뜹니다) */}
      <AlarmModal
        isVisible={isSuccessModalVisible}
        onClose={handleSuccessConfirm}
        onConfirm={handleSuccessConfirm}
        title="기억 저장 성공"
        description="기억이 저장되었습니다"
        confirmText="확인"
        hideCancel={true}
      />

      <AlarmModal
        isVisible={isDiscardModalVisible}
        onClose={() => setIsDiscardModalVisible(false)}
        onConfirm={handleDiscardConfirm}
        title="기억을 삭제할까요?"
        description={"정말 삭제하시겠습니까?\n작성한 내용은 저장되지 않습니다."}
        confirmText="삭제"
        cancelText="취소"
      />

      <AlarmModal
        isVisible={isErrorModalVisible}
        onClose={() => setIsErrorModalVisible(false)}
        onConfirm={() => setIsErrorModalVisible(false)} // 확인 누르면 닫기만 함
        title="저장 실패"
        description={"저장에 실패했습니다.\n잠시 후 다시 시도해주세요."}
        confirmText="확인"
        hideCancel={true} // 취소 버튼 숨김 (확인만 있으면 됨)
      />
    </>
  );
}
