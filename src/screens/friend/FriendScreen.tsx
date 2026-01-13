import React, { useMemo, useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  ImageBackground,
  Modal,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/src/navigation/types";
import MemoCard from "@/src/components/ui/MemoCard";
import { getSharedMemories } from "@/src/api/friend";
import { getBubbleImage } from "@/src/constants/bubble";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { LogoIcon } from "@/src/components/icons";

const FRIEND = require("@/src/assets/img/friendIcon.png");
const BEAD = require("@/src/assets/img/marbleAngry.png");
const BG = require("@/src/assets/img/starball.png");
const LOGO = require("@/src/assets/img/logo_purple.png");

type Bead = {
  id: number;
  emotion: number;
  content: string;
  created_at: string;
  fromName: string;
  photo_url?: string;
};

function BeadStorage({
  beads,
  onPressBead,
}: {
  beads: Bead[];
  onPressBead: (bead: Bead) => void;
}) {
  return (
    <View
      style={{
        width: "100%",
        borderRadius: 9999,
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: "rgba(255, 255, 255, 0.45)",
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.2)",
        overflow: "hidden",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        {beads.map((bead, idx) => (
          <TouchableOpacity
            key={bead.id}
            activeOpacity={0.85}
            onPress={() => onPressBead(bead)}
            style={{ marginRight: idx === beads.length - 1 ? 0 : 11 }}
          >
            <Image
              source={getBubbleImage(bead.emotion)}
              style={{ width: 55, height: 55 }}
              resizeMode="contain"
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}


export default function FriendScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  // 모달 상태
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Bead | null>(null);

  // 서버에서 받은 구슬 상태
  const [beads, setBeads] = useState<Bead[]>([]);
  const [loading, setLoading] = useState(false);

  const onPressFriendManage = () => {
    navigation
      .getParent<NativeStackNavigationProp<RootStackParamList>>()!
      .navigate("FriendManageScreen");
  };

  // 서버 fetch
  const loadShared = useCallback(async () => {
    try {
      setLoading(true);

      const raw = await getSharedMemories();
      // raw가 AxiosResponse일 수도 있고 data일 수도 있으니 둘 다 처리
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
      console.log(
        "shared memory 불러오기 실패:",
        e?.response?.status,
        e?.response?.data ?? e
      );
      setBeads([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // 처음 진입 + 화면 다시 포커스 될 때 갱신
  useEffect(() => {
    loadShared();
  }, [loadShared]);

  useFocusEffect(
    useCallback(() => {
      loadShared();
    }, [loadShared])
  );

  //보관함 5개씩 끊어서
  const rows = useMemo(() => {
    const out: Bead[][] = [];
    for (let i = 0; i < beads.length; i += 5) out.push(beads.slice(i, i + 5));
    return out;
  }, [beads]);

  const onPressBead = useCallback((bead: Bead) => {
    setSelected(bead);
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setSelected(null);
  }, []);

  return (
    <View className="flex-1 bg-[#E6E8F0]">
      {/* Custom Header */}
      <View style={{ paddingTop: insets.top }} className="bg-white">
        <CustomHeader
          title={<LogoIcon size={75} />}
          right={
            <Image source={FRIEND} className="w-7 h-7" resizeMode="contain" />
          }
          onRightPress={onPressFriendManage}
        />
      </View>
      <ImageBackground source={BG} resizeMode="contain" className="flex-1">
        <View className="bg-[#E6E8F0] w-full">
          <View className="px-5 pt-3 pb-4">
            <View className="relative w-full items-center">
              <Text className="text-[20px] font-extrabold text-[#495B89] mb-3">
                구슬 보관함
              </Text>
            </View>

            <Text className="mt-2 text-center text-[13px] font-bold text-[#252831] opacity-50">
              친구가 보낸 기억 구슬이 여기에 보관됩니다.
            </Text>
          </View>
        </View>

        {/* 친구에게 받은 기억 구슬 */}
        <ScrollView
          className="flex-1 px-5 pt-2"
          showsVerticalScrollIndicator={false}
        >
          {rows.map((row, idx) => (
            <View key={idx}>
              <BeadStorage beads={row} onPressBead={onPressBead} />
              <View className="h-7" />
            </View>
          ))}
        </ScrollView>

        {/* Memo Modal */}
        <Modal visible={open} transparent onRequestClose={close}>
          <Pressable
            onPress={close}
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.35)",
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 18,
            }}
          >
            {/* 바깥 클릭 방지 */}
            <Pressable
              onPress={() => {}}
              style={{
                width: "100%",
                maxWidth: 360,
              }}
            >
              {/* 카드 래퍼 */}
              <View
                style={{
                  borderRadius: 18,
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                {/* Memo Card */}
                {selected && (
                  <MemoCard
                    emotion={selected.emotion}
                    content={selected.content}
                    created_at={selected.created_at}
                    photo_url={selected.photo_url}
                    //className="rounded-[18px] overflow-hidden"
                    hideActions
                  />
                )}

                {/* X 버튼 */}
                <TouchableOpacity
                  onPress={close}
                  activeOpacity={0.8}
                  style={{
                    position: "absolute",
                    top: 14,
                    right: 14,
                    zIndex: 50,
                    width: 34,
                    height: 34,
                    borderRadius: 17,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 28, color: "#252831" }}>✕</Text>
                </TouchableOpacity>

                {/* FROM */}
                {selected?.fromName ? (
                  <View
                    style={{
                      position: "absolute",
                      right: 23,
                      bottom: 18,
                      zIndex: 50,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: "600",
                        color: "#000000",
                      }}
                    >
                      FROM. {selected.fromName}
                    </Text>
                  </View>
                ) : null}
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      </ImageBackground>
    </View>
  );
}
