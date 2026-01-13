import React from "react";
import { View, TouchableOpacity } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import clsx from "clsx";

import {
  LogoIcon,
  BellIcon,
  PlusPlanetIcon,
  SettingIcon,
} from "@/src/components/icons";
import { COLORS } from "@/src/constants/color";

import HomeScreen from "./home/HomeScreen";
import CalendarScreen from "./calendar/CalendarScreen";
import UploadScreen from "./upload/UploadInputScreen";
import FriendScreen from "./friend/FriendScreen";
import MyPageScreen from "./mypage/MyPageScreen";

import {
  MainIcon,
  CalendarIcon,
  UploadIcon,
  FriendIcon,
  MyPageIcon,
} from "@/src/components/icons";

import { RootStackParamList, TabParamList } from "../navigation/types";
import "@/global.css";

type MainTabScreenProps = NativeStackScreenProps<RootStackParamList, "Main">;
const Tab = createBottomTabNavigator<TabParamList>();

// 1. 아이콘 컴포넌트 매핑 (이미지 경로 대신 컴포넌트 자체를 매핑)
const TAB_CONFIG: Record<string, { component: React.FC<any>; size: number }> = {
  Home: {
    component: MainIcon,
    size: 38,
  },
  Calendar: {
    component: CalendarIcon,
    size: 27,
  },
  UploadButton: {
    component: UploadIcon,
    size: 40,
  },
  Friend: {
    component: FriendIcon,
    size: 28,
  },
  MyPage: {
    component: MyPageIcon,
    size: 22,
  },
};

// 2. 탭바 컴포넌트 구현
function CustomTabBar({ state, descriptors, navigation }: any) {
  const { bottom } = useSafeAreaInsets();

  // 색상 상수 정의
  const ACTIVE_COLOR = COLORS.primary; // 활성화 색상 (보라색 계열)
  const INACTIVE_COLOR = "#BFBFBF"; // 비활성화 색상 (회색)

  return (
    <View
      style={{ paddingBottom: bottom }}
      className="flex-row bg-white border-t-0 shadow-sm px-2 pt-2 h-auto"
    >
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        // 3. 현재 라우트에 맞는 아이콘 컴포넌트 가져오기
        const { component: IconComponent, size } = TAB_CONFIG[route.name];

        // 4. 색상 결정 로직
        const iconColor = isFocused ? ACTIVE_COLOR : INACTIVE_COLOR;

        const onPress = () => {
          if (route.name === "UploadButton") {
            navigation.navigate("Upload");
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
            className="flex-1 items-center justify-center"
          >
            <View
              className={clsx(
                "w-16 h-12 items-center justify-center rounded-2xl", // 배경 박스 스타일링
                isFocused && route.name !== "UploadButton"
                  ? "bg-[#DEE1FB]" // 활성화 시 배경색
                  : "bg-transparent"
              )}
            >
              {/* 6. SVG 컴포넌트 렌더링 */}
              <IconComponent color={iconColor} size={size} />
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
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen
        name="UploadButton"
        component={NullComponent}
        listeners={{ tabPress: (e) => e.preventDefault() }}
      />
      <Tab.Screen name="Friend" component={FriendScreen} />
      <Tab.Screen name="MyPage" component={MyPageScreen} />
    </Tab.Navigator>
  );
}
