import React from "react";
import { View, Text, TouchableOpacity, Image, ScrollView, ImageBackground } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/src/navigation/types";

const FRIEND = require("@/src/assets/img/friendIcon.png");
const BEAD = require("@/src/assets/img/marbleAngry.png");
const BG = require("@/src/assets/img/starball.png");

function BeadStorage({ count = 5} : {count?:number}){
  return(
    <View className="w-full bg-white rounded-full px-4 py-3 shadow-sm">
      <View className="flex-row items-center">
        {Array.from({length:count}).map((_, i)=>(
          <Image key={i} source={BEAD} style={{width: 55, height: 55, marginRight: 11}} resizeMode="contain"/>
        ))}
      </View>
    </View>
  );
}

export default function FriendScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const onPressFriendManage = () => {
    navigation.getParent<NativeStackNavigationProp<RootStackParamList>>()!
      .navigate("FriendManageScreen");
  };

  return (
    <View className="flex-1 bg-[#E6E8F0]">
      <ImageBackground source={BG} resizeMode="contain" className="flex-1">
        {/* AppBar */}
        <View style={{ paddingTop: insets.top }} className="bg-[#E6E8F0] w-full">
          <View className="px-5 pt-3 pb-4">
            <View className="relative w-full items-center">
              <Text className="text-[20px] font-extrabold text-[#495B89] mb-3">
                구슬 보관함
              </Text>

              <TouchableOpacity 
                className="absolute right-0 top-0 p-2"
                onPress={onPressFriendManage}
              >
                <Image source={FRIEND} className="w-7 h-7" resizeMode="contain" />
              </TouchableOpacity>
            </View>

            <Text className="mt-2 text-center text-[13px] font-bold text-[#252831] opacity-50">
              친구가 보낸 기억 구슬이 여기에 보관됩니다.
            </Text>
          </View>
        </View>

        {/* 친구에게 받은 기억 구슬 */}
        <ScrollView className="flex-1 px-5 pt-2" showsVerticalScrollIndicator={false}>
          <BeadStorage count={5} />
          <View className="h-7" />
          <BeadStorage count={5} />
          <View className="h-7" />
          <BeadStorage count={2} />
        </ScrollView>
      </ImageBackground>
    </View>
    
  );
}
