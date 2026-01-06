import { NativeStackNavigationProp } from "@react-navigation/native-stack";

export type RootStackParamList = {
  Login: undefined;
  Main: { shouldRefresh?: boolean };
  Upload: undefined;
  Alarm: undefined;
  PlanetDetail: {
    planetId: number;
    planetName: string;
    planetImage: any;
    shouldRefresh?: boolean;
  };
  PlanetAddModal:
    | {
        isEdit?: boolean;
        planetId?: number;
        currentName?: string;
        currentImageId?: number;
      }
    | undefined;

  SettingScreen: undefined;
  ChangeProfile: undefined;
};

export type TabParamList = {
  Home: undefined;
  Calendar: undefined;
  UploadButton: undefined;
  Friend: undefined;
  MyPage: undefined;
};

export type RootNavigationProp = NativeStackNavigationProp<RootStackParamList>;
