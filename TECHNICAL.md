# Technical Documentation

## Architecture Overview

The UK Energy Dashboard is built as a single-page application (SPA) using React 18 with TypeScript, designed for optimal performance, maintainability, and user experience.

## Core Architecture Principles

### 1. Component-Based Architecture
```
App.tsx (Root)
├── Header (Navigation & Controls)
├── Metrics Grid (Key Statistics)  
├── Charts Container
│   ├── GenerationChart (Pie/Bar Toggle)
│   └── DemandChart (Time Series)
└── Category Breakdown (Modal View)
```

### 2. Data Flow Pattern
```
API Sources → Services Layer → React Query → Components → UI
     ↓              ↓              ↓            ↓        ↓
[External]    [Transform]    [Cache/State]  [Render]  [User]
```

### 3. State Management Strategy
- **React Query** for server state (API data, caching, background updates)
- **React useState** for local UI state (selected time range, chart type)
- **No global state management** (Redux/Zustand) - kept simple with props drilling

## Detailed Component Architecture

### App.tsx - Main Orchestrator
**Responsibilities:**
- Time range state management
- Data fetching orchestration via React Query
- Chart type toggle state
- Category selection for breakdown panels
- Loading and error state handling

**Key Patterns:**
```typescript
// Multiple parallel queries with consistent invalidation
const { data: generationData } = useQuery({
  queryKey: ['generation', timeRange],
  queryFn: () => fetchGenerationData(timeRange),
  refetchInterval: 5 * 60 * 1000,
});

// Time-aware label generation
const getStatsLabels = () => {
  switch (timeRange) {
    case 'now': return { /* live labels */ }
    case 'day': return { /* daily labels */ }
    // ...
  }
};
```

### Services Layer (api.ts)
**Design Philosophy:**
- Multiple API sources with intelligent fallback chain
- Consistent data transformation to internal types
- Robust error handling with graceful degradation
- Time-range aware data fetching

**Fallback Chain Pattern:**
```typescript
const dataSources = [
  async () => { /* Primary API */ },
  async () => { /* Secondary API */ },
  async () => { /* CORS Proxy */ },
];

for (const fetchMethod of dataSources) {
  try {
    const data = await fetchMethod();
    if (data.length > 0) return data;
  } catch (error) {
    console.log('Source failed, trying next:', error);
  }
}
```

**Time-Range Intelligence:**
```typescript
const getPointsForTimeRange = (timeRange?: string): number => {
  switch (timeRange) {
    case 'year':
      // Dynamic: only completed months
      return new Date().getMonth() + 1;
    case 'month': return 30;
    case 'week': return 7;
    case 'day': return 24;
    default: return 24;
  }
};
```

### Utility Layer (energyUtils.ts)
**Purpose:** Centralized business logic for energy calculations and formatting

**Key Functions:**
```typescript
// Energy source categorization with scientific accuracy
groupGenerationByType(data): {
  renewables: ['wind', 'solar', 'hydro', 'tidal', 'wave'],
  fossil: ['gas', 'coal', 'oil'],
  other: ['nuclear', 'biomass'], // Non-renewable low-carbon
  storage: ['pumped storage', 'battery'],
  interconnector: ['imports', 'exports']
}

// Time-aware demand calculations  
calculateEnergyStats(generation, demand, carbon, timeRange, prices) {
  // Different calculation methods based on timeRange:
  // - 'now': Latest value
  // - 'day': Average 
  // - 'week'/'month'/'year': Appropriate aggregation
}
```

### Chart Components

#### GenerationChart.tsx - Dual Visualization
**Features:**
- SVG-based custom pie and bar charts
- Click-to-expand category interactions
- Smooth transitions and hover effects
- Percentage and absolute value displays

**Technical Implementation:**
```typescript
// Custom SVG pie chart with mathematical precision
const startAngle = (cumulativePercentage / 100) * 2 * Math.PI;
const endAngle = ((cumulativePercentage + percentage) / 100) * 2 * Math.PI;

// Path calculation for pie segments
const pathData = [
  `M 100 100`,  // Move to center
  `L ${x1} ${y1}`, // Line to start point
  `A 80 80 0 ${largeArc} 1 ${x2} ${y2}`, // Arc to end point
  'Z' // Close path
].join(' ');
```

