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
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Select model based on resolution requirements
    let model = 'gemini-2.5-flash-image';
    let imageConfig: any = undefined;

    if (settings.resolution === '2K' || settings.resolution === '4K') {
        model = 'gemini-3-pro-image-preview';
        imageConfig = {
            imageSize: settings.resolution
        };
    } else {
        // For 1K we use flash-image
        model = 'gemini-2.5-flash-image';
    }

    const imageBase64 = await fileToGenerativePart(targetFile);
    // Ensure mimeType is valid. If file.type is empty, default to png
    const mimeType = targetFile.type || 'image/png';
    
    // Use the user-defined prompt directly, wrapping it with context if needed
    const prompt = `
      Product Photography Task: Convert this 3D render into a photorealistic product image.
      
      Instructions:
      ${settings.prompt}
    `;

    // Common config with safety settings to prevent false positives
    const commonConfig = {
        safetySettings: [
            { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
            { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
            { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
            { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
        ],
        ...(imageConfig ? { imageConfig } : {})
    };

    // Create an array of promises based on numberOfImages
    const generatePromises = Array(settings.numberOfImages).fill(null).map(async (_, index) => {
        try {
            const requestParams: any = {
              model: model,
              contents: {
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
              },
              config: commonConfig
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