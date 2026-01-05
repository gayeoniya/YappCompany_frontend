import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, ImageBackground } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface MemoCardProps {
    emotion: number;     
    content: string;     
    photo_url?: string;  
    created_at: string;  
}

const MemoCard: React.FC<MemoCardProps> = ({ emotion, content, photo_url, created_at }) => {
    // 날짜 포맷 변환 
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
        
        const y = date.getFullYear();
        const m = date.getMonth() + 1;
        const d = date.getDate();
        const day = dayNames[date.getDay()];
        
        const time = date.toLocaleTimeString('en-US', { 
            hour: 'numeric', 
            minute: '2-digit', 
            hour12: true, 
            timeZone: 'Asia/Seoul'
        });

        return {
        topDate: `${y}. ${m}. ${d}. ${day}`,
        topTime: time
        };
    };
    const { topDate, topTime } = formatDate(created_at);

    // 감정 별 메모지 매핑
    const getMemoImage = (id: number) => {
        const memoImages: { [key: number]: any } = {
        0: require('../assets/memo/happy.png'), // 기쁨
        1: require('../assets/memo/sad.png'), // 슬픔
        2: require('../assets/memo/funny.png'), // 웃김
        3: require('../assets/memo/angry.png'), // 화남
        4: require('../assets/memo/unrest.png'), // 불안
        5: require('../assets/memo/excite.png'), // 설렘
        6: require('../assets/memo/surprise.png'), // 놀람
        };
        return memoImages[id] || memoImages[0];
    };

return (
    // 💡 ImageBackground를 최외곽으로 설정하여 전체 배경으로 사용
    <ImageBackground 
      source={getMemoImage(emotion)} 
      style={styles.background}
      resizeMode="stretch"
    >
      {/* 상단 헤더: 날짜와 시간 */}
      <View style={styles.header}>
        <Text style={styles.dateText}>
          {topDate} <Text style={styles.timeText}>{topTime}</Text>
        </Text>
      </View>

      {/* 중앙 콘텐츠: 텍스트(상단) + 사진(하단 중앙) */}
      <View style={styles.contentWrapper}>
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* 텍스트 내용 */}
          <Text style={styles.contentText}>{content}</Text>
          
          {/* 정사각형 사진 (중앙 하단 배치) */}
          {photo_url && (
            <Image 
              source={{ uri: photo_url }} 
              style={styles.contentImage} 
              resizeMode="cover"
            />
          )}
        </ScrollView>
      </View>

      {/* 하단 아이콘 섹션 (중앙 집중) */}
      <View style={styles.footer}>
        <MaterialCommunityIcons name="heart-outline" size={24} color="#4A5086" />
        <MaterialCommunityIcons name="delete-outline" size={24} color="#4A5086" />
        <MaterialCommunityIcons name="send-outline" size={24} color="#4A5086" />
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1, 
    width: '100%',
    padding: 25, 
    paddingTop: 20,
    justifyContent: 'space-between',
  },
  header: {
    marginTop: -5,
    marginBottom: 5,
    alignItems: 'flex-start'
  },
  dateText: { 
    fontSize: 16, 
    fontWeight: 'normal', 
    color: '#4A5086', 
  },
  timeText: { 
    fontSize: 11, 
    fontWeight: 'normal', 
    opacity: 0.7, 
  },
  contentWrapper: {
    flex: 1,
    marginVertical: '3%',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between', // 텍스트는 위로, 사진은 아래로 밀어줌
    paddingBottom: 10,
    width: '80%',
    marginTop: 10,
    marginLeft: 5
  },
  contentText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    paddingHorizontal: 5,
  },
  contentImage: {
    width: '60%', // 사진 크기 조절 (중앙 배치 시 적당한 크기)
    aspectRatio: 1, // 정사각형 유지
    borderRadius: 12,
    alignSelf: 'center', // 가로 중앙 정렬
    marginTop: 20,
    marginBottom: 5,
    marginRight: 10
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center', // 아이콘 뭉치 중앙 정렬
    alignItems: 'center',
    gap: 10, // 아이콘 사이 간격
    marginRight: 35
  },
});

export default MemoCard;
