import { ApronSettings, GenerationResult } from '../types';

const BASE_URL = 'https://api.apiyi.com';

// Helper to convert File to Base64
const fileToBase64 = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      resolve(base64String.split(',')[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// Step 1: Analyze the 3D render to extract precise design details as text
const analyzeDesign = async (
  apiKey: string,
  imageBase64: string,
  mimeType: string
): Promise<string> => {
  const url = `${BASE_URL}/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

  const body = {
    contents: [{
      role: 'user',
      parts: [
        { inlineData: { mimeType, data: imageBase64 } },
        { text: `Analyze this apron image and describe every design detail with precision. Be specific:

- COLORS: Exact shade of each panel/section (e.g. "dark navy #1a2a4a", "off-white cream")
- LOGOS/TEXT/GRAPHICS: Exact content, position (top-left / center-chest / bottom-right etc), color, approximate size
- POCKETS: Count, shape (rectangular/curved/patch), exact position, approximate size relative to apron
- STRAPS: Neck strap style (loop/adjustable/cross-back), waist tie details, hardware (D-rings, snaps, buckles, color of metal)
- STITCHING: Thread color, visible topstitching lines and their positions
- SHAPE: Overall silhouette, bib shape, length
- ANY OTHER notable design details

Use directional terms. This description will be used to ensure the design is perfectly preserved.` }
      ]
    }],
    generationConfig: { temperature: 0.1 },
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) return '';
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  } catch {
    return ''; // fail silently — generation continues without analysis
  }
};

// Slightly different phrasing per attempt to get more variety across multiple images
const PROMPT_VARIATIONS = [
  'natural wrinkles and creases throughout, fabric draping realistically under its own weight',
  'subtle gravity-driven creases, authentic textile irregularities, fabric hanging naturally',
  'realistic fabric folds and drape, organic texture with natural imperfections',
  'genuine fabric behavior with soft wrinkles, textile grain clearly visible',
];

const generateSingle = async (
  apiKey: string,
  model: string,
  imageBase64: string,
  mimeType: string,
  prompt: string,
  resolution: string
): Promise<GenerationResult | null> => {
  const url = `${BASE_URL}/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const body = {
    contents: [
      {
        role: 'user',
        parts: [
          { inlineData: { mimeType, data: imageBase64 } },
          { text: prompt },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ['IMAGE'],
      imageConfig: { imageSize: resolution },
    },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (!res.ok) {
    const errMsg = data?.error?.message || JSON.stringify(data);
    if (res.status === 403 || errMsg.includes('PERMISSION_DENIED')) {
      throw new Error('PERMISSION_DENIED');
    }
    throw new Error(errMsg);
  }

  const candidate = data?.candidates?.[0];
  if (!candidate) return null;

  if (candidate.finishReason && candidate.finishReason !== 'STOP') {
    throw new Error(`Image blocked by safety filter (${candidate.finishReason})`);
  }

  for (const part of candidate.content?.parts ?? []) {
    if (part.inlineData) {
      const respMimeType = part.inlineData.mimeType || 'image/png';
      return {
        id: crypto.randomUUID(),
        imageUrl: `data:${respMimeType};base64,${part.inlineData.data}`,
        timestamp: Date.now(),
        resolution,
      };
    }
  }

  return null;
};

export const generateApronImages = async (
  targetFile: File,
  settings: ApronSettings,
  onProgress?: (message: string) => void
): Promise<GenerationResult[]> => {
  const apiKey = process.env.API_KEY || localStorage.getItem('gemini_api_key') || '';

  // Pro for 2K/4K, Flash for 1K
  const model = (settings.resolution === '2K' || settings.resolution === '4K')
    ? 'gemini-3-pro-image-preview'
    : 'gemini-3.1-flash-image-preview';

  const imageBase64 = await fileToBase64(targetFile);
  const mimeType = targetFile.type || 'image/png';

  // Step 1: Analyze design details
  onProgress?.('디자인 분석 중...');
  const designDescription = await analyzeDesign(apiKey, imageBase64, mimeType);

  const designSection = designDescription
    ? `EXTRACTED DESIGN DETAILS (from input image analysis — preserve ALL of these exactly):\n${designDescription}\n\n`
    : '';

  // Step 2: Generate images
  onProgress?.(`이미지 생성 중... (0 / ${settings.numberOfImages})`);
  let generated = 0;

  const buildPrompt = (i: number) => {
    const variation = PROMPT_VARIATIONS[i % PROMPT_VARIATIONS.length];
    return `Professional product photography. Convert this 3D rendered apron into a photorealistic product photograph completely indistinguishable from a real studio photo.

${designSection}DESIGN PRESERVATION (NON-NEGOTIABLE):
- Every color, logo, text, graphic, and print — identical to input
- Pocket positions, strap routing, hardware placement — identical to input
- Seam lines and construction details — identical to input

PHOTOREALISM — apply all:

1. Natural Imperfection (CRITICAL):
- ${variation}
- Real stitching with minor tension variation — not perfect CGI lines
- Micro yarn-color variation typical of real dyed fabric

2. Lighting & Reflection (CRITICAL — this is the #1 sign of CGI):
- ZERO specular highlights anywhere on the fabric — not even small bright spots
- The fabric must absorb light, not reflect it
- No shiny patches, no glossy areas, no bright spots on any part of the apron
- Soft diffused lighting only — large light source, very even illumination
- Shadows are soft and gradual, no hard shadow edges
- If there is any bright reflection visible on the fabric in the output, it is wrong

3. Fabric & Texture:
${settings.prompt}

4. Finish:
- Completely matte finish — no shine, no gloss anywhere
- Hardware: brushed/oxidized look, not mirror-like CGI

OUTPUT: Single photorealistic product photograph only. No text, no watermarks.`;
  };

  const genPromises = Array(settings.numberOfImages).fill(null).map((_, i) =>
    generateSingle(apiKey, model, imageBase64, mimeType, buildPrompt(i), settings.resolution)
      .then(result => {
        generated++;
        onProgress?.(`이미지 생성 중... (${generated} / ${settings.numberOfImages})`);
        return { status: 'fulfilled' as const, value: result };
      })
      .catch(err => {
        console.error(`Request ${i + 1} failed:`, err);
        return { status: 'rejected' as const, reason: err };
      })
  );

  const genResults = await Promise.all(genPromises);
  const generatedResults: GenerationResult[] = [];
  let firstError: any = null;

  for (const r of genResults) {
    if (r.status === 'fulfilled' && r.value) generatedResults.push(r.value);
    else if (r.status === 'rejected' && !firstError) firstError = r.reason;
  }

  if (generatedResults.length > 0) return generatedResults;

  if (firstError) {
    if (firstError.message === 'PERMISSION_DENIED') throw new Error('PERMISSION_DENIED');
    throw firstError;
  }

  return [];
};
