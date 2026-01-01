import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { RootStackParamList } from "@/src/navigation/types";

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "MyPage"
>;

export default function MyPageScreen() {
  const navigation = useNavigation<NavigationProp>();

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <View className="w-full h-[50px] flex-row justify-between items-center px-6 bg-white">
        <View className="w-[30px]" />

        <View
          pointerEvents="none"
          className="absolute left-0 right-0 items-center justify-center"
        >
          <Image
            source={require("@/src/assets/img/logo_color.png")}
            style={{ width: 67.37, height: 35 }}
            resizeMode="contain"
          />
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate("SettingScreen")}
          activeOpacity={0.7}
        >
          <Image
            source={require("@/src/assets/img/set.png")}
            style={{ width: 24, height: 24 }}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

      <View className="bg-white px-6 py-6 flex-row items-center">
        <View className="w-14 h-14 rounded-full bg-gray-300 items-center justify-center">
          <Text className="text-xl text-gray-600">👤</Text>
        </View>
        <Text className="ml-4 text-lg font-semibold text-[#4A5086]">
          김가연
        </Text>
      </View>
    </SafeAreaView>
  );
}
