import React from "react";
import { Image, View } from "react-native";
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
      screenOptions={{
        headerShown: false,
        tabBarStyle: { borderTopWidth: 0, borderRadius: 5 },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: "",
          tabBarIcon: ({ focused }) => (
            <View
              style={{
                width: 78,
                height: 70,
                backgroundColor: focused ? "#DEE1FB" : "transparent",
                justifyContent: "center",
                alignItems: "center",
                marginTop: -6,
                borderRadius: 5
              }}
            >
              <Image
                source={
                  focused
                    ? require("@/src/assets/img/main_color.png")
                    : require("@/src/assets/img/main.png")
                }
                style={{ width: 45, height: 26.25, margin: 10 }}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{
          title: "",
          tabBarIcon: ({ focused }) => (
            <View
              style={{
                width: 78,
                height: 70,
                backgroundColor: focused ? "#DEE1FB" : "transparent",
                justifyContent: "center",
                alignItems: "center",
                marginTop: -6,
                borderRadius: 5
              }}
            >
              <Image
                source={
                  focused
                    ? require("@/src/assets/img/calender_color.png")
                    : require("@/src/assets/img/calender.png")
                }
                style={{ width: 30.54, height: 27, margin: 10 }}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Upload"
        options={{
          title: "",
          tabBarIcon: ({ focused }) => (
      <Image
        source={require("@/src/assets/img/upload.png")}
        style={{ width: 40, height: 40, marginBottom: 4 }}
      />
          ),
        }}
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
        options={{
          title: "",
          tabBarIcon: ({ focused }) => (
            <View
              style={{
                width: 78,
                height: 70,
                backgroundColor: focused ? "#DEE1FB" : "transparent",
                justifyContent: "center",
                alignItems: "center",
                marginTop: -6,
                borderRadius: 5
              }}
            >
              <Image
                source={
                  focused
                    ? require("@/src/assets/img/friendpage_color.png")
                    : require("@/src/assets/img/friendpage.png")
                }
                style={{ width: 29, height: 29, margin: 10 }}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="MyPage"
        component={MyPageScreen}
        options={{
          title: "",
          tabBarIcon: ({ focused }) => (
            <View
              style={{
                width: 78,
                height: 70,
                backgroundColor: focused ? "#DEE1FB" : "transparent",
                justifyContent: "center",
                alignItems: "center",
                marginTop: -6,
                borderRadius: 5
              }}
            >
              <Image
                source={
                  focused
                    ? require("@/src/assets/img/mypage_color.png")
                    : require("@/src/assets/img/mypage.png")
                }
                style={{ width: 29, height: 29, margin: 10 }}
              />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}
