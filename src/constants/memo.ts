export const MEMO_IMAGES: Record<string, any> = {
  // 기쁨
  "joy": require("@/src/assets/img/memo/기쁨.png"),
  "joy_love": require("@/src/assets/img/memo/기쁨설렘.png"),
  "joy_surprise": require("@/src/assets/img/memo/기쁨놀람.png"),
  "joy_pride": require("@/src/assets/img/memo/기쁨화남.png"),

  // 슬픔
  "sad": require("@/src/assets/img/memo/슬픔.png"),
  "sad_anxious": require("@/src/assets/img/memo/슬픔불안.png"),
  "sad_surprise": require("@/src/assets/img/memo/슬픔놀람.png"),

  // 불안
  "anxious": require("@/src/assets/img/memo/불안.png"),
  "anxious_surprise": require("@/src/assets/img/memo/불안놀람.png"),

  // 화남
  "angry": require("@/src/assets/img/memo/화남.png"),
  "angry_surprise": require("@/src/assets/img/memo/화남놀람.png"),

  // 기본
  "default": require("@/src/assets/img/memo/기쁨.png"),
};

// 감정 ID(숫자) -> 메모지 키(문자열) 매핑 테이블
const EMOTION_TO_MEMO_KEY: { [key: number]: string } = {
  0: "joy",             
  1: "sad",             
  2: "joy",             
  3: "angry",           
  4: "anxious",         
  5: "joy_love",        
  6: "joy_surprise",    

  7: "sad",            
  8: "joy",           
  9: "joy_pride",      
  10: "joy",            
  11: "joy_love",       
  12: "joy_surprise",   

  13: "sad",            
  14: "sad",            
  15: "sad_anxious",    
  16: "sad",            
  17: "sad_surprise",   

  18: "angry",          
  19: "anxious",        
  20: "joy_love",       
  21: "joy_surprise",   
  22: "anxious",        
  23: "angry",          
  24: "angry_surprise", 

  25: "anxious",        
  26: "anxious_surprise",
  27: "joy_love",       
};

/**
 * 감정 ID를 받아 메모지 이미지를 반환하는 함수
 */
export const getMemoImage = (id: number | undefined | null) => {
  if (id === undefined || id === null) return MEMO_IMAGES["default"];

  const key = EMOTION_TO_MEMO_KEY[id];
  return MEMO_IMAGES[key] || MEMO_IMAGES["default"];
};