import { NativeStackNavigationProp } from "@react-navigation/native-stack";

export type RootStackParamList = {
  Login: undefined;
  SignUp: {
    registration_token: string; // 필수 (아까 202 응답받은 토큰)
    email?: string; // 선택 (이메일 미리 채우기용)
    profileImg?: string;
  };
  Main: undefined;
  Register: { 
    registrationToken: string | string[] | undefined,
    email?: string;
    profileImg?: string;
  };
  Upload: undefined;
  Alarm: undefined;
  PlanetDetail: { planetId: number; planetName: string };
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
  DiaryModal: { diaryId: number };
  FriendManageScreen: undefined;
  FriendAddScreen: undefined;

  FriendDetailScreen: { 
    friendId: number; 
    userId: string; 
    name: string; 
    profileImg?: string | null; 
    intro?: string | null 
  };
};

export type TabParamList = {
  Home: undefined;
  Calendar: undefined;
  UploadButton: undefined;
  Friend: undefined;
  MyPage: undefined;
};

export type RootNavigationProp = NativeStackNavigationProp<RootStackParamList>;
