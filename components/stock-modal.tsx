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

interface StockPrice {
  time: string
  price: number
  volume: number
}

interface StockModalProps {
  stock: Stock | null
  isOpen: boolean
  onClose: () => void
}

export function StockModal({ stock, isOpen, onClose }: StockModalProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState<"1D" | "1W" | "1M" | "3M" | "1Y">("1D")
  const [stockData, setStockData] = useState<Record<string, StockPrice[]>>({})
  const [loading, setLoading] = useState(false)
  const [marketStatus, setMarketStatus] = useState(getMarketStatus())

  // Generate stock data when stock changes
  useEffect(() => {
    if (stock) {
      setLoading(true)
      // Simulate API call delay
      const timer = setTimeout(() => {
        const data = generateExtendedStockData(stock)
        setStockData(data)
        setLoading(false)
      }, 500)
      
      return () => clearTimeout(timer)
    }
  }, [stock])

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
          {/* Price Overview */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-sm text-muted-foreground">Current Price</p>
                <p className="text-3xl font-bold">₹{stock.price.toLocaleString("en-IN")}</p>
              </div>
              <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                isPositive 
                  ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400" 
                  : "bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400"
              }`}>
                {isPositive ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                <span className="font-semibold text-lg">
                  {isPositive ? "+" : ""}{stock.change.toFixed(2)}%
                </span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                {/* <p className="text-sm text-muted-foreground">Rating</p> */}
                {/* <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${i < stock.rating ? "text-yellow-400 fill-yellow-400" : "text-muted"}`}
                    />
                  ))}
                </div> */}
              </div>
              {/* <Button
                variant="outline"
                size="sm"
                onClick={handleAddToWatchlist}
                className="flex items-center gap-2"
              >
                <Star className="w-4 h-4" />
                Watchlist
              </Button> */}
            </div>
          </div>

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
              <p className="font-semibold">₹{(stock.price * 1000000).toLocaleString("en-IN")}</p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-1">P/E Ratio</p>
              <p className="font-semibold">{(15 + Math.random() * 20).toFixed(1)}</p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-1">Dividend Yield</p>
              <p className="font-semibold">{(1 + Math.random() * 3).toFixed(2)}%</p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-1">Beta</p>
              <p className="font-semibold">{(0.8 + Math.random() * 0.4).toFixed(2)}</p>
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