# UK Energy Dashboard

A comprehensive real-time electricity generation and demand visualizer for the United Kingdom, featuring live data from authoritative sources, interactive charts, and detailed energy market insights.

![UK Energy Dashboard](https://img.shields.io/badge/Status-Production%20Ready-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)
![React](https://img.shields.io/badge/React-18-blue)
![Vite](https://img.shields.io/badge/Vite-7.1-purple)

## 🌟 Features

### Core Functionality
- **Real-time UK electricity generation data** from Carbon Intensity API and Elexon BMRS
- **Live demand monitoring** with historical trends and context
- **Carbon intensity tracking** with environmental impact metrics
- **Wholesale electricity pricing** with market correlations and insights
- **Interactive time-range filtering** (Live, Today, Week, Month, Year)

### Visualizations
- **Generation Mix Charts** - Pie and bar chart views with category breakdowns
- **Demand Trend Charts** - Time-series visualization with hover tooltips
- **Category Breakdown Panels** - Detailed fuel-type analysis
- **Market Insights** - Price correlations with renewable generation

### Data Sources
- **[Carbon Intensity API](https://carbonintensity.org.uk/)** - Real-time carbon intensity and generation mix
- **[Elexon BMRS](https://www.elexon.co.uk/data/)** - UK wholesale electricity pricing and demand
- **[National Grid ESO](https://data.nationalgrideso.com/)** - Historical electricity system data
- **Intelligent fallback systems** for API reliability

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Modern web browser

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd uk-energy-dashboard

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Development URLs
- **Development**: http://localhost:5173/
- **Production Preview**: http://localhost:4173/

## 🏗️ Architecture

### Technology Stack
- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite 7.1
- **Data Fetching**: TanStack Query (React Query) with Axios
- **Styling**: Custom CSS utilities (lightweight alternative to Tailwind)
- **Charts**: Custom SVG-based implementations
- **State Management**: React hooks with centralized data layer

### Project Structure
```
uk-energy-dashboard/
├── src/
│   ├── components/           # React components
│   │   ├── DemandChart.tsx          # Demand visualization with tooltips
│   │   ├── GenerationChart.tsx      # Generation mix charts (pie/bar)
│   │   ├── CategoryBreakdown.tsx    # Detailed fuel-type breakdowns
│   │   └── DataSourceIndicator.tsx  # API status indicator
│   ├── services/             # External API integration
│   │   └── api.ts                   # Data fetching logic
│   ├── utils/                # Utility functions
│   │   └── energyUtils.ts           # Energy calculations and formatting
│   ├── types/                # TypeScript definitions
│   │   └── energy.ts                # Data interfaces and types
│   ├── styles/               # CSS styling
│   │   └── index.css                # Global styles and utilities
│   ├── App.tsx               # Main application component
│   └── main.tsx             # Application entry point
├── public/                   # Static assets
├── dist/                     # Production build output
├── package.json             # Dependencies and scripts
├── tsconfig.json            # TypeScript configuration
├── vite.config.ts           # Build tool configuration
└── README.md                # Project documentation
```

## 🔧 Configuration

### Environment Variables
The application uses browser-based API calls and doesn't require server-side environment variables. All API endpoints are configured in `src/services/api.ts`.

### API Configuration
```typescript
// Primary data sources (configured in src/services/api.ts)
const CARBON_API_BASE = 'https://api.carbonintensity.org.uk'
const ELEXON_API_BASE = 'https://data.elexon.co.uk/bmrs/api/v1'
```

### Build Configuration
- **Development**: Hot reload, source maps, unminified
- **Production**: Optimized, minified, gzipped (~91KB)
- **Browser Support**: Modern browsers with ES2020+ support

## 📊 Data Model

### Core Interfaces

```typescript
interface GenerationData {
  fuelType: string;           // e.g., "Wind", "Gas", "Nuclear"
  generation: number;         // MW capacity
  timestamp: string;          // ISO datetime string
}

interface DemandData {
  demand: number;             // MW demand
  timestamp: string;          // ISO datetime string
}

interface PriceData {
  price: number;              // £/MWh
  currency: string;           // "GBP"
  timestamp: string;          // ISO datetime string
  priceType: 'wholesale' | 'spot' | 'day-ahead';
}

interface CarbonIntensityData {
  intensity: number;          // gCO2/kWh
  forecast: number;           // gCO2/kWh forecast
  index: 'low' | 'moderate' | 'high';
  timestamp: string;          // ISO datetime string
}
```

### Energy Categories
- **Renewables**: Wind, Solar, Hydro, Tidal, Wave
- **Fossil**: Gas, Coal, Oil
- **Other**: Nuclear, Biomass (non-renewable low-carbon)
- **Storage**: Pumped Storage, Battery
- **Interconnector**: International imports/exports

## 🎯 Features Deep Dive

### Time Range Intelligence
The dashboard adapts its calculations and labels based on the selected time range:

| Range | Generation | Demand | Price | Data Points |
|-------|------------|--------|--------|-------------|
| **Live** | Current mix | Latest value | Real-time | Single point |
| **Today** | Daily average | Daily average | Daily average | 24 hours |
| **Week** | Weekly total | Weekly average | Weekly average | 7 days |
| **Month** | Monthly total | Monthly average | Monthly average | 30 days |
| **Year** | Annual total | Annual average | Annual average | Current months only* |

*Year data shows only completed months (Jan-Sep for September)

### Interactive Charts

#### Generation Mix Chart
- **Pie Chart Mode**: Visual proportions with click-to-expand
- **Bar Chart Mode**: Comparative values with percentages
- **Category Breakdown**: Detailed fuel-type analysis
- **Real-time Updates**: 5-minute refresh intervals

#### Demand Chart  
- **Time-series Visualization**: Chronological left-to-right display
- **Hover Tooltips**: Contextual information for each data point
- **Intelligent Labels**: Time-appropriate x-axis graduations
- **Responsive Design**: Adapts to different screen sizes

### Pricing Integration
- **Market Correlations**: Links renewable generation to price trends
- **Time-based Variations**: Peak/off-peak pricing patterns
- **Trend Analysis**: Price change indicators and context
- **Fallback Modeling**: Realistic pricing when APIs unavailable

## 🔄 API Integration

### Data Flow
1. **React Query** manages caching and background updates
2. **Multiple API sources** with intelligent fallback chain
3. **Data transformation** converts API formats to unified interface  
4. **Error handling** with graceful degradation
5. **Cache invalidation** ensures fresh data for time range changes

### Fallback Strategy
```
Primary APIs (Real data)
    ↓ (if unavailable)
Secondary APIs (Alternative sources)
    ↓ (if unavailable)  
Estimation Models (Realistic fallback)
    ↓ (if all fail)
Error State (User notification)
```

### API Reliability Features
- **Timeout Handling**: 15-second request timeouts
- **CORS Proxy Support**: For APIs without CORS headers
- **Rate Limiting**: Respects API rate limits
- **Retry Logic**: Automatic fallback to alternative sources
- **Cache Management**: Intelligent data freshness control

## 🧮 Calculations & Algorithms

### Energy Statistics
```typescript
// Renewable percentage calculation
renewablePercentage = (renewableGeneration / totalGeneration) * 100

// Demand calculations (time-range aware)
- Now: Latest data point
- Day: Average of 24 hourly values  
- Week/Month: Average of daily values
- Year: Average of monthly values

// Price correlation insights
if (renewablePercentage > 60) → "High renewables → Lower prices"
if (renewablePercentage > 40) → "Moderate renewables → Stable prices"  
else → "Low renewables → Higher prices"
```

### Time-based Adjustments
- **Capacity Estimates**: Adjusted by time range for realistic MW values
- **Seasonal Variations**: Winter/summer pricing differentials
- **Peak/Off-peak**: Time-of-day demand and pricing patterns
- **Market Context**: Weekend vs weekday adjustments

## 🎨 User Interface

### Design Principles
- **Clean & Modern**: Minimalist design focused on data clarity
- **Responsive Layout**: Works on desktop, tablet, and mobile
- **Accessibility**: High contrast, clear typography, keyboard navigation
- **Performance**: Fast loading with optimized assets

### Color Scheme
- **Renewables**: `#10b981` (Green) - Clean energy
- **Fossil**: `#ef4444` (Red) - Traditional energy  
- **Other**: `#8b5cf6` (Purple) - Nuclear/Biomass
- **Storage**: `#06b6d4` (Cyan) - Energy storage
- **Interconnector**: `#f59e0b` (Amber) - International trade

### Interactive Elements
- **Click-to-expand** category breakdowns
- **Hover tooltips** with contextual information
- **Time range selector** with visual feedback
- **Chart type toggle** (pie/bar) for different perspectives
- **Refresh button** for manual data updates

## 📱 Browser Support

### Minimum Requirements
- **Chrome**: 88+
- **Firefox**: 85+  
- **Safari**: 14+
- **Edge**: 88+

### Features Used
- **ES2020 modules** and modern JavaScript
- **CSS Grid** and Flexbox for layouts
- **SVG graphics** for charts and icons
- **Fetch API** for network requests
- **Local Storage** for preferences

## 🚀 Deployment

### Build Process
```bash
# Production build
npm run build

# Output: dist/ directory containing:
# - index.html (entry point)
# - assets/index-[hash].js (~288KB)
# - assets/index-[hash].css (~3KB)
```

### Deployment Options
- **Static Hosting**: Netlify, Vercel, GitHub Pages
- **CDN**: AWS CloudFront, Cloudflare
- **Web Servers**: Apache, Nginx
- **Docker**: Containerized deployment

### Performance Optimizations
- **Code Splitting**: Automatic with Vite
- **Tree Shaking**: Removes unused code
- **Asset Optimization**: Minified CSS/JS, compressed images
- **Caching Strategy**: Browser and API response caching

## 🧪 Development

### Scripts
```bash
npm run dev      # Start development server
npm run build    # Build for production  
npm run preview  # Preview production build
npm run lint     # Run ESLint checks
```

### Development Guidelines
- **TypeScript**: Strict typing for all components
- **Component Structure**: Functional components with hooks
- **API Layer**: Centralized in `services/api.ts`
- **Error Boundaries**: Graceful error handling
- **Performance**: React.memo for optimization where needed

### Adding New Features
1. **Define Types**: Add interfaces to `src/types/energy.ts`
2. **API Integration**: Extend `src/services/api.ts`  
3. **Utilities**: Add calculations to `src/utils/energyUtils.ts`
4. **Components**: Create in `src/components/`
5. **Integration**: Wire up in `src/App.tsx`

## 🔍 Monitoring & Analytics

### Performance Metrics
- **First Contentful Paint**: ~1.2s
- **Largest Contentful Paint**: ~2.1s  
- **Bundle Size**: 287KB (91KB gzipped)
- **API Response Times**: <3s typical

### Error Handling
- **Network Failures**: Graceful degradation to fallback data
- **API Errors**: User-friendly error messages
- **Loading States**: Clear loading indicators
- **Retry Logic**: Automatic retries for transient failures

## 📚 API Reference

### Key Functions

```typescript
// Fetch current generation mix
fetchGenerationData(timeRange?: TimeRange): Promise<GenerationData[]>

// Fetch electricity demand data  
fetchDemandData(timeRange?: TimeRange): Promise<DemandData[]>

// Fetch carbon intensity
fetchCarbonIntensity(timeRange?: TimeRange): Promise<CarbonIntensityData>

// Fetch electricity prices
fetchElectricityPrice(timeRange?: TimeRange): Promise<PriceData[]>
```

### Utility Functions

```typescript
// Format MW values with appropriate units
formatMegawatts(mw: number): string // "1.2 GW" or "450 MW"

// Format percentage values
formatPercentage(percentage: number): string // "45.2%"

// Format price with currency  
formatPrice(price: number, currency?: string): string // "£65.4/MWh"

// Group generation data by energy type
groupGenerationByType(data: GenerationData[]): GroupedGeneration

// Calculate comprehensive energy statistics
calculateEnergyStats(generation, demand, carbon, timeRange, prices): EnergyStats
```

## 🤝 Contributing

### Getting Started
1. **Fork** the repository
2. **Clone** your fork locally
3. **Install** dependencies: `npm install`
4. **Create** feature branch: `git checkout -b feature/new-feature`
5. **Develop** with `npm run dev`
6. **Test** your changes
7. **Submit** pull request

### Code Standards
- **TypeScript**: Use strict typing
- **React**: Functional components with hooks
- **Formatting**: Follow existing code style
- **Comments**: Document complex logic
- **Testing**: Ensure builds complete successfully

### Areas for Contribution
- **Historical Trends**: Long-term data analysis
- **Export Features**: CSV/PDF data export
- **Accessibility**: WCAG compliance improvements  
- **Mobile UX**: Enhanced mobile experience
- **API Extensions**: Additional data sources

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

### Data Providers
- **[Carbon Intensity API](https://carbonintensity.org.uk/)** - Real-time carbon intensity data
- **[Elexon BMRS](https://www.elexon.co.uk/)** - UK electricity market data  
- **[National Grid ESO](https://data.nationalgrideso.com/)** - Grid system data

### Technology
- **React Team** - Frontend framework
- **Vite Team** - Build tooling  
- **TanStack** - Data fetching library
- **TypeScript** - Type safety

---

**Built with ❤️ for UK energy transparency**

*For questions, issues, or contributions, please [open an issue](../../issues) on GitHub.*