#### DemandChart.tsx - Time Series Visualization
**Features:**
- Chronological time series display (left-to-right)
- Interactive hover tooltips with contextual information
- Time-range appropriate axis labeling
- Gradient fill and responsive design

**Tooltip Intelligence:**
```typescript
// Context-aware tooltip information
const getTooltipInfo = (dataPoint) => {
  switch (timeRange) {
    case 'day': return {
      title: `${time}`,
      details: [`Demand: ${demand}`, `${date}`, `${peakIndicator}`]
    };
    case 'week': return {
      title: `${weekday}`, 
      details: [`Demand: ${demand}`, `${date}`, `${weekendIndicator}`]
    };
    // ... other ranges with appropriate context
  }
};
```

## Data Processing Pipeline

### 1. API Response Normalization
```typescript
// Different APIs return different structures
// Carbon Intensity API: { data: { generationmix: [...] } }
// Elexon BMRS: { data: [...] }
// National Grid ESO: { result: { records: [...] } }

// Normalized to consistent internal format:
interface GenerationData {
  fuelType: string;    // Standardized names
  generation: number;  // Always in MW
  timestamp: string;   // ISO format
}
```

### 2. Time-Range Data Aggregation
```typescript
// Historical data aggregation strategies
switch (timeRange) {
  case 'week':
  case 'month':
    // Calculate averages for pricing
    const avgPrice = priceData.reduce((sum, p) => sum + p.price, 0) / priceData.length;
    
    // Calculate averages for carbon intensity
    const avgIntensity = intensities.reduce((sum, val) => sum + val, 0) / intensities.length;
    break;
}
```

### 3. Capacity Estimation
```typescript
// Convert API percentages to realistic MW values
const getCapacityEstimate = (timeRange) => {
  switch (timeRange) {
    case 'now': return 45000;   // Peak capacity
    case 'day': return 45000;   // Daily capacity
    case 'week': return 42000;  // Weekly average  
    case 'month': return 40000; // Monthly (maintenance)
    case 'year': return 38000;  // Annual (seasonal variation)
  }
};
```

## Performance Optimizations

### 1. Bundle Optimization
- **Vite's automatic code splitting** reduces initial load
- **Tree shaking** eliminates unused dependencies
- **CSS purging** removes unused styles
- **Asset compression** with gzip encoding

**Current Bundle Analysis:**
```
Production Build:
├── index.html         0.46 kB  (gzip: 0.30 kB)
├── index.[hash].css   3.05 kB  (gzip: 1.07 kB)  
└── index.[hash].js   287.63 kB (gzip: 91.27 kB)
```

### 2. React Query Optimizations
```typescript
// Intelligent cache management
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0,           // Force fresh data for different time ranges
      refetchInterval: 5 * 60 * 1000, // 5-minute auto-refresh
      retry: 3,               // Retry failed requests
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
});
```

### 3. API Request Optimization
```typescript
// Concurrent API calls for independent data
const [generationData, demandData, carbonData, priceData] = await Promise.allSettled([
  fetchGenerationData(timeRange),
  fetchDemandData(timeRange), 
  fetchCarbonIntensity(timeRange),
  fetchElectricityPrice(timeRange)
]);
```

### 4. Component Optimization
- **Custom SVG charts** instead of heavy chart libraries
- **Minimal re-renders** with careful state management  
- **Efficient list rendering** with proper keys
- **Conditional rendering** for performance-critical sections

## Error Handling Strategy

### 1. API Error Hierarchy
```typescript
try {
  // Primary API call
  const data = await primaryAPI();
  return processData(data);
} catch (primaryError) {
  try {
    // Secondary API call  
    const fallbackData = await secondaryAPI();
    return processData(fallbackData);
  } catch (secondaryError) {
    // Estimation/modeling fallback
    return generateEstimate(timeRange);
  }
}
```

### 2. User Experience During Errors
- **Loading states** with meaningful messages
- **Graceful degradation** to estimated data
- **Retry mechanisms** with exponential backoff
- **Clear error communication** without technical jargon

### 3. Data Validation
```typescript
// Robust data validation before processing
const isValidGenerationData = (data: any[]): data is GenerationData[] => {
  return Array.isArray(data) && 
         data.every(item => 
           typeof item.fuelType === 'string' &&
           typeof item.generation === 'number' &&
           item.generation >= 0 &&
           typeof item.timestamp === 'string'
         );
};
```

