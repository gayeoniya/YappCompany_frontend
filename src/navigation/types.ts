import { NativeStackNavigationProp } from "@react-navigation/native-stack";

export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  Upload: undefined;
  Alarm: undefined;
  PlanetAddModal: undefined;
};

export type TabParamList = {
  Home: undefined;
  Calendar: undefined;
  UploadButton: undefined;
  Friend: undefined;
  MyPage: undefined;
};

export type RootNavigationProp = NativeStackNavigationProp<RootStackParamList>;
