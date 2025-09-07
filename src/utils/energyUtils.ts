import type { GenerationData, GroupedGeneration, EnergyStats } from '../types/energy';

export const groupGenerationByType = (data: GenerationData[]): GroupedGeneration => {
  const renewableTypes = ['wind', 'solar', 'hydro', 'tidal', 'wave'];
  const fossilTypes = ['gas', 'coal', 'oil'];
  const otherTypes = ['nuclear', 'biomass']; // Nuclear and biomass grouped as 'Other'
  const storageTypes = ['pumped storage', 'battery'];
  const interconnectorTypes = ['interconnector', 'import', 'export', 'imports'];

  return {
    renewables: data.filter(d => 
      renewableTypes.some(type => d.fuelType.toLowerCase().includes(type))
    ),
    fossil: data.filter(d => 
      fossilTypes.some(type => d.fuelType.toLowerCase().includes(type))
    ),
    nuclear: data.filter(d => 
      otherTypes.some(type => d.fuelType.toLowerCase().includes(type))
    ),
    storage: data.filter(d => 
      storageTypes.some(type => d.fuelType.toLowerCase().includes(type))
    ),
    interconnector: data.filter(d => 
      interconnectorTypes.some(type => d.fuelType.toLowerCase().includes(type))
    ),
    other: data.filter(d => {
      const type = d.fuelType.toLowerCase();
      return ![...renewableTypes, ...fossilTypes, ...otherTypes, ...storageTypes, ...interconnectorTypes]
        .some(t => type.includes(t));
    }),
  };
};

export const calculateEnergyStats = (
  generationData: GenerationData[],
  demandData: number | any[],
  carbonIntensity: number,
  timeRange?: string,
  priceData?: any[]
): EnergyStats => {
  const grouped = groupGenerationByType(generationData);
  
  const totalGeneration = generationData.reduce((sum, d) => sum + d.generation, 0);
  const renewableGeneration = grouped.renewables.reduce((sum, d) => sum + d.generation, 0);
  const fossilGeneration = grouped.fossil.reduce((sum, d) => sum + d.generation, 0);
  const nuclearGeneration = grouped.nuclear.reduce((sum, d) => sum + d.generation, 0);
  
  // Calculate appropriate demand value based on time range
  let totalDemand: number;
  if (Array.isArray(demandData)) {
    switch (timeRange) {
      case 'now':
        // For 'now', use latest value
        totalDemand = demandData[demandData.length - 1]?.demand || demandData[demandData.length - 1] || 0;
        break;
      case 'day':
        // For daily, use average demand
        totalDemand = demandData.reduce((sum: number, d: any) => sum + (d.demand || d), 0) / demandData.length;
        break;
      case 'week':
      case 'month':
        // For weekly/monthly, use average demand (more meaningful than peak)
        totalDemand = demandData.reduce((sum: number, d: any) => sum + (d.demand || d), 0) / demandData.length;
        break;
      case 'year':
        // For yearly, use average demand
        totalDemand = demandData.reduce((sum: number, d: any) => sum + (d.demand || d), 0) / demandData.length;
        break;
      default:
        totalDemand = demandData[demandData.length - 1]?.demand || demandData[demandData.length - 1] || 0;
    }
  } else {
    totalDemand = demandData;
  }
  
  // Calculate price-related metrics
  const currentPrice = priceData && priceData.length > 0 ? priceData[priceData.length - 1].price : undefined;
  
  // Calculate price change (if we have historical data)
  let priceChange;
  if (priceData && priceData.length > 1) {
    const previousPrice = priceData[priceData.length - 2].price;
    priceChange = ((currentPrice! - previousPrice) / previousPrice) * 100;
  }
  
  // Generate price correlation insight
  let priceCorrelation;
  if (currentPrice) {
    const renewablePercentage = totalGeneration > 0 ? (renewableGeneration / totalGeneration) * 100 : 0;
    
    if (renewablePercentage > 60) {
      priceCorrelation = `High renewables (${renewablePercentage.toFixed(0)}%) → Lower prices`;
    } else if (renewablePercentage > 40) {
      priceCorrelation = `Moderate renewables (${renewablePercentage.toFixed(0)}%) → Stable prices`;
    } else {
      priceCorrelation = `Low renewables (${renewablePercentage.toFixed(0)}%) → Higher prices`;
    }
    
    // Add price trend context
    if (priceChange !== undefined) {
      const trend = priceChange > 0 ? 'rising' : 'falling';
      const changeText = Math.abs(priceChange).toFixed(1);
      priceCorrelation += ` (${trend} ${changeText}%)`;
    }
  }

  return {
    totalGeneration,
    totalDemand,
    renewablePercentage: totalGeneration > 0 ? (renewableGeneration / totalGeneration) * 100 : 0,
    fossilPercentage: totalGeneration > 0 ? (fossilGeneration / totalGeneration) * 100 : 0,
    nuclearPercentage: totalGeneration > 0 ? (nuclearGeneration / totalGeneration) * 100 : 0,
    carbonIntensity,
    currentPrice,
    priceChange,
    priceCorrelation,
  };
};

export const formatMegawatts = (mw: number): string => {
  if (mw >= 1000) {
    return `${(mw / 1000).toFixed(1)} GW`;
  }
  return `${mw.toFixed(0)} MW`;
};

export const formatPercentage = (percentage: number): string => {
  return `${percentage.toFixed(1)}%`;
};

export const formatPrice = (price: number, currency: string = 'GBP'): string => {
  const symbol = currency === 'GBP' ? '£' : '$';
  if (price >= 1000) {
    return `${symbol}${(price / 1000).toFixed(1)}k/MWh`;
  }
  return `${symbol}${price.toFixed(1)}/MWh`;
};

export const getCarbonIntensityColor = (intensity: number): string => {
  if (intensity < 100) return 'text-green-600';
  if (intensity < 200) return 'text-yellow-600';
  if (intensity < 300) return 'text-orange-600';
  return 'text-red-600';
};

export const getCarbonIntensityLabel = (intensity: number): string => {
  if (intensity < 100) return 'Very Low';
  if (intensity < 200) return 'Low';
  if (intensity < 250) return 'Moderate';
  if (intensity < 300) return 'High';
  return 'Very High';
};