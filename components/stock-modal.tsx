"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { StockGraph } from "@/components/stock-graph"
import { generateExtendedStockData, getMarketStatus } from "@/lib/stock-data"
import {
  ShoppingCart,
  TrendingUp,
  TrendingDown,
  Star,
  Info,
  Clock,
  Activity,
} from "lucide-react"

interface Stock {
  name: string
  symbol: string
  price: number
  change: number
  category: string
  rating: number
}

interface CompanyHistory {
  collectionId: string
  collectionName: string
  id: string
  company_id: string
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
  created: string
  updated: string
}

interface StockPrice {
  time: string
  price: number
  volume: number
}

interface StockModalProps {
  stock: Stock | null
  isOpen: boolean
  onClose: () => void
  companyHistory?: CompanyHistory[]
}

export function StockModal({ stock, isOpen, onClose, companyHistory = [] }: StockModalProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState<"1W" | "1M" | "3M" | "1Y">("1W")
  const [stockData, setStockData] = useState<Record<string, StockPrice[]>>({})
  const [loading, setLoading] = useState(false)
  const [marketStatus, setMarketStatus] = useState(getMarketStatus())

  // Transform company history to stock price format
  const transformHistoryToStockData = (history: CompanyHistory[]): Record<string, StockPrice[]> => {
    if (!history.length) return {}

    const sortedHistory = [...history].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    
    const transformedData: StockPrice[] = sortedHistory.map(item => ({
      time: item.date,
      price: item.close, // Using close price for the graph
      volume: item.volume
    }))

    // Create different timeframe views
    const now = new Date()
    const result: Record<string, StockPrice[]> = {}
    // result["1D"] = transformedData.slice(-1)
    
    // 1W - Last 7 days
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    result["1W"] = transformedData.filter(item => new Date(item.time) >= oneWeekAgo)
    
    // 1M - Last 30 days  
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    result["1M"] = transformedData.filter(item => new Date(item.time) >= oneMonthAgo)
    
    // 3M - Last 90 days (should be all data)
    const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
    result["3M"] = transformedData.filter(item => new Date(item.time) >= threeMonthsAgo)
    
    // 1Y - All available data (same as 3M since we only have 90 days)
    result["1Y"] = transformedData

    return result
  }

  // Calculate statistics from historical data
  const calculateStats = () => {
    if (companyHistory.length === 0) {
      return {
        marketCap: (stock.price * 1000000).toLocaleString("en-IN"),
        highPrice: stock.price.toLocaleString("en-IN"),
        lowPrice: stock.price.toLocaleString("en-IN"),
        avgVolume: "N/A"
      }
    }

    const prices = companyHistory.map(h => h.close)
    const volumes = companyHistory.map(h => h.volume)
    
    return {
      marketCap: (stock.price * 1000000).toLocaleString("en-IN"),
      highPrice: Math.max(...prices).toLocaleString("en-IN"),
      lowPrice: Math.min(...prices).toLocaleString("en-IN"),
      avgVolume: Math.round(volumes.reduce((a, b) => a + b, 0) / volumes.length).toLocaleString("en-IN")
    }
  }

  // Generate stock data when stock changes
  useEffect(() => {
    if (stock && companyHistory.length > 0) {
      setLoading(true)
      // Use real historical data
      const data = transformHistoryToStockData(companyHistory)
      setStockData(data)
      setLoading(false)
    } else if (stock) {
      setLoading(true)
      // Fallback to generated data if no history available
      const timer = setTimeout(() => {
        const data = generateExtendedStockData(stock)
        setStockData(data)
        setLoading(false)
      }, 500)
      
      return () => clearTimeout(timer)
    }
  }, [stock, companyHistory])

  // Update market status every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setMarketStatus(getMarketStatus())
    }, 60000)
    
    return () => clearInterval(interval)
  }, [])

  if (!stock) return null

  const currentPriceData = stockData[selectedTimeframe] || []
  const isPositive = stock.change >= 0

  // Debug: Log the data
  console.log("Selected timeframe:", selectedTimeframe)
  console.log("Current price data:", currentPriceData.slice(0, 3)) // Show first 3 entries

  const handleBuy = () => {
    // Implement buy logic
    console.log("Buy stock:", stock.symbol)
    onClose()
  }

  const handleSell = () => {
    // Implement sell logic
    console.log("Sell stock:", stock.symbol)
    onClose()
  }

  const handleAddToWatchlist = () => {
    // Implement watchlist logic
    console.log("Add to watchlist:", stock.symbol)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center">
                <span className="font-bold text-lg">{stock.symbol.slice(0, 2)}</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold">{stock.symbol}</h2>
                <p className="text-muted-foreground text-base font-normal">{stock.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge
                variant={marketStatus.status === "open" ? "default" : "secondary"}
                className="flex items-center gap-1"
              >
                <Activity className="w-3 h-3" />
                {marketStatus.message}
              </Badge>
              <Badge variant="outline" className="flex items-center gap-1">
                <Info className="w-3 h-3" />
                {stock.category}
              </Badge>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">

          <Separator />

          {/* Stock Graph */}
          {loading ? (
            <div className="h-80 flex items-center justify-center bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3 text-muted-foreground">
                <Clock className="w-5 h-5 animate-spin" />
                Loading chart data...
              </div>
            </div>
          ) : (
            <StockGraph
              stockSymbol={stock.symbol}
              stockName={stock.name}
              currentPrice={stock.price}
              priceChange={stock.change}
              priceData={currentPriceData}
              timeframe={selectedTimeframe}
              onTimeframeChange={setSelectedTimeframe}
            />
          )}

          {/* Key Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-1">Market Cap</p>
              <p className="font-semibold">₹{calculateStats().marketCap}</p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-1">90-Day High</p>
              <p className="font-semibold">₹{calculateStats().highPrice}</p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-1">90-Day Low</p>
              <p className="font-semibold">₹{calculateStats().lowPrice}</p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-1">Avg Volume</p>
              <p className="font-semibold">{calculateStats().avgVolume}</p>
            </div>
          </div>

          {/* Company Info */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <h3 className="font-semibold mb-2">About {stock.name}</h3>
            <p className="text-sm text-muted-foreground">
              {stock.name} is a leading company in the {stock.category} sector, known for its strong market presence 
              and consistent performance. The company has been a key player in the Indian market with a solid track record 
              of growth and innovation.
            </p>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}