// Stock data utilities for generating mock historical price data

interface StockPrice {
  time: string
  price: number
  volume: number
}

interface Stock {
  name: string
  symbol: string
  price: number
  change: number
  category: string
  rating: number
}

// Generate realistic stock price data for different timeframes
export function generateStockData(
  basePrice: number,
  timeframe: "1W" | "1M" | "3M" | "1Y",
  volatility: number = 0.02
): StockPrice[] {
  const data: StockPrice[] = []
  
  // Static data for demonstration - this ensures the graph is always visible
  // if (timeframe === "1D") {
  //   const now = new Date()
  //   const startTime = new Date(now)
  //   startTime.setHours(9, 15, 0, 0) // Market opens at 9:15 AM IST
    
  //   // Generate 39 points for 1 day (every 10 minutes)
  //   for (let i = 0; i < 39; i++) {
  //     const timeOffset = i * 10 * 60 * 1000 // 10 minutes
  //     const currentTime = new Date(startTime.getTime() + timeOffset)
      
  //     // Create a more visible price pattern
  //     const priceVariation = Math.sin(i * 0.3) * (basePrice * 0.02) + (Math.random() - 0.5) * (basePrice * 0.01)
  //     const price = basePrice + priceVariation + (i * 2) // Small upward trend
      
  //     data.push({
  //       time: currentTime.toISOString(),
  //       price: Math.round(price * 100) / 100,
  //       volume: Math.floor(Math.random() * 500000) + 200000,
  //     })
  //   }
  // } else if (timeframe === "1W") {
  //   const now = new Date()
  //   const startTime = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    
  //   // Generate 35 points for 1 week (every 5 hours)
  //   for (let i = 0; i < 35; i++) {
  //     const timeOffset = i * 5 * 60 * 60 * 1000 // 5 hours
  //     const currentTime = new Date(startTime.getTime() + timeOffset)
      
  //     const priceVariation = Math.sin(i * 0.2) * (basePrice * 0.03) + (Math.random() - 0.5) * (basePrice * 0.015)
  //     const price = basePrice + priceVariation + (i * 1.5)
      
  //     data.push({
  //       time: currentTime.toISOString(),
  //       price: Math.round(price * 100) / 100,
  //       volume: Math.floor(Math.random() * 800000) + 300000,
  //     })
  //   }
  // } else if (timeframe === "1M") {
  //   const now = new Date()
  //   const startTime = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    
  //   // Generate 30 points for 1 month (daily)
  //   for (let i = 0; i < 30; i++) {
  //     const timeOffset = i * 24 * 60 * 60 * 1000 // 1 day
  //     const currentTime = new Date(startTime.getTime() + timeOffset)
      
  //     const priceVariation = Math.sin(i * 0.15) * (basePrice * 0.05) + (Math.random() - 0.5) * (basePrice * 0.02)
  //     const price = basePrice + priceVariation + (i * 3)
      
  //     data.push({
  //       time: currentTime.toISOString(),
  //       price: Math.round(price * 100) / 100,
  //       volume: Math.floor(Math.random() * 1000000) + 400000,
  //     })
  //   }
  // } else if (timeframe === "3M") {
  //   const now = new Date()
  //   const startTime = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
    
  //   // Generate 45 points for 3 months (every 2 days)
  //   for (let i = 0; i < 45; i++) {
  //     const timeOffset = i * 2 * 24 * 60 * 60 * 1000 // 2 days
  //     const currentTime = new Date(startTime.getTime() + timeOffset)
      
  //     const priceVariation = Math.sin(i * 0.1) * (basePrice * 0.08) + (Math.random() - 0.5) * (basePrice * 0.03)
  //     const price = basePrice + priceVariation + (i * 2)
      
  //     data.push({
  //       time: currentTime.toISOString(),
  //       price: Math.round(price * 100) / 100,
  //       volume: Math.floor(Math.random() * 1200000) + 500000,
  //     })
  //   }
  // } else { // 1Y
  //   const now = new Date()
  //   const startTime = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
    
  //   // Generate 52 points for 1 year (weekly)
  //   for (let i = 0; i < 52; i++) {
  //     const timeOffset = i * 7 * 24 * 60 * 60 * 1000 // 1 week
  //     const currentTime = new Date(startTime.getTime() + timeOffset)
      
  //     const priceVariation = Math.sin(i * 0.05) * (basePrice * 0.15) + (Math.random() - 0.5) * (basePrice * 0.05)
  //     const price = basePrice + priceVariation + (i * 5)
      
  //     data.push({
  //       time: currentTime.toISOString(),
  //       price: Math.round(price * 100) / 100,
  //       volume: Math.floor(Math.random() * 1500000) + 600000,
  //     })
  //   }
  // }
  
  return data
}

// Generate extended stock data with additional information
export function generateExtendedStockData(stock: Stock) {
  const timeframes = ["1W", "1M", "3M", "1Y"] as const
  const stockData: Record<string, StockPrice[]> = {}
  
  // Different volatility for different stock categories
  const volatilityMap = {
    "Large Cap": 0.015,
    "Banking": 0.02,
    "IT": 0.025,
    "FMCG": 0.01,
    "Mid Cap": 0.03,
    "Small Cap": 0.04,
  }
  
  const volatility = volatilityMap[stock.category as keyof typeof volatilityMap] || 0.02
  
  timeframes.forEach(timeframe => {
    stockData[timeframe] = generateStockData(stock.price, timeframe, volatility)
  })
  
  return stockData
}

// Get current price change from historical data
export function calculatePriceChange(priceData: StockPrice[]): number {
  if (priceData.length < 2) return 0
  
  const firstPrice = priceData[0].price
  const lastPrice = priceData[priceData.length - 1].price
  
  return ((lastPrice - firstPrice) / firstPrice) * 100
}

// Format price for display
export function formatPrice(price: number): string {
  return `₹${price.toLocaleString("en-IN", { 
    minimumFractionDigits: 2,
    maximumFractionDigits: 2 
  })}`
}

// Format volume for display
export function formatVolume(volume: number): string {
  if (volume >= 10000000) { // 1 crore
    return `${(volume / 10000000).toFixed(1)}Cr`
  } else if (volume >= 100000) { // 1 lakh
    return `${(volume / 100000).toFixed(1)}L`
  } else if (volume >= 1000) { // 1 thousand
    return `${(volume / 1000).toFixed(1)}K`
  }
  return volume.toString()
}

// Get market status
export function getMarketStatus(): { status: "open" | "closed" | "pre-open", message: string } {
  const now = new Date()
  const currentHour = now.getHours()
  const currentMinute = now.getMinutes()
  const currentTime = currentHour * 60 + currentMinute // Convert to minutes
  
  const marketOpen = 9 * 60 + 15 // 9:15 AM
  const marketClose = 15 * 60 + 30 // 3:30 PM
  const preOpenStart = 9 * 60 // 9:00 AM
  
  const isWeekday = now.getDay() >= 1 && now.getDay() <= 5
  
  if (!isWeekday) {
    return { status: "closed", message: "Market closed - Weekend" }
  }
  
  if (currentTime >= preOpenStart && currentTime < marketOpen) {
    return { status: "pre-open", message: "Pre-market session" }
  } else if (currentTime >= marketOpen && currentTime <= marketClose) {
    return { status: "open", message: "Market is open" }
  } else {
    return { status: "closed", message: "Market closed" }
  }
}