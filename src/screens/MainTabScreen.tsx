import React from "react";
import { View, Image, TouchableOpacity } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import clsx from "clsx";

import HomeScreen from "./HomeScreen";
import CalendarScreen from "./CalendarScreen";
import UploadScreen from "./UploadScreen";
import FriendScreen from "./FriendScreen";
import MyPageScreen from "./MyPageScreen";

import { RootStackParamList, TabParamList } from "../navigation/types";
import "@/global.css";

type MainTabScreenProps = NativeStackScreenProps<RootStackParamList, "Main">;
const Tab = createBottomTabNavigator<TabParamList>();

// 아이콘 매핑 (코드를 깔끔하게 유지하기 위해 분리)
const ICONS: Record<string, { active: any; inactive: any }> = {
  Home: {
    active: require("@/src/assets/img/main_color.png"),
    inactive: require("@/src/assets/img/main.png"),
  },
  Calendar: {
    active: require("@/src/assets/img/calender_color.png"),
    inactive: require("@/src/assets/img/calender.png"),
  },
  UploadButton: {
    active: require("@/src/assets/img/upload.png"),
    inactive: require("@/src/assets/img/upload.png"),
  },
  Friend: {
    active: require("@/src/assets/img/friendpage_color.png"),
    inactive: require("@/src/assets/img/friendpage.png"),
  },
  MyPage: {
    active: require("@/src/assets/img/mypage_color.png"),
    inactive: require("@/src/assets/img/mypage.png"),
  },
};

// 탭바 컴포넌트 구현
function CustomTabBar({ state, descriptors, navigation }: any) {
  // 아이폰 하단 노치(Safe Area) 높이를 자동으로 가져옴
  const { bottom } = useSafeAreaInsets();

  return (
    <View
      // 하단 Safe Area만큼 paddingBottom을 줘서 아이콘이 잘리는 걸 방지
      style={{ paddingBottom: bottom }}
      className="flex-row bg-white border-t-0 shadow-sm px-2 pt-2 h-auto"
    >
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        const iconSource = isFocused
          ? ICONS[route.name].active
          : ICONS[route.name].inactive;

        const onPress = () => {
          // Upload 버튼이면 탭 이동 대신 모달 띄우기 (Root Stack으로 이동)
          if (route.name === "UploadButton") {
            navigation.navigate("Upload"); // 탭 내부가 아니라 상위 스택의 Upload로 감
            return;
          }

          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={index}
            onPress={onPress}
            activeOpacity={0.7}
            className="flex-1 items-center justify-center" // flex-1로 5등분 자동 처리
          >
            <View
              className={clsx(
                "w-20 h-16 items-center justify-center rounded-lg", // 둥근 사각형 디자인
                isFocused && route.name !== "Upload"
                  ? "bg-[#DEE1FB]"
                  : "bg-transparent"
              )}
            >
              <Image
                source={iconSource}
                className={clsx(
                  // 아이콘 크기 미세 조정
                  route.name === "UploadButton" ? "w-10 h-10" : "w-7 h-7",
                  route.name === "Home" && "w-9 h-7" // Home 아이콘만 비율이 다르면 예외 처리
                )}
                resizeMode="contain"
              />
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const NullComponent = () => null;

export default function MainTabScreen() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      // screenOptions={{ tabBarStyle: { borderTopWidth: 0, borderRadius: 23 } }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "홈" }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{ title: "캘린더" }}
      />
      <Tab.Screen
        name="Upload"
        options={{ title: "업로드" }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate("Upload");
          },
        }}
      >
        {() => null}
      </Tab.Screen>
      <Tab.Screen
        name="Friend"
        component={FriendScreen}
        options={{ title: "친구목록" }}
      />
      <Tab.Screen
        name="MyPage"
        component={MyPageScreen}
        options={{ title: "내 정보" }}
      />
    </Tab.Navigator>
  );
}
