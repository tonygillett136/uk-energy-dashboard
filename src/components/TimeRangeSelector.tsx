import React from 'react';
import type { TimeRange } from '../types/energy';

interface TimeRangeSelectorProps {
  selected: TimeRange;
  onChange: (timeRange: TimeRange) => void;
}

const timeRanges: { value: TimeRange; label: string }[] = [
  { value: 'now', label: 'Right Now' },
  { value: 'day', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'year', label: 'This Year' },
];

export const TimeRangeSelector: React.FC<TimeRangeSelectorProps> = ({ selected, onChange }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
      <h3 className="text-sm font-medium text-gray-700 mb-3">Time Period</h3>
      <div className="flex flex-wrap gap-2">
        {timeRanges.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => onChange(value)}
            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              selected === value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};