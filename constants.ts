import { ApronSettings } from './types';

const DEFAULT_PROMPT = `소재 및 질감:
- 두꺼운 캔버스 코튼 (12oz 이상), 자연스러운 직물 짜임이 보일 것
- 박음질 라인의 실 디테일, 미세한 주름과 구김
- 너무 빳빳하지 않은 자연스러운 사용감

조명 및 촬영:
- 3포인트 소프트박스 스튜디오 조명
- 순백 또는 밝은 회색 seamless 배경
- 앞치마 전면이 정면으로 보이도록 (플랫레이 또는 행거 착용)
- 하이라이트와 그림자가 입체감을 살릴 것

품질:
- 쇼핑몰 대표 이미지 수준의 선명도
- 패브릭 표면에 자연스러운 빛 반사`;

export const DEFAULT_SETTINGS: ApronSettings = {
  prompt: DEFAULT_PROMPT,
  resolution: '1K',
  numberOfImages: 1
};

export const RESOLUTIONS = ['1K', '2K', '4K'];
export const IMAGE_COUNTS = [1, 2, 3, 4];