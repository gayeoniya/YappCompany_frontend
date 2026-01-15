import React, { useMemo, useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  ImageBackground,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/src/navigation/types";

import { getSharedMemories } from "@/src/api/friend";
import { getBubbleImage } from "@/src/constants/bubble";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { BellIcon, LogoIcon } from "@/src/components/icons";
import { useAlert } from "@/src/context/AlertContext";
import HeaderAlarmButton from "@/src/components/ui/HeaderAlarmButton";

const FRIEND = require("@/src/assets/img/friendIcon.png");
const BG = require("@/src/assets/img/starball.png");

// ✅ [1] Bead 타입: API에서 sender_ID를 fromName으로 매핑해서 쓰고 있음
type Bead = {
  id: number;
  emotion: number;
  content: string;
  created_at: string;
  fromName: string; // 여기에 sender_ID가 들어감
  photo_url?: string;
};

// ... BeadStorage 컴포넌트 (변경 없음, 생략) ...
function BeadStorage({
  beads,
  onPressBead,
}: {
  beads: Bead[];
  onPressBead: (bead: Bead) => void;
}) {
  const slots = useMemo(() => {
    const filled: (Bead | null)[] = [...beads];
    while (filled.length < 5) filled.push(null);
    return filled;
  }, [beads]);

  return (
    <View className="w-full h-[81px] bg-white/45 border border-white/20 rounded-[40px] flex-row justify-between items-center px-4">
      {slots.map((bead, i) => (
        <View key={i} className="flex-1 items-center justify-center h-full">
          {bead ? (
            <TouchableOpacity
              onPress={() => onPressBead(bead)}
              activeOpacity={0.7}
              className="w-[65px] h-[65px] items-center justify-center"
            >
              <Image
                source={getBubbleImage(bead.emotion)}
                className="w-full h-full"
                resizeMode="contain"
              />
            </TouchableOpacity>
          ) : (
            <View className="w-12 h-12" />
          )}
        </View>
      ))}
    </View>
  );
}

export default function FriendScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { showAlert } = useAlert();

  // ⚠️ [중요] 실제 앱에서는 useAuth() 등을 통해 현재 로그인한 유저 ID를 가져와야 합니다.
  // 여기서는 예시로 "me"라고 가정하거나, 로직상 필요한 변수로 선언합니다.
  const currentUserId = "my_user_id"; // TODO: 실제 로그인된 유저 ID로 교체 필요

  const [beads, setBeads] = useState<Bead[]>([]);
  const [loading, setLoading] = useState(false);

  const onPressFriendManage = () => {
    navigation.getParent()?.navigate("FriendManageScreen" as any);
  };

  const loadShared = useCallback(async () => {
    try {
      setLoading(true);

      const raw = await getSharedMemories();
      const list = Array.isArray(raw) ? raw : raw?.data ?? [];

      setBeads(
        list.map((x: any) => ({
          id: x.id,
          emotion: x.emotion,
          content: x.content,
          created_at: x.created_at,
          // API의 sender_ID를 fromName에 저장 중
          fromName: x.sender_ID,
          photo_url: x.photo_url ? x.photo_url : undefined,
        }))
      );
    } catch (e: any) {
      console.log("shared memory load fail:", e);
      setBeads([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadShared();
    }, [loadShared])
  );

  const rows = useMemo(() => {
    const out: Bead[][] = [];
    for (let i = 0; i < beads.length; i += 5) out.push(beads.slice(i, i + 5));
    return out;
  }, [beads]);

  // ✅ [수정] 구슬 클릭 시: ID 비교 후 footerText 생성
  const handlePressBead = useCallback(
    (bead: Bead) => {
      // 1. 내가 보낸 건지 확인 (구슬의 보낸 사람 == 나)
      const isMyMessage = bead.fromName === currentUserId;

      // 2. 텍스트 결정
      // 주의: Bead 타입에 '받는 사람(receiver)' 정보가 없다면,
      // 내가 보낸 경우 "TO. ???" 처리가 애매할 수 있습니다.
      // 여기서는 일단 sender_ID(fromName)를 그대로 사용합니다.
      const footerText = isMyMessage
        ? `TO. ${bead.fromName}` // 혹은 "TO. 친구" (수신자 정보가 있다면 그 값 사용)
        : `FROM. ${bead.fromName}`;

      navigation.navigate("MemoPopup", {
        data: {
          id: bead.id,
          date: bead.created_at,
          content: bead.content,
          emotion: bead.emotion,
          diaryImage: bead.photo_url ? { uri: bead.photo_url } : null,
          isFavorite: false,
          // ❌ from: bead.fromName, // 이제 삭제!
        },
        // ✅ 완성된 텍스트 전달
        footerText: footerText,
        // ✅ 공유된 기억은 수정/삭제 불가 (친구 화면과 동일 정책)
        hideActions: true,
      });
    },
    [navigation, currentUserId] // currentUserId 의존성 추가
  );

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* Header */}
      <CustomHeader
        left={
          <View className="ml-1">
            <HeaderAlarmButton />
          </View>
        }
        title={<LogoIcon size={75} />}
        right={
          <Image source={FRIEND} className="w-7 h-7" resizeMode="contain" />
        }
        onRightPress={onPressFriendManage}
      />

      {/* Main Content */}
      <View className="flex-1 bg-[#E6E8F0]">
        <ImageBackground source={BG} resizeMode="contain" className="flex-1">
          {/* Title */}
          <View className="w-full px-5 pt-8 pb-4">
            <View className="items-center">
              <Text className="text-[20px] font-extrabold text-[#495B89] mb-3">
                구슬 보관함
              </Text>
            </View>

            <Text className="mt-2 text-center text-[13px] font-bold text-[#252831] opacity-50">
              친구가 보낸 기억 구슬이 여기에 보관됩니다.
            </Text>
          </View>

          {/* List */}
          <ScrollView
            contentContainerStyle={{
              paddingHorizontal: 24,
              paddingTop: 8,
              paddingBottom: 20,
            }}
            showsVerticalScrollIndicator={false}
          >
            {rows.map((row, idx) => (
              <View key={idx}>
                <BeadStorage beads={row} onPressBead={handlePressBead} />
                <View className="h-7" />
              </View>
            ))}

            {rows.length === 0 && !loading && (
              <View className="mt-10 items-center">
                <Text className="text-gray-400 font-medium">
                  아직 받은 구슬이 없어요.
                </Text>
              </View>
            )}
          </ScrollView>
        </ImageBackground>
      </View>
    </SafeAreaView>
  );
}
