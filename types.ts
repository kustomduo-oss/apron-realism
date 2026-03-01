export interface ApronSettings {
  prompt: string; // Unified prompt field
  resolution: '1K' | '2K' | '4K';
  numberOfImages: number;
}

export interface GenerationResult {
  id: string;
  imageUrl: string;
  timestamp: number;
  resolution: string;
}