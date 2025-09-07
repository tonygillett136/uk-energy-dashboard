import React from 'react';
import type { DemandData } from '../types/energy';
import { formatMegawatts } from '../utils/energyUtils';

interface DemandChartProps {
  data: DemandData[];
  timeRange?: string;
}

export const DemandChart: React.FC<DemandChartProps> = ({ data, timeRange }) => {
  const [hoveredPoint, setHoveredPoint] = React.useState<{index: number; x: number; y: number} | null>(null);
  const getTimeLabel = (timestamp: string, dataLength: number, index: number) => {
    const date = new Date(timestamp);
    
    // Single data point
    if (dataLength === 1) return 'Now';
    
    // Weekly data (7 days) - properly distribute across the week
    if (dataLength === 7) {
      const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      return weekdays[index] || date.toLocaleDateString('en-GB', { weekday: 'short' });
    }
    
    // Yearly data (variable months based on current date) - properly distribute across completed months
    if (timeRange === 'year') {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return months[index] || date.toLocaleDateString('en-GB', { month: 'short' });
    }
    
    // Daily/Hourly data (24 hours) - show time
    if (dataLength === 24) return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    
    // Monthly data (28-31 days) - show date
    if (dataLength >= 28 && dataLength <= 31) return date.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' });
    
    // Fallback - if hourly-ish data, show time, otherwise show date
    return dataLength <= 24 ? date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : 
           date.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' });
  };

  const getTooltipInfo = (dataPoint: any) => {
    const date = new Date(dataPoint.timestamp);
    const demand = dataPoint.demand;
    
    switch (timeRange) {
      case 'now':
      case 'day':
        return {
          title: `${date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`,
          details: [
            `Demand: ${formatMegawatts(demand)}`,
            `${date.toLocaleDateString('en-GB', { weekday: 'long', month: 'short', day: 'numeric' })}`,
            demand > 35000 ? '⚡ Peak period' : demand < 28000 ? '🌙 Low demand' : '📊 Normal demand'
          ]
        };
      
      case 'week':
        return {
          title: `${date.toLocaleDateString('en-GB', { weekday: 'long' })}`,
          details: [
            `Demand: ${formatMegawatts(demand)}`,
            `${date.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })}`,
            [0, 6].includes(date.getDay()) ? '📅 Weekend' : '💼 Weekday'
          ]
        };
      
      case 'month':
        return {
          title: `${date.toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: 'numeric' })}`,
          details: [
            `Demand: ${formatMegawatts(demand)}`,
            `Week ${Math.ceil(date.getDate() / 7)} of month`,
            demand > 40000 ? '🔥 High demand day' : demand < 30000 ? '📉 Low demand day' : '📊 Average demand'
          ]
        };
      
      case 'year':
        return {
          title: `${date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}`,
          details: [
            `Demand: ${formatMegawatts(demand)}`,
            `Q${Math.ceil((date.getMonth() + 1) / 3)} ${date.getFullYear()}`,
            [11, 0, 1, 2].includes(date.getMonth()) ? '❄️ Winter period' : 
            [5, 6, 7, 8].includes(date.getMonth()) ? '☀️ Summer period' : '🌸🍂 Transition period'
          ]
        };
      
      default:
        return {
          title: `${date.toLocaleString('en-GB')}`,
          details: [`Demand: ${formatMegawatts(demand)}`]
        };
    }
  };

  const chartData = data.map((d, index) => ({
    ...d,
    time: getTimeLabel(d.timestamp, data.length, index),
  }));

  const maxDemand = Math.max(...chartData.map(d => d.demand));
  const minDemand = Math.min(...chartData.map(d => d.demand));
  const range = maxDemand - minDemand;

  const getChartTitle = () => {
    switch (timeRange) {
      case 'now': return 'Electricity Demand (24h Context)';
      case 'day': return 'Electricity Demand (Today)';
      case 'week': return 'Electricity Demand (This Week)';
      case 'month': return 'Electricity Demand (This Month)';
      case 'year': return 'Electricity Demand (This Year)';
      default: return 'Electricity Demand';
    }
  };

  const getXAxisLabel = () => {
    switch (timeRange) {
      case 'now': 
      case 'day': 
        return 'Time (24 hours)';
      case 'week': 
        return 'Day of Week';
      case 'month': 
        return 'Day of Month';
      case 'year': 
        return 'Month of Year';
      default: 
        return 'Time';
    }
  };

  return (
    <div className="card">
      <h3 className="mb-4">{getChartTitle()}</h3>
      <div style={{ height: '250px', position: 'relative', marginBottom: '20px' }}>
        <svg width="100%" height="100%" viewBox="0 0 400 250" style={{ overflow: 'visible' }}>
          <defs>
            <linearGradient id="demandGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 0.3 }} />
              <stop offset="100%" style={{ stopColor: '#3b82f6', stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          
          {/* Y-axis grid lines and labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const y = 200 * ratio;
            const value = maxDemand - (ratio * range);
            return (
              <g key={`y-${i}`}>
                <line
                  x1="0"
                  y1={y}
                  x2="400"
                  y2={y}
                  stroke="#e5e7eb"
                  strokeWidth="1"
                  strokeDasharray="2,2"
                />
                <text
                  x="-5"
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#64748b"
                >
                  {formatMegawatts(value)}
                </text>
              </g>
            );
          })}
          
          {/* X-axis grid lines and time labels */}
          {Array.from({ length: Math.min(5, chartData.length) }, (_, i) => {
            const dataIndex = Math.floor((i / 4) * (chartData.length - 1));
            const x = (i / 4) * 400;
            const timeLabel = chartData[dataIndex]?.time || '';
            
            return (
              <g key={`x-${i}`}>
                <line
                  x1={x}
                  y1="0"
                  x2={x}
                  y2="200"
                  stroke="#e5e7eb"
                  strokeWidth="1"
                  strokeDasharray="2,2"
                />
                <text
                  x={x}
                  y="220"
                  textAnchor="middle"
                  fontSize="10"
                  fill="#64748b"
                >
                  {timeLabel}
                </text>
              </g>
            );
          })}
          
          {/* Demand line */}
          <polyline
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2"
            points={chartData.map((d, i) => {
              const x = (i / (chartData.length - 1)) * 400;
              const y = 200 - ((d.demand - minDemand) / range) * 180 - 10;
              return `${x},${y}`;
            }).join(' ')}
          />
          
          {/* Fill area */}
          <polygon
            fill="url(#demandGradient)"
            points={`0,200 ${chartData.map((d, i) => {
              const x = (i / (chartData.length - 1)) * 400;
              const y = 200 - ((d.demand - minDemand) / range) * 180 - 10;
              return `${x},${y}`;
            }).join(' ')} 400,200`}
          />
          
          {/* Data points */}
          {chartData.map((d, i) => {
            const x = (i / (chartData.length - 1)) * 400;
            const y = 200 - ((d.demand - minDemand) / range) * 180 - 10;
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="4"
                fill="#3b82f6"
                stroke="white"
                strokeWidth="2"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoveredPoint({index: i, x, y})}
                onMouseLeave={() => setHoveredPoint(null)}
              />
            );
          })}
          
          {/* Tooltip */}
          {hoveredPoint && (
            <g>
              {/* Tooltip background */}
              <rect
                x={hoveredPoint.x - 60}
                y={hoveredPoint.y - 80}
                width="120"
                height="70"
                fill="rgba(0, 0, 0, 0.8)"
                rx="4"
                ry="4"
                style={{ pointerEvents: 'none' }}
              />
              {/* Tooltip text */}
              {(() => {
                const tooltipInfo = getTooltipInfo(chartData[hoveredPoint.index]);
                return (
                  <g>
                    <text
                      x={hoveredPoint.x}
                      y={hoveredPoint.y - 60}
                      textAnchor="middle"
                      fill="white"
                      fontSize="12"
                      fontWeight="bold"
                      style={{ pointerEvents: 'none' }}
                    >
                      {tooltipInfo.title}
                    </text>
                    {tooltipInfo.details.map((detail, idx) => (
                      <text
                        key={idx}
                        x={hoveredPoint.x}
                        y={hoveredPoint.y - 45 + (idx * 12)}
                        textAnchor="middle"
                        fill="white"
                        fontSize="10"
                        style={{ pointerEvents: 'none' }}
                      >
                        {detail}
                      </text>
                    ))}
                  </g>
                );
              })()}
            </g>
          )}
          
          {/* Axis labels */}
          <text x="200" y="245" textAnchor="middle" fontSize="12" fill="#374151" fontWeight="500">
            {getXAxisLabel()}
          </text>
          <text x="-15" y="100" textAnchor="middle" fontSize="12" fill="#374151" fontWeight="500" transform="rotate(-90, -15, 100)">
            Demand
          </text>
        </svg>
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b' }}>
        <span>Min: {formatMegawatts(minDemand)}</span>
        <span>Current: {formatMegawatts(chartData[chartData.length - 1]?.demand || 0)}</span>
        <span>Max: {formatMegawatts(maxDemand)}</span>
      </div>
    </div>
  );
};