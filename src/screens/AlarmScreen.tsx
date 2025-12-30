import React, { useState } from "react";
import { View, Text, TouchableOpacity, Image, FlatList, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";

// 테스트 데이터 
const INITIAL_ALARM_DATA = [
  { id: 1, type: 'friend_request', name: '김가연', message: '님에게 친구 요청이 왔어요.' },
  { id: 2, type: 'friend_request', name: '김서연', message: '님에게 친구 요청이 왔어요.' },
  { id: 3, type: 'friend_request', name: '장호빈', message: '님에게 친구 요청이 왔어요.' },
  { id: 4, type: 'item_received', name: '장호빈', message: '님이 구슬을 보냈어요.' },
];

export default function AlarmScreen() {
  const navigation = useNavigation();
  
  // 2. 알람 리스트 상태 관리
  const [notifications, setNotifications] = useState(INITIAL_ALARM_DATA);
  // 3. 클릭된 아이템의 ID를 저장 (배경색 변경용)
  const [clickedId, setClickedId] = useState(null);

  const handleAlarmClick = (item) => {
    // A. 클릭 시 해당 아이템 ID 저장 (배경색이 즉시 변함)
    setClickedId(item.id);

    // B. 관련 화면으로 이동 (예시: 'Profile' 또는 'Detail' 화면)
    // 0.5초 정도 뒤에 이동하거나 즉시 이동하도록 설정 가능합니다.
    setTimeout(() => {
      // 실제 이동 로직 (화면 이름은 프로젝트 설정에 맞춰 수정하세요)
      // navigation.navigate("DetailScreen", { id: item.id }); 

      // C. 확인한 알람은 리스트에서 삭제
      const filteredData = notifications.filter(n => n.id !== item.id);
      setNotifications(filteredData);
      setClickedId(null); // 클릭 상태 초기화
      
      console.log(`${item.name}의 알람을 확인하여 삭제했습니다.`);
    }, 300); // 0.3초 뒤에 삭제 및 이동 시뮬레이션
  };

  const renderItem = ({ item }) => {
    const isClicked = clickedId === item.id;

    return (
      <TouchableOpacity 
        activeOpacity={0.9}
        onPress={() => handleAlarmClick(item)}
        style={[
          styles.itemContainer,
          { backgroundColor: isClicked ? '#E8EAF6' : '#FFFFFF' } // 클릭 시 배경색 보라색 계열로 변경
        ]}
      >
        <View className="flex-row items-center flex-1">
          <View style={styles.profileCircle}>
            <Image 
              source={require("@/src/assets/img/profile.png")} 
              style={{ width: '100%', height: '100%' }}
              resizeMode="contain"
            />
          </View>

          {/* 텍스트 내용 */}
          <View className="ml-4 flex-1">
            <Text style={styles.messageText}>
              <Text style={{ fontWeight: "700" }}>{item.name} </Text>
              {item.message}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-white pt-12">
      {/* 상단바 */}
      <View className="w-full h-[56px] flex-row items-center justify-center px-6 mb-2">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ position: "absolute", left: 24 }}
        >
          <Image
            source={require("@/src/assets/img/go_back.png")}
            style={{ width: 30, height: 30 }}
            resizeMode="contain"
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>알림</Text>
      </View>

      {/* 알림 리스트 영역 */}
      {notifications.length > 0 ? (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      ) : (
        // 알람이 다 사라졌을 때 보여줄 화면
        <View className="flex-1 items-center justify-center">
          <Text className="text-gray-400">확인할 알림이 없습니다.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#4A5086",
    includeFontPadding: false,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  profileCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EAEAEA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageText: {
    fontSize: 15,
    color: "#333333",
    lineHeight: 20,
  }
});