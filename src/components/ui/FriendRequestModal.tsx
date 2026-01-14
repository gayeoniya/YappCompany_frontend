import React from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  Dimensions,
} from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type Props = {
  isVisible: boolean;
  name: string;
  onClose: () => void; // 배경 터치(취소)
  onAccept: () => void; // 수락
  onDeny: () => void; // 거절
};

export default function FriendRequestModal({
  isVisible,
  name,
  onClose,
  onAccept,
  onDeny,
}: Props) {
  return (
    <Modal
      transparent
      animationType="fade"
      visible={isVisible}
      onRequestClose={onClose}
    >
      {/* 배경(오버레이): 누르면 닫힘 */}
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        {/* 카드 영역: 눌러도 닫히지 않게 "이벤트 먹기" */}
        <Pressable style={styles.modalContent} onPress={() => {}}>
          <View style={styles.titleContainer}>
            <Text style={styles.mainTitleStyle}>
              <Text style={styles.name}>{name}</Text>
              님이{"\n"}친구 요청을 보냈어요.
            </Text>
          </View>

          <Text style={styles.descriptionText}>
            친구 요청을 수락하시겠습니까?
          </Text>

          <View style={styles.buttonContainer}>
            <Pressable
              style={[styles.button, styles.cancelBtn]}
              onPress={onDeny}
            >
              <Text style={styles.cancelText}>거절</Text>
            </Pressable>

            <Pressable
              style={[styles.button, styles.confirmBtn]}
              onPress={onAccept}
            >
              <Text style={styles.confirmText}>수락</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  modalContent: {
    width: SCREEN_WIDTH * 0.8,
    backgroundColor: "white",
    borderRadius: 15,
    padding: 20,
    alignItems: "center",
  },

  titleContainer: { marginBottom: 12 },

  mainTitleStyle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    color: "#252831",
    lineHeight: 28,
  },
  name: {
    color: "#A29AE8",
    fontWeight: "bold",
  },

  descriptionText: {
    fontSize: 13,
    color: "#B2B2B2",
    textAlign: "center",
    marginBottom: 19,
    fontWeight: "bold",
  },

  buttonContainer: { flexDirection: "row", gap: 12 },

  button: {
    flex: 1,
    height: 38,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelBtn: { backgroundColor: "#F2F2F2" },
  confirmBtn: { backgroundColor: "#A29AE8" },

  cancelText: { fontSize: 13, fontWeight: "bold", color: "#252831" },
  confirmText: { fontSize: 13, color: "white", fontWeight: "bold" },
});
