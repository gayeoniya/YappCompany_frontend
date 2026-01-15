import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MemoData } from "../screens/memory/MemoPopupScreen";

export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  SignUp: {
    registration_token: string; // 필수 (아까 202 응답받은 토큰)
    email?: string; // 선택 (이메일 미리 채우기용)
    profileImg?: string;
  };
  Register: {
    registrationToken: string | string[] | undefined;
    email?: string;
    profileImg?: string;
  };
  Upload: undefined;
  DailyMemory: { date: string; memoryId?: number | string };
  MemoPopup: {
    data: MemoData;
    hideActions?: boolean;
    hideDelete?: boolean;
    showHeart?: boolean;
    showPlanet?: boolean;
    showSend?: boolean;
    showTrash?: boolean;
    footerText?: string;
  };
  Alarm: undefined;
  PlanetDetail: {
    planetId: number;
    typeId: number;
    planetName: string;
    planetImage: any;
    shouldRefresh?: boolean;
    isCore?: boolean;
  };
  PlanetAddModal:
    | {
        isEdit?: boolean;
        planetId?: number;
        currentName?: string;
        currentImageId?: number;
        disableNameEdit?: boolean;
        onSuccess?: (newName: string, newImageId: number) => void;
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
    intro?: string | null;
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
