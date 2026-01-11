import { Dimensions } from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const DESIGN_WIDTH = 390;
const scale = (size: number) => (SCREEN_WIDTH / DESIGN_WIDTH) * size;

/**
 * PLANET_OPTIONS
 * - id: 백엔드와 주고받을 고유 디자인 번호
 * - source: require()를 통한 로컬 이미지 경로
 * - aspectRatio: 행성 이미지의 실제 가로/세로 비율 (가로 / 세로)
 */
export const PLANET_OPTIONS = [
  {
    id: 1,
    source: require("@/src/assets/planet_blur/planetBlur_0.png"),
    aspectRatio: 119 / 100,
    sizeScale: 1.15,
  },
  {
    id: 2,
    source: require("@/src/assets/planet_blur/planetBlur_1.png"),
    aspectRatio: 107 / 100,
    sizeScale: 1.0,
  },
  {
    id: 3,
    source: require("@/src/assets/planet_blur/planetBlur_2.png"),
    aspectRatio: 119 / 100,
    sizeScale: 1.3,
  },
  {
    id: 4,
    source: require("@/src/assets/planet_blur/planetBlur_3.png"),
    aspectRatio: 106 / 100,
    sizeScale: 1.2,
  },
  {
    id: 5,
    source: require("@/src/assets/planet_blur/planetBlur_4.png"),
    aspectRatio: 86 / 90,
    sizeScale: 1.15,
  },
  {
    id: 6,
    source: require("@/src/assets/planet_blur/planetBlur_5.png"),
    aspectRatio: 125 / 90,
    sizeScale: 1.4,
  },
];

export const getPlanetDesign = (id: number) => {
  return PLANET_OPTIONS.find((opt) => opt.id === id) || PLANET_OPTIONS[0];
};
