import React, { useLayoutEffect, useState, useEffect } from "react";
import { View, Text } from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

// 앞서 만든 컴포넌트 import
import DailyMemoryViewer, {
  MemoryData,
} from "@/src/components/ui/MemoriesViewer";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomHeader from "@/src/components/ui/CustomHeader";
import { LeftArrowIcon, LogoIcon } from "@/src/components/icons";
import { getDateMemory } from "@/src/api/calendar";
import { getMemoImage } from "@/src/constants/memo";

// ------------------------------------------------------------------
// 1. 테스트용 더미 데이터 생성기
// ------------------------------------------------------------------
// const generateDummyMemories = (dateStr: string): MemoryData[] => {
//   return [
//     {
//       id: 101,
//       emotion: 0, // 기쁨
//       content:
//         "오늘 아침에는 정말 상쾌하게 일어났다. 햇살이 너무 좋아서 산책을 다녀왔는데, 길가에 핀 꽃들이 너무 예뻤다. 하루의 시작이 완벽하다!",
//       created_at: `${dateStr}T09:30:00`,
//       photo_url: "https://picsum.photos/400/400", // 랜덤 이미지
//     },
//     {
//       id: 102,
//       emotion: 5, // 설렘
//       content:
//         "점심 약속이 있어서 나갔는데, 우연히 옛 친구를 만났다. 세상에 이런 우연이 있다니! 짧게 이야기했지만 너무 반가웠고 연락처도 교환했다.",
//       created_at: `${dateStr}T13:15:00`,
//     },
//     {
//       id: 103,
//       emotion: 2, // 웃김
//       content:
//         "카페에서 일하다가 커피를 쏟았는데 모양이 하트 모양이었다 ㅋㅋㅋ 어이가 없어서 한참 웃었네. 긍정적으로 생각하자!",
//       created_at: `${dateStr}T15:45:00`,
//     },
//     {
//       id: 104,
//       emotion: 1, // 슬픔
//       content:
//         "저녁에 집에 돌아오니 너무 피곤했다. 아무것도 하기 싫고 그냥 눕고만 싶다. 내일은 좀 덜 바빴으면 좋겠다.",
//       created_at: `${dateStr}T20:00:00`,
//     },
//     {
//       id: 105,
//       emotion: 4, // 불안
//       content:
//         "자기 전에 내일 할 일을 정리하는데 빠트린 게 있는 것 같아서 불안하다. 메모를 꼼꼼히 해두자.",
//       created_at: `${dateStr}T23:30:00`,
//     },
//   ];
// };

// ------------------------------------------------------------------
// 2. 스크린 컴포넌트
// ------------------------------------------------------------------
type RootStackParamList = {
  DailyMemory: { date: string }; // 네비게이션 파라미터 타입 정의
};

export default function DailyMemoryScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const route = useRoute<RouteProp<RootStackParamList, "DailyMemory">>();

  // 파라미터로 날짜를 받거나, 없으면 오늘 날짜 사용 (테스트용)
  const targetDate =
    route.params?.date || new Date().toISOString().split("T")[0];

  // 데이터 로드
  const [memories, setMemories] = useState<MemoryData[]>([]);
  const [loading, setLoading] = useState(true);

  // 헤더 숨기기 (몰입감을 위해)
  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  useEffect(() => {
    const fetchMemories = async () => {
      try {
        setLoading(true);
        console.log(`[상세 조회] ${targetDate} 데이터 요청...`);
        
        const data = await getDateMemory(targetDate);
        
        // 백엔드 응답이 배열인지, 객체({memories: [...]})인지 확인
        const list = Array.isArray(data) ? data : (data.memories || data.data || []);
        
        console.log(`[상세 조회] ${list.length}개의 기억 발견`);

        // 화면에 보여줄 포맷으로 변환
        const mappedMemories: MemoryData[] = list.map((item: any) => {
          // 감정 번호 숫자로 변환
          const emotionId = Number(item.emotion);

          return {
            id: item.id ?? item.memory_id,         // ID
            emotion: emotionId,                    // 감정 번호
            content: item.content,                 // 내용
            created_at: item.created_at,           // 작성 시간
            // 이미지 URL (필드명 확인 필요: photo_url, image_url 등)
            photo_url: item.photo_url || item.image_url || null, 
            
            // 감정 번호에 맞는 메모지 이미지 자동 선택!
            memoImage: getMemoImage(emotionId), 
          };
        });

        // (선택) 시간순 정렬: 아침 -> 밤
        mappedMemories.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

        setMemories(mappedMemories);
      } catch (error) {
        console.error("Daily fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMemories();
  }, [targetDate]);
  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <CustomHeader
        left={<LeftArrowIcon />}
        onLeftPress={() => navigation.goBack()}
        title={<LogoIcon size={75} />}
      />
      <Text className="mt-6 mb-4 text-md text-gray-400 text-center">
        이 날의 기록을 기억 속에서 다시 꺼내봤어요.
      </Text>
      <DailyMemoryViewer
        memories={memories}
        initialIndex={0} // 첫 번째 기억부터 시작
      />
    </SafeAreaView>
  );
}
