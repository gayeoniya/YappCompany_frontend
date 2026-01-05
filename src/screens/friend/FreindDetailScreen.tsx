import React, { useMemo, useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Image, Modal, Pressable, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import type { RootStackParamList } from "@/src/navigation/types";

const BACK = require("@/src/assets/img/go_back.png");
const LOGO = require("@/src/assets/img/logo_purple.png");
const TRASH = require("@/src/assets/img/trash.png");
const PROFILE = require("@/src/assets/img/friend_profile.png");

type RouteT = RouteProp<RootStackParamList, "FriendDetailScreen">;

//친구와 공유된 구슬
type MemoryMarble = {
  id: number;
  title: string;
};

//한줄소개 예시 데이터
const INTRO_BY_FRIEND_ID: Record<number, string> = {
  1: "비버 좋아하세요? 비버 좋아하세요? 비버 좋아하세요? 비버 좋아하세요? 비버 좋아하세요? 비버 좋아하세요? 비버 좋아하세요? 비버 좋아하세요? 비버 좋아하세요? 비버 좋아하세요?",
};

export default function FriendDetailScreen() {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const route = useRoute<RouteT>();

     const [deleteOpen, setDeleteOpen] = useState(false);

    // 임시 더미 (지금은 비어 있음)
    const [memories, setMemories] = useState<MemoryMarble[]>([]);

    const friendName = useMemo(() => route.params?.name ?? "김희수", [route.params]);

    const friendId = route.params?.friendId ?? 1;

    const intro = useMemo(() => {
        return INTRO_BY_FRIEND_ID[friendId] ?? "소개가 아직 없어요.";
    }, [friendId]);

    //추억데이터
    useEffect(() => {
    // 지금은 예시로 4개 placeholder
        setMemories(Array.from({ length: 4 }).map((_, i) => ({
            id: i + 1,
            title: "",
        })));
    }, [friendId]);

    const onPressTrash = () => setDeleteOpen(true);
    const onCancelDelete = () => setDeleteOpen(false);
    const onConfirmDelete = () => {
        setDeleteOpen(false);
        // TODO: 삭제 API / 상태 업데이트
        navigation.goBack();
    };

    return(
        <View className="flex-1 bg-white" style={{paddingTop: insets.top}}>
            {/* AppBar */}
            <View className="h-14 px-5 flex-row items-center justify-center bg-white">
                <TouchableOpacity
                    onPress={()=>navigation.goBack()}
                    className="absolute left-3 p-2"
                >
                    <Image source={BACK} style={{width: 44, height: 39}} resizeMode="contain"/>
                </TouchableOpacity>

                <Image source={LOGO} style={{width: 68, height: 35}} resizeMode="contain"/>

                <TouchableOpacity
                    //onPress={}
                    className="absolute right-3 p-2"
                >
                    <Image source={TRASH} style={{width: 26, height: 26}} resizeMode="contain"/>
                </TouchableOpacity>
            </View>
            {/* Profile */}
            <View
                style={{
                    width: 376,
                    backgroundColor: "rgba(216, 215, 255, 0.3)",
                    position: "relative",
                    paddingBottom: 21,
                }}
            >
                {/* Profile Image */}
                <View 
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        paddingTop: 22,
                        paddingLeft: 23,
                    }}
                >
                    <Image source={PROFILE} style={{width: 88, height: 88}} resizeMode="contain"/>

                    <Text 
                        style={{
                            marginLeft: 23,
                            fontSize: 22,
                            color: "#000000",
                        }}
                        numberOfLines={1}
                        className="font-extrabold"
                    >
                        {friendName}
                    </Text>
                </View>

                {/* Speech Bubble */}
                <View
                    style={{
                        marginTop: 20,
                        marginLeft: 20,
                        marginRight: 20,
                        backgroundColor: "white",
                        borderWidth: 2,
                        borderColor: "#252831",
                        borderRadius: 18,
                        paddingHorizontal: 18,
                        paddingVertical: 25,
                    }}
                >
                    {/* 꼬리(테두리) */}
                    <View
                        style={{
                        position: "absolute",
                        left: 30,
                        top: -14,
                        width: 0,
                        height: 0,
                        borderLeftWidth: 10,
                        borderRightWidth: 10,
                        borderBottomWidth: 14,
                        borderLeftColor: "transparent",
                        borderRightColor: "transparent",
                        borderBottomColor: "#252831",
                        }}
                    />
                    {/* 꼬리(안쪽 흰색) */}
                    <View
                        style={{
                        position: "absolute",
                        left: 31,
                        top: -10,
                        width: 0,
                        height: 0,
                        borderLeftWidth: 9,
                        borderRightWidth: 9,
                        borderBottomWidth: 12,
                        borderLeftColor: "transparent",
                        borderRightColor: "transparent",
                        borderBottomColor: "white",
                        }}
                    />

                    <Text
                        style={{
                        fontSize: 15,
                        fontWeight: "700",
                        color: "#6B7280",
                        lineHeight: 18,
                        }}
                    >
                        {intro}
                    </Text>
                </View>
            </View>

            {/* Memories */}
            <View style={{paddingHorizontal: 29, paddingTop: 31}}>
                <Text style={{fontSize: 20, fontWeight: 800, color:"#252831", marginBottom: 13}}>
                    {friendName} 님과 나의 추억
                </Text>

                <View style={{
                        backgroundColor: "#E6E9F0",
                        borderRadius: 15,
                        padding: 17,
                        gap: 19
                    }}
                >
                    
                </View>
            </View>
        </View>
    );
}