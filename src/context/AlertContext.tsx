// src/context/AlertContext.tsx
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import AlarmModal from "@/src/components/ui/AlarmModal";

// 알림창 옵션 타입 정의
interface AlertOptions {
  title: React.ReactNode; // 제목
  description?: string; // 설명 (선택)
  confirmText?: string; // 확인 버튼 텍스트 (기본: 확인)
  cancelText?: string; // 취소 버튼 텍스트 (기본: 취소)
  hideCancel?: boolean; // 취소 버튼 숨김 여부
  onConfirm?: () => void | Promise<void | boolean>; // 확인 버튼 클릭 시 실행할 함수
  closeOnConfirm?: boolean; // 확인 누르면 창 닫을지 여부 (연속 알림 시 false)
}

interface AlertContextType {
  showAlert: (options: AlertOptions) => void;
  closeAlert: () => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider = ({ children }: { children: ReactNode }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [options, setOptions] = useState<AlertOptions>({ title: "" });

  const showAlert = useCallback((opts: AlertOptions) => {
    setOptions({
      closeOnConfirm: true, // 기본값 설정
      confirmText: "확인",
      cancelText: "취소",
      ...opts,
    });
    setIsVisible(true);
  }, []);

  const closeAlert = useCallback(() => {
    setIsVisible(false);
  }, []);

  const handleConfirm = async () => {
    if (options.onConfirm) {
      const result = await options.onConfirm();
      if (result === false) return;
    }

    // closeOnConfirm이 true일 때만 닫기 (연속 알림을 위해)
    if (options.closeOnConfirm) {
      closeAlert();
    }
  };

  return (
    <AlertContext.Provider value={{ showAlert, closeAlert }}>
      {children}
      {/* 전역 공간에 단 하나의 모달을 배치 */}
      <AlarmModal
        isVisible={isVisible}
        onClose={closeAlert}
        onConfirm={handleConfirm}
        title={options.title}
        description={options.description}
        confirmText={options.confirmText}
        cancelText={options.cancelText}
        hideCancel={options.hideCancel}
      />
    </AlertContext.Provider>
  );
};

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context)
    throw new Error("useAlert must be used within an AlertProvider");
  return context;
};
