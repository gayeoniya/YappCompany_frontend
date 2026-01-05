import React, { useMemo, useState } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

const BACK = require("@/src/assets/img/go_back.png");
const PROFILE = require("@/src/assets/img/friend_profile.png");

export default function FriendAddScreen() {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();

    const [query, setQuery] = useState("");

    // 데모용 검색 결과 추후 api 연결 필요
    const result = useMemo(() => {
        if (!query.trim()) return null;
        return { name: "김희수" };
    }, [query]);
    return (
        <KeyboardAvoidingView
            className="flex-1 bg-white"
            style={{ paddingTop: insets.top }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
                {/* AppBar */}
                <View className="h-14 px-5 flex-row items-center justify-center">
                    <TouchableOpacity onPress={() => navigation.goBack()} className="absolute left-3 p-2">
                    <Image source={BACK} style={{ width: 43, height: 38 }} resizeMode="contain" />
                    </TouchableOpacity>

                    <Text className="text-[20px] font-extrabold text-[#495B89]">ID로 친구 추가하기</Text>
                </View>

                <ScrollView
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{ paddingBottom: 24 }}
                >
                    {/* Search */}
                    <View className="px-[30px] mt-5">
                        <View className="h-[45px] flex-row items-center border border-[#DADADA] bg-[#FAFAFA] rounded-full px-4">
                            <MaterialIcons
                                name="search"
                                size={26}
                                color="rgba(153,153,153,0.5)"
                                style={{ marginRight: 10 }}
                                />
                                <TextInput
                                value={query}
                                onChangeText={setQuery}
                                placeholder="친구 아이디를 검색해보세요."
                                placeholderTextColor="rgba(153,153,153,0.5)"
                                className="flex-1 text-[16px] font-bold"
                                style={{
                                    fontFamily: "NanumSquareNeo-Bold",
                                    paddingVertical: 0,
                                    includeFontPadding: false,
                                }}
                                returnKeyType="search"
                                autoCapitalize="none"
                                autoCorrect={false}
                            />
                        </View>
                    </View>

                    {/* Result Card */}

                </ScrollView>   
        </KeyboardAvoidingView>
    );
}