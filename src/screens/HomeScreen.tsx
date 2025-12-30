import { View, Text, Image, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import BubbleBox from "../components/ui/BubbleBox";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = NativeStackScreenProps<RootStackParamList, "Main">;

export default function HomeScreen() {
  const navigation = useNavigation<Props["navigation"]>();

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* ✅ 상단바 (Safe Area 아래에서 시작) */}
      <View className="w-full flex-row justify-between items-center pt-3 px-6 mb-2">
        <TouchableOpacity onPress={() => navigation.navigate("Alarm")}>
          <Image
            source={require("@/src/assets/img/alarm.png")}
            style={{ width: 30, height: 30 }}
            resizeMode="contain"
          />
        </TouchableOpacity>

        <Image
          source={require("@/src/assets/img/logo_color.png")}
          style={{ width: 67.37, height: 35 }}
          resizeMode="contain"
        />

        <TouchableOpacity onPress={() => navigation.navigate("PlanetAddModal")}>
          <Image
            source={require("@/src/assets/img/plus_planet.png")}
            style={{ width: 49, height: 35 }}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

      {/* 본문 */}
      <View className="flex-1 items-center justify-center">
        <Text className="text-2xl mb-4">똥개 행성</Text>

        <Image
          source={require("@/src/assets/img/planet8.png")}
          style={{ width: 335, height: 211 }}
          resizeMode="contain"
        />
      </View>

      <View className="w-full px-6 mb-[38px]">
        <Text className="text-lg mb-3 ml-[26px]">오늘의 기억 구슬들</Text>
        <BubbleBox className="mt-2 self-center ml-[19px] mr-[16px]" />
      </View>
    </SafeAreaView>
  );
}
