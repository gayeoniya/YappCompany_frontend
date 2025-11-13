import {
  View,
  Text,
  ScrollView,
  FlatList,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const getItemLayout = (data: any, index: number) => ({
    length: width, // 각 항목의 너비 = 화면 너비
    offset: width * index, // 현재 항목의 시작 위치
    index,
  });

  return (
    <ScrollView className="flex-1 bg-white">
      {/* user info card */}
      <Pressable
        className="
      flex-row m-4 p-4 items-center gap-6 rounded-3xl 
      border border-gray-200 bg-white active:bg-gray-200
      "
        onPress={() => {}}
      >
        <View className="w-16 h-16 bg-purple-400 rounded-full items-center justify-center">
          <Ionicons name="person" size={32} color="white" />
        </View>
        <View className="flex-1">
          <Text className="text-2xl font-bold">홍길동</Text>
          <Text className="text-base text-gray-500">
            모두 구슬을 나눠서 추억을 나눕시다.
          </Text>
        </View>
      </Pressable>

      {/* planet section */}
      <View className="items-center h-80">
        <FlatList
          data={["red", "orange", "gray", "green", "blue"]}
          keyExtractor={(index) => index}
          horizontal
          pagingEnabled
          initialScrollIndex={2}
          getItemLayout={getItemLayout}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => {
            return (
              <View
                className="items-center justify-center h-80"
                style={{ width: width }}
              >
                <Ionicons name={"planet"} size={270} color={item} />
              </View>
            );
          }}
        />
        <View className="absolute left-4 top-[135px]">
          <Ionicons name="chevron-back" size={30} color="gray" />
        </View>

        <View className="absolute right-4 top-[135px]">
          <Ionicons name="chevron-forward" size={30} color="gray" />
        </View>
      </View>

      {/* scroll dummies */}
      <View className="bg-orange-300 p-12 mb-4"></View>
      <View className="bg-orange-300 p-12 mb-4"></View>
      <View className="bg-orange-300 p-12 mb-4"></View>
      <View className="bg-orange-300 p-12 mb-4"></View>
      <View className="bg-orange-300 p-12 mb-4"></View>
      <View className="bg-orange-300 p-12 mb-4"></View>
      <View className="bg-orange-300 p-12 mb-4"></View>
      <View className="bg-orange-300 p-12 mb-4"></View>
      <View className="bg-orange-300 p-12 mb-4"></View>
      <View className="bg-orange-300 p-12 mb-4"></View>
      <View className="bg-orange-300 p-12 mb-4"></View>
      <View className="bg-orange-300 p-12 mb-4"></View>
      <View className="bg-orange-300 p-12 mb-4"></View>
      <View className="bg-orange-300 p-12 mb-4"></View>
    </ScrollView>
  );
}
