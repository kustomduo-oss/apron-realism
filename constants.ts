import { ApronSettings } from './types';

const DEFAULT_PROMPT = `이 3D 앞치마 렌더링 이미지를 고품질 실사 제품 사진으로 변환해주세요.
고성능 카메라로 촬영한 실제 사진처럼 보여야 합니다.

핵심 요구사항:
- 소재: 캔버스 코튼 (면)
- 질감: 자연스러운 직물 짜임과 미세한 디테일
- 조명: 부드러운 스튜디오 조명 (Softbox)
- 디테일: 사실적인 박음질, 자연스러운 주름, 빛 반사
- 상태: 너무 빳빳하지 않은, 자연스러운 사용감

지시사항:
3D 모델의 포즈와 구조는 정확히 유지하되, 인공적인 느낌을 실제 소재의 느낌으로 완벽하게 대체하세요.`;

export const DEFAULT_SETTINGS: ApronSettings = {
  prompt: DEFAULT_PROMPT,
  resolution: '1K',
  numberOfImages: 1
};

export const RESOLUTIONS = ['1K', '2K', '4K'];
export const IMAGE_COUNTS = [1, 2, 3, 4];