## Security Considerations

### 1. Client-Side Security
- **No sensitive data storage** in browser
- **CORS-compliant API calls** with proper headers
- **Input validation** for all user-generated content
- **XSS prevention** through React's built-in protections

### 2. API Security
```typescript
// Timeout protections against slow/malicious responses
const api = axios.create({
  timeout: 15000, // 15-second timeout
  headers: {
    'User-Agent': 'UK-Energy-Dashboard/1.0'
  }
});
```

### 3. Data Privacy
- **No user tracking** or analytics collection
- **No personal data storage** or processing
- **Public API data only** - no sensitive information

## Testing Strategy

### 1. Type Safety Testing
- **TypeScript strict mode** catches type errors at compile time
- **Interface validation** ensures API data consistency
- **Build-time checks** prevent deployment of broken code

### 2. Integration Testing
```bash
# Manual integration testing procedure
npm run build     # Verify build completes without errors
npm run preview   # Test production build functionality
# Manual testing of all time ranges and interactions
```

### 3. API Resilience Testing
- **Network failure simulation** with browser dev tools
- **API timeout testing** with slow network conditions
- **Fallback chain verification** by blocking primary APIs

## Deployment Architecture

### 1. Build Process
```bash
# Production build pipeline
tsc -b              # TypeScript compilation
vite build          # Vite bundling and optimization
  ├── Asset hashing for cache busting
  ├── CSS/JS minification  
  ├── Tree shaking
  └── Gzip compression
```

### 2. Deployment Options

#### Static Hosting (Recommended)
```bash
# Deploy to Netlify/Vercel/GitHub Pages
npm run build
# Upload dist/ directory to hosting service
```

#### Docker Containerization
```dockerfile
FROM nginx:alpine
COPY dist/ /usr/share/nginx/html/
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### CDN Integration  
- **CloudFront/CloudFlare** for global distribution
- **Asset caching** with proper cache headers
- **Gzip compression** for bandwidth optimization

### 3. Environment Configuration
```typescript
// No environment variables needed - all configuration in code
// API endpoints are public and don't require authentication
const config = {
  apiEndpoints: {
    carbonIntensity: 'https://api.carbonintensity.org.uk',
    elexonBmrs: 'https://data.elexon.co.uk/bmrs/api/v1',
  },
  refreshInterval: 5 * 60 * 1000, // 5 minutes
  requestTimeout: 15000, // 15 seconds
};
```

## Monitoring and Observability

### 1. Performance Monitoring
```typescript
// Built-in performance tracking
const performanceObserver = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (entry.entryType === 'navigation') {
      console.log('Page Load Time:', entry.loadEventEnd - entry.loadEventStart);
    }
  }
});
performanceObserver.observe({ entryTypes: ['navigation'] });
```

### 2. Error Tracking
```typescript
// Console-based error logging for development
window.addEventListener('error', (event) => {
  console.error('Global error:', {
    message: event.message,
    filename: event.filename,
    lineno: event.lineno,
    colno: event.colno,
    error: event.error
  });
});
```

### 3. API Response Monitoring
```typescript
// Request/response logging for debugging
api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.config.url} - ${response.status} (${response.config.timeout}ms)`);
    return response;
  },
  (error) => {
    console.error(`❌ ${error.config?.url} - ${error.message}`);
    return Promise.reject(error);
  }
);
```

## Future Architecture Considerations

### 1. Scalability Improvements
- **Web Workers** for heavy data processing
- **Service Workers** for offline capability  
- **IndexedDB** for client-side data caching
- **Progressive Web App** features

### 2. Enhanced Data Processing
- **Real-time WebSocket** connections for live updates
- **Historical data persistence** with client-side database
- **Advanced analytics** with statistical computations
- **Export capabilities** (CSV, PDF, images)

### 3. Accessibility Enhancements
- **Screen reader optimization** with ARIA labels
- **Keyboard navigation** for all interactive elements
- **High contrast mode** support
- **Reduced motion** preferences

---

This technical documentation provides a comprehensive overview of the UK Energy Dashboard's architecture, implementation details, and operational considerations. For specific implementation questions, refer to the inline code comments and type definitions throughout the codebase.