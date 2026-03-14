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
  settings: ApronSettings
): Promise<GenerationResult[]> => {
  const apiKey = process.env.API_KEY || localStorage.getItem('gemini_api_key') || '';

  // Pro for 2K/4K, Flash for 1K
  const model = (settings.resolution === '2K' || settings.resolution === '4K')
    ? 'gemini-3-pro-image-preview'
    : 'gemini-3.1-flash-image-preview';

  const imageBase64 = await fileToBase64(targetFile);
  const mimeType = targetFile.type || 'image/png';

  const prompt = `You are a professional product photographer. Convert this 3D rendered apron image into a photorealistic product photograph.

CRITICAL: Preserve the exact design — every color, pattern, logo, text, pocket placement, and strap configuration must remain identical to the input image.

Photography requirements:
${settings.prompt}

Output: A single photorealistic product image only. No text overlays, no background objects, no watermarks.`;

  const promises = Array(settings.numberOfImages).fill(null).map((_, i) =>
    generateSingle(apiKey, model, imageBase64, mimeType, prompt, settings.resolution)
      .then(result => ({ status: 'fulfilled' as const, value: result }))
      .catch(err => { console.error(`Request ${i + 1} failed:`, err); return { status: 'rejected' as const, reason: err }; })
  );

  const results = await Promise.all(promises);
  const generatedResults: GenerationResult[] = [];
  let firstError: any = null;

  for (const result of results) {
    if (result.status === 'fulfilled') {
      if (result.value) generatedResults.push(result.value);
    } else {
      if (!firstError) firstError = result.reason;
    }
  }

  if (generatedResults.length > 0) return generatedResults;

  if (firstError) {
    if (firstError.message === 'PERMISSION_DENIED') throw new Error('PERMISSION_DENIED');
    throw firstError;
  }

  return [];
};