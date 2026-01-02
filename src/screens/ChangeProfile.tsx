import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    Image,
    TouchableOpacity,
    Alert,
    } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { useProfile } from "../context/ProfileContext";


    export default function ChangeProfileScreen() {
    const navigation = useNavigation();

    const [profileImage, setProfileImage] = useState<string | null>(null);
    const [nickname, setNickname] = useState("서연이");
    const {intro, setIntro} = useProfile();

    const userId = "syeoniii";
    const email = "seoyeon5442@pusan.ac.kr";

    const pickImage = async () => {
        const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
        Alert.alert("권한 필요", "사진 접근 권한이 필요해요.");
        return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
        });

        if (!result.canceled) {
        setProfileImage(result.assets[0].uri);
        }
    };

    return (
        <SafeAreaView edges={["top"]} className="flex-1 bg-white">

        <View className="w-full h-[50px] flex-row items-center justify-between px-4">
            <TouchableOpacity onPress={() => navigation.goBack()}>
            <Image
                source={require("@/src/assets/img/go_back.png")}
                style={{ width: 24, height: 24 }}
            />
            </TouchableOpacity>

            <Text className="text-[17px] font-semibold text-[#4A5086]">
            프로필 수정
            </Text>

            <TouchableOpacity
            onPress={() => {
                console.log("저장");
                navigation.goBack();
            }}
            >
            <Text className="text-[15px] text-[#7B7CFF] font-semibold">
                저장
            </Text>
            </TouchableOpacity>
        </View>

        <View className="items-center mt-8">
            <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
            <View className="w-28 h-28 rounded-full bg-gray-200 items-center justify-center overflow-hidden">
                {profileImage ? (
                <Image
                    source={{ uri: profileImage }}
                    className="w-full h-full"
                />
                ) : (
                <Image
                    source={require("@/src/assets/img/noneprofile.png")}
                    className="w-28 h-28"
                    resizeMode="contain"
                />
                )}
            </View>
            </TouchableOpacity>
        </View>

        <View className="px-6 mt-10">
            <Text className="mb-2 text-[#4A5086] font-medium">
            닉네임
            </Text>
            <TextInput
            value={nickname}
            onChangeText={setNickname}
            className="border border-[#A9A3F5] rounded-lg px-4 py-3 mb-6"
            />

            <Text className="mb-2 text-[#4A5086] font-medium">
            한 줄 소개
            </Text>
            <TextInput
            value={intro}
            onChangeText={setIntro}
            placeholder="자기소개를 입력해주세요"
            className="border border-[#A9A3F5] rounded-lg px-4 py-3 mb-6"
            />

            <Text className="mb-2 text-gray-400 font-medium">
            사용자 ID (변경 불가)
            </Text>
            <TextInput
            value={userId}
            editable={false}
            className="border border-gray-300 rounded-lg px-4 py-3 mb-6 text-gray-400 bg-gray-50"
            />

            <Text className="mb-2 text-gray-400 font-medium">
            Email (변경 불가)
            </Text>
            <TextInput
            value={email}
            editable={false}
            className="border border-gray-300 rounded-lg px-4 py-3 text-gray-400 bg-gray-50"
            />
        </View>
        </SafeAreaView>
    );
    }
