import { NativeStackNavigationProp } from "@react-navigation/native-stack";

export type UploadStackParamList = {
  Input: undefined; // 입력 화면
  Uploading: {
    // 업로딩 화면 (필요시 데이터 전달)
    text: string;
    image: string | null;
  };
  Complete: {
    text: string;
    image: string | null;
    emotion_code: number;
    emotion_labels: string[];
  }; // 완료 화면
};

export type UploadNavigationProp =
  NativeStackNavigationProp<UploadStackParamList>;
