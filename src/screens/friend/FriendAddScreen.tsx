import React from "react";
import { View, Text, TouchableOpacity, Image, ScrollView, ImageBackground } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

const BACK = require("@/src/assets/img/go_back.png");

export default function FriendAddScreen() {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    return (
        <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
            {/* AppBar */}
            <View className="h-14 px-5 flex-row items-center justify-center">
                <TouchableOpacity onPress={() => navigation.goBack()} className="absolute left-3 p-2">
                <Image source={BACK} style={{ width: 43, height: 38 }} resizeMode="contain" />
                </TouchableOpacity>

                <Text className="text-[20px] font-extrabold text-[#495B89]">ID로 친구 추가하기</Text>
            </View>
        </View>
    );
}