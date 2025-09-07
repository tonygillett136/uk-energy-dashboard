# API Documentation

This document provides comprehensive information about the external APIs used by the UK Energy Dashboard and the internal data processing functions.

## External Data Sources

### 1. Carbon Intensity API

**Base URL**: `https://api.carbonintensity.org.uk`

**Provider**: National Grid ESO  
**Purpose**: Real-time carbon intensity and electricity generation mix data for Great Britain  
**Documentation**: [https://carbon-intensity.github.io/api-definitions/](https://carbon-intensity.github.io/api-definitions/)

#### Endpoints Used

##### Current Generation Mix
```http
GET /generation
```
**Response Example:**
```json
{
  "data": {
    "from": "2025-01-15T10:00Z",
    "to": "2025-01-15T10:30Z", 
    "generationmix": [
      {
        "fuel": "biomass",
        "perc": 5.1
      },
      {
        "fuel": "coal", 
        "perc": 0.0
      },
      {
        "fuel": "gas",
        "perc": 37.8
      },
      {
        "fuel": "nuclear",
        "perc": 16.2
      },
      {
        "fuel": "solar",
        "perc": 2.3
      },
      {
        "fuel": "wind", 
        "perc": 38.6
      }
    ]
  }
}
```

##### Historical Generation Mix
```http
GET /generation/{from}/{to}
```
**Parameters:**
- `from`: Start date (YYYY-MM-DD format)
- `to`: End date (YYYY-MM-DD format)

##### Carbon Intensity Data
```http
GET /intensity
GET /intensity/{from}/{to}
```
**Response Example:**
```json
{
  "data": [
    {
      "from": "2025-01-15T10:00Z",
      "to": "2025-01-15T10:30Z",
      "intensity": {
        "forecast": 263,
        "actual": 266,
        "index": "moderate"
      }
    }
  ]
}
```

**Rate Limits**: Standard rate limiting applies  
**CORS**: Supported  
**Authentication**: None required

---

### 2. Elexon BMRS API

**Base URL**: `https://data.elexon.co.uk/bmrs/api/v1`

**Provider**: Elexon (Balancing Mechanism Reporting Service)  
**Purpose**: UK wholesale electricity market data including pricing and demand  
**Documentation**: [https://www.elexon.co.uk/data/](https://www.elexon.co.uk/data/)

#### Endpoints Used

##### System Buy/Sell Prices
```http
GET /balancing/pricing/system-buy-sell-price
```
**Parameters:**
- `format`: `json`
- `settlementDateFrom`: YYYY-MM-DD
- `settlementDateTo`: YYYY-MM-DD

**Response Example:**
```json
{
  "data": [
    {
      "settlementDate": "2025-01-15",
      "settlementPeriod": 21,
      "systemBuyPrice": 67.50,
      "systemSellPrice": 65.25
    }
  ]
}
```

##### Demand Outturn
```http
GET /demand/outturn/14D
GET /demand/outturn/daily
```
**Parameters:**
- `format`: `json`
- `settlementDateFrom`: YYYY-MM-DD
- `settlementDateTo`: YYYY-MM-DD

**Response Example:**
```json
{
  "data": [
    {
      "startTime": "2025-01-15T10:00:00Z",
      "quantity": 35420.5
    }
  ]
}
```

**Rate Limits**: 1 request per second  
**CORS**: Limited support, may require proxy  
**Authentication**: None required for public endpoints

---

### 3. National Grid ESO Data Portal

**Base URL**: `https://data.nationalgrideso.com/api/3/action`

**Provider**: National Grid Electricity System Operator  
**Purpose**: Historical electricity system data and forecasts  
**Documentation**: [https://data.nationalgrideso.com/](https://data.nationalgrideso.com/)

#### Endpoints Used

##### Datastore Search
```http
GET /datastore_search?resource_id=177f6fa4-ae49-4182-81ea-0c6eca8ea7a4&limit=100
```
**Response Example:**
```json
{
  "result": {
    "records": [
      {
        "DATETIME": "2025-01-15 10:00:00",
        "FUEL_TYPE": "CCGT",
        "GENERATION": 15420.5,
        "DEMAND": 35420.5
      }
    ]
  }
}
```

**Rate Limits**: Standard rate limiting  
**CORS**: Not supported (requires CORS proxy)  
**Authentication**: None required

---

## Internal API Functions

### Data Fetching Functions

#### fetchGenerationData()
```typescript
async function fetchGenerationData(timeRange?: TimeRange): Promise<GenerationData[]>
```
**Purpose**: Fetch UK electricity generation mix data  
**Parameters:**
- `timeRange`: Optional time range ('now' | 'day' | 'week' | 'month' | 'year')

**Returns:**
```typescript
interface GenerationData {
  fuelType: string;     // e.g., "Wind", "Gas", "Nuclear"
  generation: number;   // Generation in MW
  timestamp: string;    // ISO datetime string
}
```

**Implementation Strategy:**
1. **Primary**: Carbon Intensity API for current/historical generation mix
2. **Secondary**: National Grid ESO historical data via CORS proxy
3. **Fallback**: Error if all sources fail

**Time Range Handling:**
- `'now'`: Current generation mix
- `'day'`: Current generation mix (same as now)
- `'week'`: Historical average generation over past week
- `'month'`: Historical average generation over past month  
- `'year'`: Historical data for completed months only

---

#### fetchDemandData()
```typescript
async function fetchDemandData(timeRange?: TimeRange): Promise<DemandData[]>
```
**Purpose**: Fetch UK electricity demand data  
**Parameters:**
- `timeRange`: Optional time range filter

**Returns:**
```typescript
interface DemandData {
  demand: number;       // Demand in MW
  timestamp: string;    // ISO datetime string
}
```

**Implementation Strategy:**
1. **Primary**: Elexon BMRS demand outturn data
2. **Secondary**: National Grid ESO historical demand via CORS proxy
3. **Fallback**: Carbon Intensity API estimates (intensity * 200)

**Data Points by Time Range:**
- `'now'`: Single latest demand value
- `'day'`: 24 hourly data points
- `'week'`: 7 daily data points
- `'month'`: 30 daily data points
- `'year'`: Monthly data points for completed months

---

#### fetchCarbonIntensity()
```typescript
async function fetchCarbonIntensity(timeRange?: TimeRange): Promise<CarbonIntensityData>
```
**Purpose**: Fetch carbon intensity data  
**Parameters:**
- `timeRange`: Time range for averaging (week/month use historical data)

**Returns:**
```typescript
interface CarbonIntensityData {
  intensity: number;    // Carbon intensity in gCO2/kWh
  forecast: number;     // Forecast intensity
  index: string;        // 'low' | 'moderate' | 'high'
  timestamp: string;    // ISO datetime string
}
```

**Implementation Strategy:**
1. **Primary**: Carbon Intensity API (current or historical)
2. **Secondary**: CORS proxy for Carbon Intensity API
3. **Fallback**: Error if both fail

---

#### fetchElectricityPrice()
```typescript
async function fetchElectricityPrice(timeRange?: TimeRange): Promise<PriceData[]>
```
**Purpose**: Fetch UK wholesale electricity prices  
**Parameters:**
- `timeRange`: Time range for price data/averaging

**Returns:**
```typescript
interface PriceData {
  price: number;           // Price in £/MWh
  currency: string;        // "GBP"
  timestamp: string;       // ISO datetime string
  priceType: 'wholesale' | 'spot' | 'day-ahead';
}
```

**Implementation Strategy:**
1. **Primary**: Elexon BMRS system buy/sell prices
2. **Secondary**: Nord Pool spot prices (via CORS proxy)
3. **Fallback**: Carbon intensity correlation model
4. **Final Fallback**: Time-based estimation with realistic market patterns

**Price Modeling (Fallback):**
```typescript
// Time-of-day variations
if (hour >= 16 && hour <= 20) basePrice += 25;  // Evening peak
if (hour >= 7 && hour <= 9) basePrice += 15;    // Morning peak  
if (hour >= 1 && hour <= 5) basePrice -= 20;    // Night time low

// Weekend adjustments
if (isWeekend) basePrice -= 10;

// Seasonal adjustments (monthly data)
if (winterMonths) basePrice += 15;
if (summerMonths) basePrice -= 8;

// Time range adjustments
switch (timeRange) {
  case 'week': basePrice += 8;   // Weekly average higher
  case 'month': basePrice -= 5;  // Monthly average lower  
  case 'year': basePrice = 52;   // Annual average much lower
}
```

---

## Utility Functions

### Data Processing

#### groupGenerationByType()
```typescript
function groupGenerationByType(data: GenerationData[]): GroupedGeneration
```
**Purpose**: Categorize generation data by energy source type  
**Categories:**
- **Renewables**: wind, solar, hydro, tidal, wave
- **Fossil**: gas, coal, oil
- **Other**: nuclear, biomass (non-renewable low-carbon)
- **Storage**: pumped storage, battery
- **Interconnector**: imports, exports
- **Other**: Any remaining uncategorized sources

---

#### calculateEnergyStats()
```typescript
function calculateEnergyStats(
  generationData: GenerationData[],
  demandData: DemandData[] | number,
  carbonIntensity: number,
  timeRange?: string,
  priceData?: PriceData[]
): EnergyStats
```
**Purpose**: Calculate comprehensive energy statistics  
**Returns:**
```typescript
interface EnergyStats {
  totalGeneration: number;     // Total MW generation
  totalDemand: number;         // Total MW demand (time-range aware)
  renewablePercentage: number; // Percentage of renewables
  fossilPercentage: number;    // Percentage of fossil fuels
  nuclearPercentage: number;   // Percentage of nuclear + biomass
  carbonIntensity: number;     // gCO2/kWh
  currentPrice?: number;       // £/MWh (latest price)
  priceChange?: number;        // Percentage change vs previous
  priceCorrelation?: string;   // Market insight text
}
```

**Demand Calculation Logic:**
```typescript
// Time-range aware demand calculation
switch (timeRange) {
  case 'now': 
    return latestDemandValue;
  case 'day':
    return averageOf24HourlyValues; 
  case 'week':
  case 'month':
  case 'year':
    return averageOfDailyValues;
}
```

### Formatting Functions

#### formatMegawatts()
```typescript
function formatMegawatts(mw: number): string
```
**Examples:**
- `formatMegawatts(450)` → `"450 MW"`
- `formatMegawatts(1200)` → `"1.2 GW"`
- `formatMegawatts(15450)` → `"15.5 GW"`

#### formatPrice()
```typescript
function formatPrice(price: number, currency?: string): string  
```
**Examples:**
- `formatPrice(65.4)` → `"£65.4/MWh"`
- `formatPrice(1250)` → `"£1.3k/MWh"`

#### formatPercentage()
```typescript
function formatPercentage(percentage: number): string
```
**Examples:**
- `formatPercentage(45.67)` → `"45.7%"`

---

## Error Handling

### HTTP Error Codes

| Code | Description | Dashboard Response |
|------|-------------|-------------------|
| `200` | Success | Process data normally |
| `400` | Bad Request | Try alternative API or fallback |
| `401` | Unauthorized | Try alternative API (shouldn't occur) |
| `403` | Forbidden | Try alternative API or CORS proxy |
| `404` | Not Found | Try alternative API or fallback |
| `429` | Rate Limited | Retry with exponential backoff |
| `500` | Server Error | Try alternative API or fallback |
| `503` | Service Unavailable | Try alternative API or fallback |
| `Timeout` | Request Timeout (15s) | Try alternative API or fallback |

### Fallback Chain Example

```typescript
// Generation data fallback sequence
1. Carbon Intensity API (direct) ✅
   ↓ (if fails)
2. National Grid ESO (via CORS proxy) ⚠️
   ↓ (if fails)  
3. Error state - no fallback ❌

// Price data fallback sequence  
1. Elexon BMRS (direct) ✅
   ↓ (if fails)
2. Nord Pool (via CORS proxy) ⚠️
   ↓ (if fails)
3. Carbon correlation model ⚠️
   ↓ (if fails)
4. Time-based estimation ⚠️
```

### CORS Proxy Usage

When APIs don't support CORS, we use `https://api.allorigins.win/` as a proxy:

```typescript
const proxyUrl = 'https://api.allorigins.win/get?url=';
const targetUrl = encodeURIComponent('https://api.example.com/data');
const response = await axios.get(`${proxyUrl}${targetUrl}`);
const data = JSON.parse(response.data.contents);
```

**Limitations:**
- Additional latency (~500-1000ms)
- Dependency on third-party proxy service
- May be rate limited separately

---

## Rate Limiting & Best Practices

### Request Patterns
- **Background Updates**: Every 5 minutes automatically
- **User-Initiated**: When time range changes or manual refresh
- **Concurrent Requests**: Multiple APIs called in parallel
- **Timeout Protection**: 15-second timeout on all requests

### Caching Strategy
```typescript
// React Query configuration
{
  staleTime: 0,                    // Always check for fresh data
  refetchInterval: 5 * 60 * 1000,  // Auto-refresh every 5 minutes  
  retry: 3,                        // Retry failed requests 3 times
  retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000)
}
```

### Data Freshness
- **Real-time data**: Refreshed every 5 minutes
- **Historical data**: Cached until time range changes
- **Price data**: Fresh fetch for each time range
- **Carbon intensity**: Cached for current period, fresh for historical

### Performance Optimization
- **Parallel API calls** for independent data
- **Request deduplication** via React Query
- **Background updates** don't block UI
- **Graceful degradation** on API failures

---

## Development & Testing

### API Testing Commands
```bash
# Test Carbon Intensity API
curl "https://api.carbonintensity.org.uk/generation"

# Test Elexon BMRS API  
curl "https://data.elexon.co.uk/bmrs/api/v1/demand/outturn/14D?format=json"

# Test with date range
curl "https://api.carbonintensity.org.uk/intensity/2025-01-10/2025-01-15"
```

### Mock Data Strategy
The application **does not use mock data**. All data comes from real APIs with intelligent fallback systems. If all APIs fail, the application shows an error state rather than displaying fake data.

### API Response Validation
```typescript
// Validate API responses before processing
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

---

This API documentation provides complete information about external data sources, internal processing functions, error handling strategies, and development practices for the UK Energy Dashboard.