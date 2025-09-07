import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  subtext?: string;
  icon: LucideIcon;
  color?: 'green' | 'blue' | 'red' | 'yellow' | 'purple' | 'gray';
  trend?: number;
}

const colorClasses = {
  green: 'text-green-600 bg-green-50',
  blue: 'text-blue-600 bg-blue-50',
  red: 'text-red-600 bg-red-50',
  yellow: 'text-yellow-600 bg-yellow-50',
  purple: 'text-purple-600 bg-purple-50',
  gray: 'text-gray-600 bg-gray-50',
};

export const StatsCard: React.FC<StatsCardProps> = ({ 
  title, 
  value, 
  subtext, 
  icon: Icon, 
  color = 'blue',
  trend 
}) => {
  const colorClass = colorClasses[color];

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
          {subtext && (
            <p className="text-sm text-gray-500">{subtext}</p>
          )}
          {trend !== undefined && (
            <div className={`inline-flex items-center mt-2 text-xs font-medium ${
              trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-gray-600'
            }`}>
              {trend > 0 ? '↑' : trend < 0 ? '↓' : '→'} {Math.abs(trend)}%
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full ${colorClass}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
};