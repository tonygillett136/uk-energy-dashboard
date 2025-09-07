import React from 'react';
import type { GenerationData } from '../types/energy';
import { formatMegawatts } from '../utils/energyUtils';

interface CategoryBreakdownProps {
  category: string;
  data: GenerationData[];
  onClose: () => void;
  color: string;
}

const getCategoryDescription = (category: string): string => {
  switch (category) {
    case 'Renewables':
      return 'Clean energy sources that naturally replenish, including wind, solar, hydro, tidal, and wave power.';
    case 'Fossil Fuels':
      return 'Traditional energy sources including natural gas, coal, and oil-fired power stations.';
    case 'Nuclear':
    case 'Other':
      return 'Non-renewable low-carbon sources: nuclear fission reactors and biomass power stations.';
    default:
      return 'Detailed breakdown of energy generation sources.';
  }
};

const getCategoryIcon = (category: string): string => {
  switch (category) {
    case 'Renewables': return '🌿';
    case 'Fossil Fuels': return '🔥';
    case 'Nuclear': return '⚛️';
    case 'Storage': return '🔋';
    case 'Interconnector': return '🔌';
    case 'Other': return '⚛️';
    default: return '📊';
  }
};

export const CategoryBreakdown: React.FC<CategoryBreakdownProps> = ({ 
  category, 
  data, 
  onClose, 
  color 
}) => {
  const totalCategoryGeneration = data.reduce((sum, d) => sum + d.generation, 0);
  const sortedData = [...data].sort((a, b) => b.generation - a.generation);

  return (
    <div className="card" style={{ position: 'relative' }}>
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginBottom: '16px' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '24px' }}>{getCategoryIcon(category)}</span>
          <div>
            <h3 style={{ margin: 0, color: '#1e293b' }}>{category} Breakdown</h3>
            <p style={{ 
              margin: '4px 0 0 0', 
              fontSize: '14px', 
              color: '#64748b',
              fontWeight: 'bold'
            }}>
              Total: {formatMegawatts(totalCategoryGeneration)}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '24px',
            cursor: 'pointer',
            color: '#64748b',
            padding: '4px',
            borderRadius: '4px',
          }}
          onMouseOver={(e) => (e.target as HTMLElement).style.backgroundColor = '#f1f5f9'}
          onMouseOut={(e) => (e.target as HTMLElement).style.backgroundColor = 'transparent'}
        >
          ×
        </button>
      </div>
      
      <p style={{ 
        fontSize: '14px', 
        color: '#64748b', 
        marginBottom: '20px',
        lineHeight: '1.5'
      }}>
        {getCategoryDescription(category)}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {sortedData.map((item, index) => {
          const percentage = totalCategoryGeneration > 0 ? (item.generation / totalCategoryGeneration) * 100 : 0;
          const barWidth = percentage;
          
          return (
            <div key={index} style={{ 
              padding: '12px',
              backgroundColor: '#f8fafc',
              borderRadius: '8px',
              border: '1px solid #e2e8f0'
            }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px'
              }}>
                <div style={{ fontWeight: '500', color: '#1e293b' }}>
                  {item.fuelType}
                </div>
                <div style={{ fontSize: '14px', color: '#64748b' }}>
                  {formatMegawatts(item.generation)} ({percentage.toFixed(1)}%)
                </div>
              </div>
              
              <div style={{
                height: '8px',
                backgroundColor: '#e2e8f0',
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <div style={{
                  height: '100%',
                  backgroundColor: color,
                  borderRadius: '4px',
                  width: `${barWidth}%`,
                  transition: 'width 0.3s ease'
                }} />
              </div>
              
              <div style={{ 
                fontSize: '12px', 
                color: '#64748b',
                marginTop: '4px'
              }}>
                Last updated: {new Date(item.timestamp).toLocaleTimeString('en-GB')}
              </div>
            </div>
          );
        })}
      </div>

      {data.length === 0 && (
        <div style={{ 
          textAlign: 'center', 
          padding: '40px 20px',
          color: '#64748b'
        }}>
          <p>No data available for this category</p>
        </div>
      )}
    </div>
  );
};