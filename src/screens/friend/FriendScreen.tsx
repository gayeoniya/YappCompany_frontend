import React, { useMemo, useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  ImageBackground,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context"; // ✅ SafeAreaView 사용
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/src/navigation/types";

import { getSharedMemories } from "@/src/api/friend";
import { getBubbleImage } from "@/src/constants/bubble";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { LogoIcon } from "@/src/components/icons";
import { useAlert } from "@/src/context/AlertContext"; // ✅ 전역 알림

const FRIEND = require("@/src/assets/img/friendIcon.png");
const BG = require("@/src/assets/img/starball.png");

// ✅ 타입 정의
type Bead = {
  id: number;
  emotion: number;
  content: string;
  created_at: string;
  fromName: string;
  photo_url?: string;
};

// ✅ [Sub Component] BeadStorage (NativeWind & Flexbox 적용)
// 복잡한 width 계산을 제거하고 flex-1로 균등 분할
function BeadStorage({
  beads,
  onPressBead,
}: {
  beads: Bead[];
  onPressBead: (bead: Bead) => void;
}) {
  // 5개 슬롯 채우기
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
            // 빈 슬롯 공간 확보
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
  const { showAlert } = useAlert(); // ✅ 리모컨 가져오기

  // 서버에서 받은 구슬 상태
  const [beads, setBeads] = useState<Bead[]>([]);
  const [loading, setLoading] = useState(false);

  // 친구 관리 화면 이동
  const onPressFriendManage = () => {
    // getParent가 필요할 수도 있고, 구조에 따라 바로 navigate일 수도 있음.
    // 보통 Main Tab 안에 있다면 navigation.navigate로 바로 접근 가능할 수 있습니다.
    // 안전하게 기존 로직 유지하되 타입 지정
    navigation.getParent()?.navigate("FriendManageScreen" as any);
    // 혹은 navigation.navigate("FriendManageScreen");
  };

  // 서버 fetch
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
          fromName: x.sender_ID,
          photo_url: x.photo_url ? x.photo_url : undefined,
        }))
      );
    } catch (e: any) {
      console.log("shared memory load fail:", e);
      // 에러 발생 시 전역 알림 (선택 사항)
      // showAlert({ title: "오류", description: "친구들의 기억을 불러오지 못했어요.", hideCancel: true });
      setBeads([]);
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  // 데이터 로드 (Focus 될 때마다)
  useFocusEffect(
    useCallback(() => {
      loadShared();
    }, [loadShared])
  );

  // 5개씩 끊어서 행 만들기
  const rows = useMemo(() => {
    const out: Bead[][] = [];
    for (let i = 0; i < beads.length; i += 5) out.push(beads.slice(i, i + 5));
    return out;
  }, [beads]);

  // ✅ [수정] 구슬 클릭 시 -> MemoPopup 스크린으로 이동
  const handlePressBead = useCallback(
    (bead: Bead) => {
      navigation.navigate("MemoPopup", {
        data: {
          id: bead.id,
          date: bead.created_at,
          content: bead.content,
          emotion: bead.emotion,
          diaryImage: bead.photo_url ? { uri: bead.photo_url } : null,
          isFavorite: false, // 공유받은 건 즐겨찾기 상태 모름(보통 false)
          from: bead.fromName, // ✅ fromName을 from으로 매핑
        },
      });
    },
    [navigation]
  );

  return (
    // ✅ SafeAreaView를 최상위로 (상단은 흰색 배경)
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* Header */}
      <CustomHeader
        title={<LogoIcon size={75} />}
        right={
          <Image source={FRIEND} className="w-7 h-7" resizeMode="contain" />
        }
        onRightPress={onPressFriendManage}
      />

      {/* Main Content (회색 배경) */}
      <View className="flex-1 bg-[#E6E8F0]">
        <ImageBackground source={BG} resizeMode="contain" className="flex-1">
          {/* 타이틀 섹션 */}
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

          {/* 친구에게 받은 기억 구슬 리스트 */}
          <ScrollView
            contentContainerStyle={{
              paddingHorizontal: 24, // width * 0.06 대신 고정값 권장 (또는 'px-[6%]')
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

            {/* 비어있을 때 안내 문구 */}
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

      {/* ❌ 삭제된 긴 Modal 코드들... 이제 MemoPopup 스크린이 대신합니다! */}
    </SafeAreaView>
  );
}
