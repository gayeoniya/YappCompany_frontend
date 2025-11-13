import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import HomeScreen from "./HomeScreen";
import CalendarScreen from "./CalendarScreen";
import FriendScreen from "./FriendScreen";
import MyPageScreen from "./MyPageScreen";

import { RootStackParamList, TabParamList } from "../navigation/types";
import "@/global.css";

type MainTabScreenProps = NativeStackScreenProps<RootStackParamList, "Main">;
const Tab = createBottomTabNavigator<TabParamList>();

export default function MainTabScreen({ navigation }: MainTabScreenProps) {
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
