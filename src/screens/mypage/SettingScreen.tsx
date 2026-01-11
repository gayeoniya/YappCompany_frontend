import React, { useState } from "react";
import { View, Text, Image, TouchableOpacity, Modal } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomHeader from "../../components/ui/CustomHeader";
import { LeftArrowIcon } from "../../components/icons";
import { useAuth } from "@/src/context/AuthProvider";
import { Alert } from "react-native";

export default function SettingScreen() {
  const navigation = useNavigation();
  const { logout, withdraw } = useAuth();
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [withdrawVisible, setWithdrawVisible] = useState(false);

  const Logout = async () => {
    try {
      setLogoutVisible(false);
      await logout();
    } catch (error) {
      console.error("로그아웃 실패:", error);
    }
  };

  const handleWithdraw = async () => {
    try {
      setWithdrawVisible(false);
      await withdraw();
      console.log("회원 탈퇴가 완료되었습니다.");
    } catch (error) {
      console.error("탈퇴 실패:", error);
    }
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      {/* 커스텀 헤더 적용 */}
      <CustomHeader
        left={<LeftArrowIcon size={23} />}
        onLeftPress={() => navigation.goBack()}
        title={"환경 설정"}
      />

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
            <Text className="ml-3 text-[15px] text-[#4A5086]">로그아웃</Text>
          </TouchableOpacity>

          <View className="h-[1px] bg-gray-200" />

          <TouchableOpacity
            className="flex-row items-center px-4 py-4"
            onPress={() => setWithdrawVisible(true)}
          >
            <Image
              source={require("@/src/assets/img/userdelete.png")}
              style={{ width: 20, height: 20 }}
            />
            <Text className="ml-3 text-[15px] text-[#4A5086]">탈퇴하기</Text>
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
                <Text className="text-[#4A5086] font-medium">아니오</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={Logout}
                className="w-[120px] py-3 rounded-xl bg-[#A9A3F5] items-center"
              >
                <Text className="text-white font-medium">네</Text>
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
              계정이 비활성화 계정으로 전환되고{"\n"} 3개월 후 모든 정보가 영구적으로 삭제돼요.
            </Text>

            <View className="flex-row justify-between mt-5 mb-5">
              <TouchableOpacity
                onPress={() => setWithdrawVisible(false)}
                className="w-[130px] py-3 rounded-xl bg-gray-200 items-center"
              >
                <Text className="text-[#4A5086] font-medium">아니오</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleWithdraw}
                className="w-[130px] py-3 rounded-xl bg-[#A9A3F5] items-center"
              >
                <Text className="text-white font-medium">네</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
