import React, { useCallback, useState } from "react";
import { TouchableOpacity, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { BellIcon } from "@/src/components/icons";
import api from "@/src/api/api";

export default function HeaderAlarmButton() {
  const navigation = useNavigation<any>();
  const [hasUnread, setHasUnread] = useState(false);

  const fetchHasUnread = useCallback(async () => {
    try {
      const res = await api.get("/notification/list");
      const list = Array.isArray(res.data) ? res.data : [];
      const unreadExists = list.some((n: any) => !n.is_read);
      setHasUnread(unreadExists);
    } catch {
      setHasUnread(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchHasUnread();
    }, [fetchHasUnread])
  );

  return (
    <TouchableOpacity
      onPress={() => navigation.navigate("Alarm")}
      activeOpacity={0.8}
      style={{ position: "relative" }}
    >
      <BellIcon />

      {hasUnread && (
        <View
          style={{
            position: "absolute",
            top: -5,
            right: -3,
            width: 7,
            height: 7,
            borderRadius: 4,
            backgroundColor: "#A29AE8",
          }}
        />
      )}
    </TouchableOpacity>
  );
}
