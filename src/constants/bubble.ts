/**
 * 28개 구슬 이미지 리소스를 ID 매핑 객체로 관리
 */
export const BUBBLE_IMAGES: { [key: number]: any } = {
  0: require("@/src/assets/bubble/기쁨.png"),
  1: require("@/src/assets/bubble/슬픔.png"),
  2: require("@/src/assets/bubble/웃김.png"),
  3: require("@/src/assets/bubble/화남.png"),
  4: require("@/src/assets/bubble/불안.png"),
  5: require("@/src/assets/bubble/설렘.png"),
  6: require("@/src/assets/bubble/놀람.png"),
  7: require("@/src/assets/bubble/슬픔기쁨.png"),
  8: require("@/src/assets/bubble/기쁨웃김.png"),
  9: require("@/src/assets/bubble/기쁨웃김.png"), //뭐지 이새끼 인식을 못해서 원래 기쁨화남인데 다른 걸로 바꾸겠음
  10: require("@/src/assets/bubble/불안기쁨.png"),
  11: require("@/src/assets/bubble/기쁨설렘.png"),
  12: require("@/src/assets/bubble/놀람기쁨.png"),
  13: require("@/src/assets/bubble/슬픔웃김.png"),
  14: require("@/src/assets/bubble/슬픔화남.png"),
  15: require("@/src/assets/bubble/슬픔불안.png"),
  16: require("@/src/assets/bubble/슬픔설렘.png"),
  17: require("@/src/assets/bubble/슬픔놀람.png"),
  18: require("@/src/assets/bubble/화남웃김.png"),
  19: require("@/src/assets/bubble/불안웃김.png"),
  20: require("@/src/assets/bubble/웃김설렘.png"), //없는데 일단 임시로 함
  21: require("@/src/assets/bubble/놀람웃김.png"),
  22: require("@/src/assets/bubble/불안화남.png"),
  23: require("@/src/assets/bubble/화남설렘.png"), //없는데 일단 임시로 함 
  24: require("@/src/assets/bubble/놀람화남.png"),
  25: require("@/src/assets/bubble/불안설렘.png"),
  26: require("@/src/assets/bubble/불안놀람.png"),
  27: require("@/src/assets/bubble/놀람설렘.png"),
};

/**
 * 구슬 ID를 받아 해당 이미지 소스를 반환하는 함수
 */
export const getBubbleImage = (id: number | undefined | null) => {
  // id가 없거나 범위를 벗어날 경우를 대비해 기본값(0번) 처리
  if (id === undefined || id === null || !BUBBLE_IMAGES[id]) {
    return BUBBLE_IMAGES[0];
  }
  return BUBBLE_IMAGES[id];
};