import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";
import { ApronSettings, GenerationResult } from '../types';

// Helper to convert File to Base64
const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const generateApronImages = async (
  targetFile: File,
  settings: ApronSettings
): Promise<GenerationResult[]> => {
  try {
    const apiKey = process.env.API_KEY || localStorage.getItem('gemini_api_key') || '';
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        baseUrl: 'https://api.apiyi.com',
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      },
    });
    
    // Use Pro model for 2K/4K, Flash for 1K (faster)
    const model = (settings.resolution === '2K' || settings.resolution === '4K')
        ? 'gemini-3-pro-image-preview'
        : 'gemini-2.5-flash-image';

    const imageBase64 = await fileToGenerativePart(targetFile);
    const mimeType = targetFile.type || 'image/png';

    const prompt = `You are a professional product photographer. Convert this 3D rendered apron image into a photorealistic product photograph.

CRITICAL: Preserve the exact design — every color, pattern, logo, text, pocket placement, and strap configuration must remain identical to the input image.

Photography requirements:
${settings.prompt}

Output: A single photorealistic product image only. No text overlays, no background objects, no watermarks.`;

    const commonConfig = {
        responseModalities: ['IMAGE'],
        imageConfig: { imageSize: settings.resolution },
        safetySettings: [
            { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
            { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
            { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
            { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
        ],
    };

    // Create an array of promises based on numberOfImages
    const generatePromises = Array(settings.numberOfImages).fill(null).map(async (_, index) => {
        try {
            const requestParams: any = {
              model,
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      inlineData: {
                        mimeType: mimeType,
                        data: imageBase64
                      }
                    },
                    {
                      text: prompt
                    }
                  ]
                }
              ],
              config: commonConfig,
            };

            const response = await ai.models.generateContent(requestParams);
            return { status: 'fulfilled', value: response };
        } catch (err) {
            console.error(`Request ${index + 1} failed:`, err);
            return { status: 'rejected', reason: err };
        }
    });

    const results = await Promise.all(generatePromises);
    const generatedResults: GenerationResult[] = [];
    let firstError: any = null;

    // Parse all responses
    for (const result of results) {
        if (result.status === 'fulfilled') {
            const response = result.value;
            // Check for candidates
            if (response.candidates && response.candidates.length > 0) {
                const candidate = response.candidates[0];
                
                // Check finish reason (e.g. SAFETY)
                if (candidate.finishReason && candidate.finishReason !== 'STOP') {
                    console.warn("Generation stopped due to:", candidate.finishReason);
                    if (!firstError) firstError = new Error(`Image blocked by safety filter (${candidate.finishReason}). Try modifying the prompt.`);
                    continue;
                }

                if (candidate.content && candidate.content.parts) {
                    for (const part of candidate.content.parts) {
                        if (part.inlineData) {
                            const base64EncodeString = part.inlineData.data;
                            const respMimeType = part.inlineData.mimeType || 'image/png';
                            const imageUrl = `data:${respMimeType};base64,${base64EncodeString}`;
                            
                            generatedResults.push({
                                id: crypto.randomUUID(),
                                imageUrl: imageUrl,
                                timestamp: Date.now(),
                                resolution: settings.resolution
                            });
                        }
                    }
                }
            } else {
                 if (!firstError) firstError = new Error("No image generated. Please try again.");
            }
        } else {
            if (!firstError) firstError = result.reason;
        }
    }

    // If we have at least one success, return it.
    if (generatedResults.length > 0) {
        return generatedResults;
    }

    // If all failed, throw the first error we encountered
    if (firstError) {
        // Check specifically for Permission Denied (403)
        const errorMsg = JSON.stringify(firstError);
        if (firstError.status === 403 || firstError.code === 403 || errorMsg.includes("PERMISSION_DENIED")) {
            throw new Error("PERMISSION_DENIED");
        }
        if (firstError.status === 400 || firstError.code === 400 || errorMsg.includes("INVALID_ARGUMENT")) {
             throw new Error("INVALID_ARGUMENT: " + (firstError.message || "Bad Request"));
        }
        throw firstError;
    }

    return [];

  } catch (error: any) {
    console.error("Gemini API Fatal Error:", error);
    // Re-throw known strings or raw error
    throw error;
  }
};