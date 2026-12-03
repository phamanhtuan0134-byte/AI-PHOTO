export interface ControlOption {
  id: keyof CustomizationState;
  labelKey: string;
  optionKeys: string[];
  type?: 'single' | 'multiple';
}

export interface CustomizationState {
  prompt: string;
  imageType: string;
  pose: string;
  handPose: string;
  handsHoldingObject: string;
  emotion: string;
  makeUpModel: string;
  background: string;
  backgroundImage: string | null;
  weather: string;
  timing: string;
  lighting: string;
  lightingBalance: string;
  neckAccessories: string;
  handAccessories: string;
  footAccessories: string;
  hairAccessories: string[];
  earAccessories: string[];
  sleeveLength: string;
  garmentLength: string;
  decorAccessories: string[];
  hairColor: string;
  hairStyle: string;
  gazeDirection: string;
  cameraAngle: string;
  aspectRatio: string;
  specialEffects: string;
  materialImage: string | null;
  changeColor: string | null;
  imageQuality: string[];
}

export interface TransformedControlOption extends Omit<ControlOption, 'labelKey' | 'optionKeys'> {
    label: string;
    options: { key: string; label: string }[];
}

export interface GenerateImageParams {
    originalModelImage: string | null;
    separatedOutfitImage: string | null;
    newModelImage: string | null;
    customizations: CustomizationState;
}

export type GarmentSize = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface GeneratedPatterns {
  patternDraft: string | null;
  paperPattern: string | null;
  basicBlock: string | null;
  patternPieces: string | null;
  gradingPatterns: Record<GarmentSize, string | null>;
}

export interface PatternInputs {
  height: string;
  weight: string;
  bust: string;
  waist: string;
  hips: string;
  sleeveLength: string;
  garmentLength: string;
  additionalInfo: string;
  garmentType: string[];
}

export type FabricEstimates = Record<GarmentSize, string | null>;

// For Section 6.2
export interface MarkerLayoutInputs {
    fabricWidth: string;
    fabricLength: string;
}

export interface MarkerLayoutResult {
    layoutImage: string;
}

// For Section 6.3 (Previously MarkerMaking)
export interface ConsumptionInputs {
  fabricWidth: string;
  fabricLength: string;
  estFabricS: string;
  modelHeight: string;
  modelWeight: string;
  modelBust: string;
  modelWaist: string;
  modelHips: string;
  sleeveLength: string;
  garmentLength: string;
  qtyS: string;
  qtyM: string;
  qtyL: string;
  qtyXL: string;
  qtyXXL: string;
  lossShrinkage: string;
  lossDefects: string;
  lossSpreading: string;
}

export interface AchievedProduction {
  byGarment: Record<string, number>;
  bySize: Record<GarmentSize, number>;
}

export interface ConsumptionResult {
  achievedProduction: AchievedProduction;
  fabricSummary: string;
  surplusProductionEstimate: Partial<Record<GarmentSize, number>>;
}