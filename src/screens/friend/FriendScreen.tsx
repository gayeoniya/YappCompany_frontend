import React from "react";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomHeader from "../../components/ui/CustomHeader";
import { LogoIcon } from "@/src/components/icons";

export default function FriendScreen() {
  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <CustomHeader title={<LogoIcon />} />
      <View className="flex-1 items-center justify-center">
        <Text className="text-lg font-bold">Friend Screen</Text>
      </View>
    </SafeAreaView>
  );
}
