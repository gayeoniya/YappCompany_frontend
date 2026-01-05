import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, BackHandler, StyleSheet   } from "react-native";
import { useNavigation } from "@react-navigation/native";
import MemoCard from "@/src/components/memo";
import Svg, {Path} from "react-native-svg";

export default function UploadCompleteScreen() {
  const navigation = useNavigation();

  const handleClose = () => {
    // 현재 UploadNavigator의 부모(RootStack)를 찾아서 뒤로가기 -> 모달 닫힘
    navigation.getParent()?.goBack();
  };

  // 안드로이드 하드웨어 뒤로가기 버튼 처리
  useEffect(() => {
    const backAction = () => {
      handleClose();
      return true; // 기본 동작 막음
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, []);
  
  // 임시 데이터
  const memoryData = {
    emotion: 0, 
    emotionLabel: '기쁨', 
    content: "와 진짜 오늘 농구 찢었따ㅏ 던지기만 하면 3점슛이 들어가네 ㅋㅋ",
    photo_url: "https://cdn.royalcanin-weshare-online.io/uD_H93oBRYZmsWpcK7dZ/v5/bp-lot-1-shiba-couleur-human", 
    created_at: new Date().toISOString(), 
  };

return (
    <View style={styles.container}>
      {/* 1. 상단 텍스트 영역: marginTop을 크게 주어 아래로 배치 */}
      <View style={styles.topSection}>
        <Text style={styles.baseText}>이 찰나에서 느껴진 감정은</Text>
        <Text style={styles.baseText}>
          <Text style={styles.emotionText}>'{memoryData.emotionLabel}'</Text>이에요.
        </Text>
        
        <TouchableOpacity style={styles.linkButton}>
          <Text style={styles.subText}>이 감정이 맞지 않나요?</Text>
        </TouchableOpacity>
      </View>

      {/* 2. 중앙 메모지 영역: flex를 활용하고 너비를 넓게 설정 */}
      <View style={styles.cardSection}>
        <View style={styles.cardWrapper}>
          <MemoCard
            emotion={memoryData.emotion}
            content={memoryData.content}
            photo_url={memoryData.photo_url}
            created_at={memoryData.created_at}
          />
        </View>
      </View>

      {/* 3. 하단 확인 버튼 */}
      <TouchableOpacity onPress={handleClose} style={styles.confirmButton}>
        <Text style={styles.confirmButtonText}>확인</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10, // 좌우 여백
  },
  topSection: {
    marginTop: 70, // 텍스트를 아래로 더 내림
    alignItems: 'center',
  },
  baseText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#4A5086',
    lineHeight: 30,
  },
  emotionText: {
    color: '#A29AE8', 
  },
  linkButton: {
    marginTop: 10,
  },
  subText: {
    fontSize: 13,
    color: '#B0B0B0',
    textDecorationLine: 'underline',
  },
  cardSection: {
    flex: 1, 
    width: "100%",
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardWrapper: {
    width: "110%", 
    aspectRatio: 0.8, 
    marginLeft: 50
  },
  confirmButton: {
    backgroundColor: '#A29AE8', 
    width: '85%',
    alignSelf: 'center',
    paddingVertical: 18,
    borderRadius: 15,
    marginBottom: 40, 
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
