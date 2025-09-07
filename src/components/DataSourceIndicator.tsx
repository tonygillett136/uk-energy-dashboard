import React from 'react';

interface DataSourceIndicatorProps {
  isRealData: boolean;
  source?: string;
}

export const DataSourceIndicator: React.FC<DataSourceIndicatorProps> = ({ 
  isRealData, 
  source 
}) => {
  return (
    <div style={{ 
      position: 'fixed',
      top: '10px',
      right: '10px',
      zIndex: 1000,
      padding: '8px 12px',
      borderRadius: '6px',
      fontSize: '12px',
      fontWeight: '500',
      color: 'white',
      backgroundColor: isRealData ? '#16a34a' : '#f59e0b',
      boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    }}>
      <div style={{
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        backgroundColor: 'white',
        animation: isRealData ? 'none' : 'pulse 2s infinite'
      }} />
      {isRealData ? (
        <span>🔗 Live Data {source && `(${source})`}</span>
      ) : (
        <span>⚠️ Mock Data (APIs blocked)</span>
      )}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `
      }} />
    </div>
  );
};