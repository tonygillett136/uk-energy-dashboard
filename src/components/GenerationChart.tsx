import React from 'react';
import type { GroupedGeneration } from '../types/energy';
import { formatMegawatts } from '../utils/energyUtils';

interface GenerationChartProps {
  data: GroupedGeneration;
  chartType: 'pie' | 'bar';
  onCategoryClick?: (category: string, data: any[], color: string) => void;
}

const COLORS = {
  renewables: '#10b981',
  fossil: '#ef4444',
  nuclear: '#8b5cf6',
  storage: '#06b6d4',
  interconnector: '#f59e0b',
  other: '#6b7280',
};

export const GenerationChart: React.FC<GenerationChartProps> = ({ data, chartType, onCategoryClick }) => {
  const chartData = [
    {
      name: 'Renewables',
      value: data.renewables.reduce((sum, d) => sum + d.generation, 0),
      color: COLORS.renewables,
      data: data.renewables,
    },
    {
      name: 'Fossil Fuels',
      value: data.fossil.reduce((sum, d) => sum + d.generation, 0),
      color: COLORS.fossil,
      data: data.fossil,
    },
    {
      name: 'Other',
      value: data.nuclear.reduce((sum, d) => sum + d.generation, 0),
      color: COLORS.nuclear,
      data: data.nuclear,
    },
    {
      name: 'Storage',
      value: data.storage.reduce((sum, d) => sum + d.generation, 0),
      color: COLORS.storage,
      data: data.storage,
    },
    {
      name: 'Interconnector',
      value: data.interconnector.reduce((sum, d) => sum + d.generation, 0),
      color: COLORS.interconnector,
      data: data.interconnector,
    },
    {
      name: 'Other',
      value: data.other.reduce((sum, d) => sum + d.generation, 0),
      color: COLORS.other,
      data: data.other,
    },
  ].filter(item => item.value > 0);

  const total = chartData.reduce((sum, item) => sum + item.value, 0);
  const maxValue = Math.max(...chartData.map(item => item.value));

  if (chartType === 'pie') {
    return (
      <div className="card">
        <h3 className="mb-4">Generation Mix (Pie Chart)</h3>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
          {/* Simple SVG Pie Chart */}
          <svg width="200" height="200" viewBox="0 0 200 200">
            {chartData.map((item, index) => {
              const percentage = total > 0 ? (item.value / total) * 100 : 0;
              let cumulativePercentage = 0;
              for (let i = 0; i < index; i++) {
                cumulativePercentage += chartData[i].value / total * 100;
              }
              
              const startAngle = (cumulativePercentage / 100) * 2 * Math.PI;
              const endAngle = ((cumulativePercentage + percentage) / 100) * 2 * Math.PI;
              
              const x1 = 100 + 80 * Math.cos(startAngle - Math.PI / 2);
              const y1 = 100 + 80 * Math.sin(startAngle - Math.PI / 2);
              const x2 = 100 + 80 * Math.cos(endAngle - Math.PI / 2);
              const y2 = 100 + 80 * Math.sin(endAngle - Math.PI / 2);
              
              const largeArc = percentage > 50 ? 1 : 0;
              
              const pathData = [
                `M 100 100`,
                `L ${x1} ${y1}`,
                `A 80 80 0 ${largeArc} 1 ${x2} ${y2}`,
                'Z'
              ].join(' ');
              
              return (
                <path
                  key={index}
                  d={pathData}
                  fill={item.color}
                  stroke="white"
                  strokeWidth="2"
                  style={{ 
                    cursor: onCategoryClick ? 'pointer' : 'default',
                    opacity: onCategoryClick ? 0.8 : 1,
                  }}
                  onClick={() => onCategoryClick?.(item.name, item.data, item.color)}
                  onMouseOver={(e) => {
                    if (onCategoryClick) {
                      e.currentTarget.style.opacity = '1';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (onCategoryClick) {
                      e.currentTarget.style.opacity = '0.8';
                    }
                  }}
                />
              );
            })}
          </svg>
          
          {/* Legend */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
            {chartData.map((item, index) => {
              const percentage = total > 0 ? (item.value / total) * 100 : 0;
              return (
                <div 
                  key={index} 
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px',
                    cursor: onCategoryClick ? 'pointer' : 'default',
                    padding: '4px',
                    borderRadius: '4px'
                  }}
                  onClick={() => onCategoryClick?.(item.name, item.data, item.color)}
                  onMouseOver={(e) => {
                    if (onCategoryClick) {
                      (e.currentTarget as HTMLElement).style.backgroundColor = '#f8fafc';
                    }
                  }}
                  onMouseOut={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                  }}
                >
                  <div style={{ 
                    width: '12px', 
                    height: '12px', 
                    backgroundColor: item.color,
                    borderRadius: '2px'
                  }} />
                  <span style={{ fontSize: '12px', flex: 1 }}>{item.name}</span>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>
                    {formatMegawatts(item.value)} ({percentage.toFixed(1)}%)
                  </span>
                  {onCategoryClick && <span style={{ fontSize: '12px' }}>👆</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="mb-4">Generation Mix (Bar Chart)</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {chartData.map((item, index) => {
          const percentage = total > 0 ? (item.value / total) * 100 : 0;
          const barWidth = (item.value / maxValue) * 100;
          
          return (
            <div 
              key={index} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px',
                cursor: onCategoryClick ? 'pointer' : 'default',
                padding: '4px',
                borderRadius: '4px',
                transition: 'background-color 0.2s'
              }}
              onClick={() => onCategoryClick?.(item.name, item.data, item.color)}
              onMouseOver={(e) => {
                if (onCategoryClick) {
                  (e.currentTarget as HTMLElement).style.backgroundColor = '#f8fafc';
                }
              }}
              onMouseOut={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
              }}
            >
              <div style={{ 
                width: '16px', 
                height: '16px', 
                backgroundColor: item.color,
                borderRadius: '2px',
                flexShrink: 0
              }} />
              <div style={{ minWidth: '120px', fontSize: '14px', fontWeight: '500' }}>
                {item.name} {onCategoryClick && '👆'}
              </div>
              <div style={{ 
                flex: 1, 
                display: 'flex', 
                alignItems: 'center',
                gap: '8px'
              }}>
                <div style={{
                  height: '20px',
                  backgroundColor: '#f1f5f9',
                  borderRadius: '10px',
                  flex: 1,
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%',
                    backgroundColor: item.color,
                    borderRadius: '10px',
                    width: `${barWidth}%`,
                    transition: 'width 0.3s ease'
                  }} />
                </div>
                <div style={{ 
                  minWidth: '80px', 
                  fontSize: '12px', 
                  color: '#64748b',
                  textAlign: 'right'
                }}>
                  {formatMegawatts(item.value)} ({percentage.toFixed(1)}%)
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};