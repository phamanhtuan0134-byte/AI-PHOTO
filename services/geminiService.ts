import type {
  GenerateImageParams,
  ConsumptionInputs,
  ConsumptionResult,
  GeneratedPatterns,
  FabricEstimates,
  MarkerLayoutInputs,
  MarkerLayoutResult,
  PatternInputs,
} from '../types';

async function postJson<TResponse>(endpoint: string, payload: unknown): Promise<TResponse> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      if (!response.ok) {
        throw new Error(`Request failed (${response.status}): ${text.slice(0, 200)}`);
      }
      throw new Error('Server returned an unexpected non-JSON response.');
    }
  }

  if (!response.ok) {
    const errorMessage =
      typeof data === 'object' && data !== null && 'error' in data && typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed with status ${response.status}`;
    throw new Error(errorMessage);
  }

  return data as TResponse;
}

export const separateOutfitFromImage = async (base64Image: string): Promise<string> => {
  const data = await postJson<{ outfitImage: string }>('/api/gemini/separate-outfit', {
    base64Image,
  });
  return data.outfitImage;
};

export const generateFashionImage = async (params: GenerateImageParams): Promise<string[]> => {
  const data = await postJson<{ images: string[] }>('/api/gemini/generate-fashion-image', params);
  return data.images;
};

export const generateSketchesFromModel = async (
  base64ModelImage: string
): Promise<{ technicalDrawing: string; fashionIllustration: string }> => {
  return postJson<{ technicalDrawing: string; fashionIllustration: string }>('/api/gemini/generate-sketches', {
    base64ModelImage,
  });
};

export const generatePatternModels = async (
  base64ModelImage: string,
  patternInputs: PatternInputs
): Promise<{
  patterns: GeneratedPatterns;
  fabricEstimates: FabricEstimates;
}> => {
  return postJson<{
    patterns: GeneratedPatterns;
    fabricEstimates: FabricEstimates;
  }>('/api/gemini/generate-patterns', {
    base64ModelImage,
    patternInputs,
  });
};

export const generateMarkerLayout = async (params: {
  base64ModelImage: string;
  patterns: GeneratedPatterns;
  inputs: MarkerLayoutInputs;
}): Promise<MarkerLayoutResult> => {
  return postJson<MarkerLayoutResult>('/api/gemini/generate-marker-layout', params);
};

export const calculateConsumption = async (params: {
  base64ModelImage: string;
  patterns: GeneratedPatterns;
  inputs: ConsumptionInputs;
  garmentType: string[];
}): Promise<ConsumptionResult> => {
  return postJson<ConsumptionResult>('/api/gemini/calculate-consumption', params);
};