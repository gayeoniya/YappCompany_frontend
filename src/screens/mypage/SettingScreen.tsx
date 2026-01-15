import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

// Components & Icons
import CustomHeader from "../../components/ui/CustomHeader";
import {
  LeftArrowIcon,
  UserDeleteIcon,
  LogoutIcon,
} from "../../components/icons";

// Hooks & Context
import { useAuth } from "@/src/context/AuthProvider";
import { useAlert } from "@/src/context/AlertContext"; // ✅ useAlert 가져오기

export default function SettingScreen() {
  const navigation = useNavigation();
  const { logout, withdraw } = useAuth();
  const { showAlert } = useAlert(); // ✅ Alert 함수 가져오기

  // --- [Handlers] ---

  const handleLogoutPress = () => {
    showAlert({
      title: "로그아웃",
      description: "로그아웃하시겠습니까?",
      confirmText: "네",
      cancelText: "아니오",
      onConfirm: async () => {
        try {
          await logout();
        } catch (error) {
          console.error("로그아웃 실패:", error);
        }
      },
    });
  };

  const handleWithdrawPress = () => {
    showAlert({
      title: "계정 탈퇴",
      description:
        "계정이 비활성화 계정으로 전환되고\n3개월 후 모든 정보가 영구적으로 삭제돼요.",
      confirmText: "탈퇴",
      cancelText: "취소",
      onConfirm: async () => {
        try {
          await withdraw();
          console.log("회원 탈퇴가 완료되었습니다.");
        } catch (error) {
          console.error("탈퇴 실패:", error);
        }
      },
    });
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
          {/* 로그아웃 버튼 */}
          <TouchableOpacity
            className="flex-row items-center px-4 py-4"
            onPress={handleLogoutPress}
          >
            <LogoutIcon size={20} color="#252831" />
            <Text className="ml-3 text-[15px] text-[#252831]">로그아웃</Text>
          </TouchableOpacity>

          <View className="h-[1px] bg-gray-200" />

          {/* 탈퇴하기 버튼 */}
          <TouchableOpacity
            className="flex-row items-center px-4 py-4"
            onPress={handleWithdrawPress}
          >
            <UserDeleteIcon size={20} color="#252831" />
            <Text className="ml-3 text-[15px] text-[#252831]">탈퇴하기</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ❌ 기존 Modal 코드들은 모두 제거되었습니다 (showAlert가 대체함) */}
    </SafeAreaView>
  );
}
