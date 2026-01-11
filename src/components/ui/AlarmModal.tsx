import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  Dimensions,
} from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface AlarmModalProps {
  isVisible: boolean;
  onClose: () => void; // 아니오 버튼 -> 실행할 함수
  onConfirm: () => void; // 네 버튼 -> 실행할 함수
  title: React.ReactNode;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  hideCancel?: boolean;
}

export default function AlarmModal({
  isVisible,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "확인",
  cancelText = "취소",
  hideCancel = false,
}: AlarmModalProps) {
  return (
    <Modal
      animationType="fade"
      transparent
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.modalContent}>
          <View style={styles.titleContainer}>
            <Text allowFontScaling={false} style={styles.mainTitleStyle}>
              {title}
            </Text>
          </View>

          {description && (
            <Text allowFontScaling={false} style={styles.descriptionText}>
              {description}
            </Text>
          )}

          <View style={styles.buttonContainer}>
            {!hideCancel && (
              <TouchableOpacity
                style={[styles.button, styles.cancelBtn]}
                onPress={onClose}
              >
                <Text allowFontScaling={false} style={styles.cancelText}>
                  {cancelText}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[
                styles.button,
                styles.confirmBtn,
                hideCancel && styles.confirmBtnFull,
              ]}
              onPress={onConfirm}
            >
              <Text allowFontScaling={false} style={styles.confirmText}>
                {confirmText}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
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
  confirmBtnFull: {
    flex: 1,
  },
  cancelText: { fontSize: 13, fontWeight: "bold" },
  confirmText: { fontSize: 13, color: "white", fontWeight: "bold" },
});
