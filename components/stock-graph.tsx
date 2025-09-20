"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { TrendingUp, TrendingDown, Clock } from "lucide-react"

interface StockPrice {
  time: string
  price: number
  volume: number
}

interface StockGraphProps {
  stockSymbol: string
  stockName: string
  currentPrice: number
  priceChange: number
  priceData: StockPrice[]
  timeframe?: "1D" | "1W" | "1M" | "3M" | "1Y"
  onTimeframeChange?: (timeframe: "1D" | "1W" | "1M" | "3M" | "1Y") => void
}

const chartConfig = {
  price: {
    label: "Price",
    color: "hsl(var(--primary))",
  },
}

export function StockGraph({
  stockSymbol,
  stockName,
  currentPrice,
  priceChange,
  priceData,
  timeframe = "1D",
  onTimeframeChange,
}: StockGraphProps) {
  const timeframes = ["1D", "1W", "1M", "3M", "1Y"] as const
  const isPositive = priceChange >= 0

  // Calculate min and max for better chart scaling
  const prices = priceData.map(d => d.price)
  const minPrice = Math.min(...prices)
  const maxPrice = Math.max(...prices)
  const padding = (maxPrice - minPrice) * 0.1
  const yAxisDomain = prices.length > 0 ? [minPrice - padding, maxPrice + padding] : [0, 100]

  // Ensure we have data to display
  if (priceData.length === 0) {
    return (
      <Card className="p-6 space-y-6">
        <div className="h-80 flex items-center justify-center bg-muted/50 rounded-lg">
          <p className="text-muted-foreground">Loading chart data...</p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center">
              <span className="font-bold text-sm">{stockSymbol.slice(0, 2)}</span>
            </div>
            <div>
              <h3 className="text-xl font-bold">{stockSymbol}</h3>
              <p className="text-sm text-muted-foreground">{stockName}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-3xl font-bold">₹{currentPrice.toLocaleString("en-IN")}</span>
            <div className={`flex items-center gap-1 px-3 py-1 rounded-lg ${
              isPositive 
                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400" 
                : "bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400"
            }`}>
              {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span className="font-semibold">
                {isPositive ? "+" : ""}{priceChange.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Live</span>
        </div>
      </div>

      {/* Timeframe Selector */}
      <div className="flex gap-2 flex-wrap">
        {timeframes.map((tf) => (
          <Button
            key={tf}
            variant={timeframe === tf ? "default" : "outline"}
            size="sm"
            onClick={() => onTimeframeChange?.(tf)}
            className="text-xs"
          >
            {tf}
          </Button>
        ))}
      </div>

      {/* Chart */}
      <div className="h-80 w-full">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={priceData}
              margin={{
                top: 20,
                right: 30,
                left: 20,
                bottom: 20,
              }}
            >
              <XAxis
                dataKey="time"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => {
                  // Format time based on timeframe
                  if (timeframe === "1D") {
                    return new Date(value).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  } else {
                    return new Date(value).toLocaleDateString("en-IN", {
                      month: "short",
                      day: "numeric",
                    })
                  }
                }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12 }}
                domain={yAxisDomain}
                tickFormatter={(value) => `₹${Math.round(value).toLocaleString("en-IN")}`}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    className="w-40"
                    labelFormatter={(value) => {
                      return new Date(value).toLocaleString("en-IN", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    }}
                    formatter={(value, name) => [
                      `₹${Number(value).toLocaleString("en-IN")}`,
                      "Price"
                    ]}
                  />
                }
              />
              <Line
                type="monotone"
                dataKey="price"
                stroke="hsl(var(--primary))"
                strokeWidth={3}
                dot={false}
                activeDot={{ 
                  r: 6, 
                  stroke: "hsl(var(--primary))", 
                  strokeWidth: 2,
                  fill: "hsl(var(--background))"
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="text-center p-3 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground">High</p>
          <p className="font-semibold">₹{Math.max(...prices).toLocaleString("en-IN")}</p>
        </div>
        <div className="text-center p-3 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground">Low</p>
          <p className="font-semibold">₹{Math.min(...prices).toLocaleString("en-IN")}</p>
        </div>
        <div className="text-center p-3 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground">Volume</p>
          <p className="font-semibold">{(priceData[priceData.length - 1]?.volume || 0).toLocaleString("en-IN")}</p>
        </div>
        <div className="text-center p-3 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground">Avg Price</p>
          <p className="font-semibold">₹{(prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)}</p>
        </div>
      </div>
    </Card>
  )
}