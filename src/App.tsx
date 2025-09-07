import React, { useState } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { fetchGenerationData, fetchDemandData, fetchCarbonIntensity, fetchElectricityPrice } from './services/api';
import { groupGenerationByType, calculateEnergyStats, formatMegawatts, formatPercentage, formatPrice } from './utils/energyUtils';
import { GenerationChart } from './components/GenerationChart';
import { DemandChart } from './components/DemandChart';
import { CategoryBreakdown } from './components/CategoryBreakdown';
import { DataSourceIndicator } from './components/DataSourceIndicator';
import type { TimeRange, GenerationData } from './types/energy';

const queryClient = new QueryClient();

const Dashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>('now');
  const [chartType, setChartType] = useState<'pie' | 'bar'>('pie');
  const [selectedCategory, setSelectedCategory] = useState<{
    name: string;
    data: GenerationData[];
    color: string;
  } | null>(null);

  const { data: generationData, isLoading: generationLoading, refetch: refetchGeneration } = useQuery({
    queryKey: ['generation', timeRange],
    queryFn: () => fetchGenerationData(timeRange),
    refetchInterval: 5 * 60 * 1000,
  });

  const { data: demandData, isLoading: demandLoading, refetch: refetchDemand } = useQuery({
    queryKey: ['demand', timeRange],
    queryFn: () => fetchDemandData(timeRange),
    refetchInterval: 5 * 60 * 1000,
  });

  const { data: carbonData, isLoading: carbonLoading, refetch: refetchCarbon } = useQuery({
    queryKey: ['carbon', timeRange],
    queryFn: () => fetchCarbonIntensity(timeRange),
    refetchInterval: 5 * 60 * 1000,
  });

  const { data: priceData, isLoading: priceLoading, refetch: refetchPrice } = useQuery({
    queryKey: ['price', timeRange],
    queryFn: () => fetchElectricityPrice(timeRange),
    refetchInterval: 5 * 60 * 1000,
    staleTime: 0, // Force fresh data for different time ranges
  });

  const handleRefresh = () => {
    refetchGeneration();
    refetchDemand();
    refetchCarbon();
    refetchPrice();
  };

  if (generationLoading || demandLoading || carbonLoading || priceLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p className="loading-text">Loading UK electricity data...</p>
      </div>
    );
  }

  if (!generationData || !demandData || !carbonData || !priceData) {
    return (
      <div className="error">
        <p className="error-text">Error loading data</p>
        <button onClick={handleRefresh} className="btn btn-primary">
          Retry
        </button>
      </div>
    );
  }

  const groupedGeneration = groupGenerationByType(generationData);
  const stats = calculateEnergyStats(generationData, demandData, carbonData.intensity, timeRange, priceData);
  
  // Get time-range appropriate labels
  const getStatsLabels = () => {
    switch (timeRange) {
      case 'now':
        return {
          generation: 'Live Generation',
          demand: 'Live Demand',
          renewable: 'Renewables Now',
          carbon: 'Carbon Now',
          price: 'Live Price'
        };
      case 'day':
        return {
          generation: "Today's Avg Generation",
          demand: "Today's Avg Demand",
          renewable: "Today's Renewable %",
          carbon: "Today's Carbon Avg",
          price: "Today's Price Avg"
        };
      case 'week':
        return {
          generation: 'Weekly Generation',
          demand: 'Weekly Avg Demand',
          renewable: 'Weekly Renewable %',
          carbon: 'Weekly Carbon Avg',
          price: 'Weekly Price Avg'
        };
      case 'month':
        return {
          generation: 'Monthly Generation',
          demand: 'Monthly Avg Demand',
          renewable: 'Monthly Renewable %',
          carbon: 'Monthly Carbon Avg',
          price: 'Monthly Price Avg'
        };
      case 'year':
        return {
          generation: 'Annual Generation',
          demand: 'Annual Avg Demand',
          renewable: 'Annual Renewable %',
          carbon: 'Annual Carbon Avg',
          price: 'Annual Price Avg'
        };
      default:
        return {
          generation: 'Total Generation',
          demand: 'Current Demand',
          renewable: 'Renewable Energy',
          carbon: 'Carbon Intensity',
          price: 'Wholesale Price'
        };
    }
  };
  
  const statsLabels = getStatsLabels();
  
  const handleCategoryClick = (name: string, data: GenerationData[], color: string) => {
    setSelectedCategory({ name, data, color });
  };

  const timeRanges = [
    { value: 'now' as const, label: 'Right Now' },
    { value: 'day' as const, label: 'Today' },
    { value: 'week' as const, label: 'This Week' },
    { value: 'month' as const, label: 'This Month' },
    { value: 'year' as const, label: 'This Year' },
  ];

  // Check if we're using real data (no mock data fallback exists now)
  const isUsingRealData = true;
  
  return (
    <div style={{ minHeight: '100vh' }}>
      <DataSourceIndicator 
        isRealData={isUsingRealData} 
        source={isUsingRealData ? 'GridWatch/NESO' : undefined}
      />
      
      <header className="header">
        <div className="container">
          <div className="header-content">
            <div className="header-title">
              <div className="stat-icon icon-blue">⚡</div>
              <h1>UK Energy Dashboard</h1>
            </div>
            <div className="header-controls">
              <button
                onClick={() => setChartType(chartType === 'pie' ? 'bar' : 'pie')}
                className="btn btn-secondary"
              >
                Switch to {chartType === 'pie' ? 'Bar' : 'Pie'} Chart
              </button>
              <button onClick={handleRefresh} className="btn btn-primary">
                🔄 Refresh
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="container">
          <div className="card mb-8">
            <h3>Time Period</h3>
            <div className="time-selector">
              {timeRanges.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setTimeRange(value)}
                  className={`time-btn ${timeRange === value ? 'active' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Metrics - 2x2 Grid with Price prominently featured */}
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="grid grid-cols-2 gap-4">
              <div className="card">
                <div className="stat-card">
                  <div className="stat-content">
                    <h3>{statsLabels.generation}</h3>
                    <div className="value">{formatMegawatts(stats.totalGeneration)}</div>
                  </div>
                  <div className="stat-icon icon-blue">⚡</div>
                </div>
              </div>
              
              <div className="card">
                <div className="stat-card">
                  <div className="stat-content">
                    <h3>{statsLabels.demand}</h3>
                    <div className="value">{formatMegawatts(stats.totalDemand)}</div>
                  </div>
                  <div className="stat-icon icon-purple">📊</div>
                </div>
              </div>
              
              <div className="card">
                <div className="stat-card">
                  <div className="stat-content">
                    <h3>{statsLabels.renewable}</h3>
                    <div className="value">{formatPercentage(stats.renewablePercentage)}</div>
                    <div className="subtext">of total generation</div>
                  </div>
                  <div className="stat-icon icon-green">🌿</div>
                </div>
              </div>
              
              <div className="card">
                <div className="stat-card">
                  <div className="stat-content">
                    <h3>{statsLabels.carbon}</h3>
                    <div className="value">{carbonData.intensity} g/kWh</div>
                    <div className="subtext">
                      {carbonData.intensity < 200 ? 'Low' : carbonData.intensity < 300 ? 'Moderate' : 'High'}
                    </div>
                  </div>
                  <div className={`stat-icon ${carbonData.intensity < 200 ? 'icon-green' : carbonData.intensity < 300 ? 'icon-yellow' : 'icon-red'}`}>
                    ⚛️
                  </div>
                </div>
              </div>
            </div>
            
            {/* Featured Price Card - Larger */}
            <div className="card" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', border: '2px solid #cbd5e1' }}>
              <div className="stat-card">
                <div className="stat-content">
                  <h3 style={{ color: '#1e293b', fontSize: '18px', fontWeight: '600' }}>{statsLabels.price}</h3>
                  <div className="value" style={{ fontSize: '28px', color: '#0f172a' }}>
                    {stats.currentPrice ? formatPrice(stats.currentPrice) : 'Loading...'}
                  </div>
                  <div className="subtext" style={{ fontSize: '14px', marginTop: '8px' }}>
                    {stats.priceChange !== undefined ? (
                      <span style={{ 
                        color: stats.priceChange > 0 ? '#ef4444' : '#10b981',
                        fontWeight: '500',
                        fontSize: '16px'
                      }}>
                        {stats.priceChange > 0 ? '📈' : '📉'} {Math.abs(stats.priceChange).toFixed(1)}% vs previous
                      </span>
                    ) : (
                      'UK wholesale electricity market'
                    )}
                  </div>
                  {stats.priceCorrelation && (
                    <div style={{ 
                      marginTop: '12px', 
                      padding: '8px', 
                      backgroundColor: 'rgba(59, 130, 246, 0.1)', 
                      borderRadius: '6px',
                      fontSize: '13px',
                      color: '#1e40af',
                      fontWeight: '500'
                    }}>
                      💡 {stats.priceCorrelation}
                    </div>
                  )}
                </div>
                <div className={`stat-icon ${stats.currentPrice && stats.currentPrice < 50 ? 'icon-green' : stats.currentPrice && stats.currentPrice < 80 ? 'icon-yellow' : 'icon-red'}`} style={{ fontSize: '32px' }}>
                  💰
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 mb-8">
            <GenerationChart 
              data={groupedGeneration} 
              chartType={chartType}
              onCategoryClick={handleCategoryClick}
            />
            {selectedCategory ? (
              <CategoryBreakdown
                category={selectedCategory.name}
                data={selectedCategory.data}
                color={selectedCategory.color}
                onClose={() => setSelectedCategory(null)}
              />
            ) : (
              <DemandChart data={demandData} timeRange={timeRange} />
            )}
          </div>

          <div className="grid grid-cols-2">
            <div className="card">
              <div className="stat-card">
                <div className="stat-content">
                  <h3>Fossil Fuels</h3>
                  <div className="value">{formatPercentage(stats.fossilPercentage)}</div>
                  <div className="subtext">of total generation</div>
                </div>
                <div className="stat-icon icon-red">🔥</div>
              </div>
            </div>
            
            <div className="card">
              <div className="update-info">
                <h4>Last Updated</h4>
                <div className="time">{new Date().toLocaleTimeString('en-GB')}</div>
                <div className="note">Data refreshes every 5 minutes</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <Dashboard />
    </QueryClientProvider>
  );
};

export default App;