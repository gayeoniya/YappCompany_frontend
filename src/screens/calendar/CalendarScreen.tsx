import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text } from "react-native";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { LogoIcon } from "@/src/components/icons";

export default function CalendarScreen() {
  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <CustomHeader title={<LogoIcon />} />
      <View className="flex-1 items-center justify-center">
        <Text className="text-lg font-bold">Calendar Screen</Text>
      </View>
    </SafeAreaView>
  );
}
