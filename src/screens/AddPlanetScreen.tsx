import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

const SHADOW_IMAGE = require("@/src/assets/img/shadow.png");

// 행성 이미지 데이터
const PLANET_OPTIONS = [
  {
    id: 1,
    source: require("@/src/assets/img/행성9.png"),
    size: { w: 100, h: 100 },
  },
  {
    id: 2,
    source: require("@/src/assets/img/planet8.png"),
    size: { w: 110, h: 100 },
  },
  {
    id: 3,
    source: require("@/src/assets/img/행성4.png"),
    size: { w: 100, h: 100 },
  },
  {
    id: 4,
    source: require("@/src/assets/img/행성1.png"),
    size: { w: 80, h: 90 },
  },
  {
    id: 5,
    source: require("@/src/assets/img/행성2.png"),
    size: { w: 110, h: 90 },
  },
];

export default function AddPlanetScreen() {
  const navigation = useNavigation();
  const [planetName, setPlanetName] = useState("");
  const [selectedPlanetId, setSelectedPlanetId] = useState<number | null>(null);

  return (
    <View className="flex-1">
      <TouchableWithoutFeedback onPress={() => navigation.goBack()}>
        <View className="flex-1 bg-black/40" />
      </TouchableWithoutFeedback>

      <View
        className="bg-white rounded-t-[40px] px-7 pt-5 pb-10 absolute bottom-0 w-full"
        style={{ height: "70%" }}
      >
        <View className="items-center mb-6">
          <View className="w-12 h-1.5 bg-[#E5E5E5] rounded-full" />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View className="flex-1">
              {/* 섬 이름 설정 섹션 */}
              <View className="mb-8">
                <Text className="text-[16px] font-bold mb-3 text-black">
                  섬 이름을 설정해주세요.
                </Text>
                <TextInput
                  className="w-full h-14 border-2 border-[#495B89] rounded-[15px] px-5 text-[16px]"
                  placeholder="취미섬"
                  placeholderTextColor="#D1D1D1"
                  value={planetName}
                  onChangeText={setPlanetName}
                />
              </View>

              {/* 2. 섬 이미지 선택 섹션 */}
              <View className="mb-6">
                <Text className="text-[16px] font-bold mb-4 text-black">
                  원하는 섬 이미지를 골라주세요.
                </Text>

                {/* 고정된 5개 이미지를 위한 박스 */}
                <View className="w-full border-2 border-[#495B89] rounded-[15px] p-5">
                  <View
                    style={{
                      flexDirection: "row",
                      flexWrap: "wrap",
                      justifyContent: "center", 
                      gap: 24, 
                    }}
                  >
                    {PLANET_OPTIONS.map((item) => (
                      <TouchableOpacity
                        key={item.id}
                        onPress={() => setSelectedPlanetId(item.id)}
                        style={{
                          width: "28%", 
                          aspectRatio: 1,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {selectedPlanetId === item.id && (
                          <Image
                            source={SHADOW_IMAGE}
                            style={{
                              position: "absolute",
                              width: 90,
                              height: item.size.h + 20,
                              bottom: -40,
                              zIndex: 0,
                            }}
                            resizeMode="contain"
                          />
                        )}

                        <Image
                          source={item.source}
                          style={{ width: item.size.w, height: item.size.h, zIndex: 1, }}
                          resizeMode="contain"
                        />
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              {/* 하단 확인 버튼 */}
              <View className="items-end mt-4">
                <TouchableOpacity
                  className="bg-[#A29AE8] px-9 py-3 rounded-[12px]"
                  onPress={() => {
                    // 여기에 저장 로직 추가 가능
                    navigation.goBack();
                  }}
                >
                  <Text className="text-white font-bold text-[16px]">확인</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}
