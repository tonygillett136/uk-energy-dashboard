export interface GenerationData {
  fuelType: string;
  generation: number;
  timestamp: string;
}

export interface DemandData {
  demand: number;
  timestamp: string;
}

export interface CarbonIntensityData {
  intensity: number;
  forecast: number;
  index: string;
  timestamp: string;
}

export interface PriceData {
  price: number; // £/MWh
  currency: string;
  timestamp: string;
  priceType: 'wholesale' | 'spot' | 'day-ahead' | 'consumer';
}

export interface EnergyStats {
  totalGeneration: number;
  totalDemand: number;
  renewablePercentage: number;
  fossilPercentage: number;
  nuclearPercentage: number;
  carbonIntensity: number;
  currentPrice?: number;
  priceChange?: number; // Percentage change
  priceCorrelation?: string; // Insight about price vs renewables
}

export interface GroupedGeneration {
  renewables: GenerationData[];
  fossil: GenerationData[];
  nuclear: GenerationData[];
  storage: GenerationData[];
  interconnector: GenerationData[];
  other: GenerationData[];
}

export type TimeRange = 'now' | 'day' | 'week' | 'month' | 'year';