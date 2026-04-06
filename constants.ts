import { ApronSettings } from './types';

const DEFAULT_PROMPT = `10-count twill cotton fabric with visible diagonal twill weave pattern
heavyweight twill fabric — natural wrinkles and creases showing authentic textile weight
ZERO specular highlights — fabric absorbs light completely, no bright spots anywhere
completely matte finish, no shine, no gloss, no reflection on any part of the surface
light is scattered diffusely by the fabric fibers — no mirror-like or glossy response to light
soft diffused lighting with large light source, extremely even illumination
realistic fabric drape with subtle gravity-driven wrinkles
individual thread irregularities visible in the weave
preserve the original background color from the input image exactly as-is, professional product photography`;

export const DEFAULT_SETTINGS: ApronSettings = {
  prompt: DEFAULT_PROMPT,
  resolution: '1K',
  numberOfImages: 1,
};

export const RESOLUTIONS = ['1K', '2K', '4K'];
export const IMAGE_COUNTS = [1, 2, 3, 4];
