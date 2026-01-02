import React, { useState } from "react";
import { View, Text, Image, TouchableOpacity, Modal } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SettingScreen() {
  const navigation = useNavigation();
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [withdrawVisible, setWithdrawVisible] = useState(false);


  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">

      <View className="w-full h-[50px] flex-row items-center justify-center px-4 border-b border-gray-200">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="absolute left-4"
        >
          <Image
            source={require("@/src/assets/img/go_back.png")}
            style={{ width: 24, height: 24 }}
          />
        </TouchableOpacity>

        <Text className="text-[17px] font-semibold text-[#4A5086]">
          환경 설정
        </Text>
      </View>


      <View className="px-6 mt-6">
        <View className="border border-gray-200 rounded-xl overflow-hidden">
          <TouchableOpacity
            className="flex-row items-center px-4 py-4"
            onPress={() => setLogoutVisible(true)}
          >
            <Image
              source={require("@/src/assets/img/logout.png")}
              style={{ width: 20, height: 20 }}
            />
            <Text className="ml-3 text-[15px] text-[#4A5086]">
              로그아웃
            </Text>
          </TouchableOpacity>

          <View className="h-[1px] bg-gray-200" />

          <TouchableOpacity className="flex-row items-center px-4 py-4"
          onPress={() => setWithdrawVisible(true)}>
            <Image
              source={require("@/src/assets/img/userdelete.png")}
              style={{ width: 20, height: 20 }}
            />
            <Text className="ml-3 text-[15px] text-[#4A5086]">
              탈퇴하기
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        visible={logoutVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLogoutVisible(false)}
      >
        <View className="flex-1 bg-black/30 items-center justify-center">

          <View className="w-[300px] h-[200px] bg-white rounded-2xl px-6 py-6">
            <Text className="text-[20px] font-semibold text-center mt-10 text-[#4A5086]">
              로그아웃하시겠습니까?
            </Text>

            <View className="flex-row justify-between mt-20">

              <TouchableOpacity
                onPress={() => setLogoutVisible(false)}
                className="w-[120px] py-3 rounded-xl bg-gray-200 items-center"
              >
                <Text className="text-[#4A5086] font-medium">
                  아니오
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setLogoutVisible(false);
                  console.log("로그아웃");
                }}
                className="w-[120px] py-3 rounded-xl bg-[#A9A3F5] items-center"
              >
                <Text className="text-white font-medium">
                  네
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>



<Modal
  visible={withdrawVisible}
  transparent
  animationType="fade"
  statusBarTranslucent
  onRequestClose={() => setWithdrawVisible(false)}
>
  <View className="flex-1 bg-black/30 items-center justify-center">
    <View className="w-[320px] h-[200px] bg-white rounded-2xl px-6 py-6">

      <Text className="text-[20px] font-semibold text-center mb-2 mt-7 text-[#4A5086]">
        계정을 삭제하고 탈퇴할까요?
      </Text>

      <Text className="text-sm text-gray-400 text-center mb-6">
        계정의 모든 정보가 영구적으로 삭제돼요.
      </Text>

      <View className="flex-row justify-between mt-9">

        <TouchableOpacity
          onPress={() => setWithdrawVisible(false)}
          className="w-[130px] py-3 rounded-xl bg-gray-200 items-center"
        >
          <Text className="text-[#4A5086] font-medium">
            아니오
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            setWithdrawVisible(false);
            console.log("탈퇴 확정");
          }}
          className="w-[130px] py-3 rounded-xl bg-[#A9A3F5] items-center"
        >
          <Text className="text-white font-medium">
            네
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
</Modal>
    </SafeAreaView>
  );
}
