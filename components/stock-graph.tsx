"use client"

import { TrendingUp, TrendingDown, Clock } from "lucide-react"
import { CartesianGrid, LabelList, Line, LineChart, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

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
    label: "Stock Price",
    color: "var(--paisabuddy-primary)",
  },
} satisfies ChartConfig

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
      <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="h-80 flex items-center justify-center bg-paisabuddy-lavender/10 rounded-lg">
            <p className="text-gray-500">Loading chart data...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
      {/* Header */}
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 gradient-paisabuddy rounded-xl flex items-center justify-center text-white">
                <span className="font-bold text-sm">{stockSymbol.slice(0, 2)}</span>
              </div>
              <div>
                <CardTitle className="text-xl font-bold">{stockSymbol}</CardTitle>
                <CardDescription className="text-sm">{stockName}</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold text-gray-900">₹{currentPrice.toLocaleString("en-IN")}</span>
              <Badge 
                variant={isPositive ? "default" : "destructive"}
                className={`flex items-center gap-1 ${
                  isPositive 
                    ? "bg-paisabuddy-mint text-white" 
                    : "bg-paisabuddy-rose text-white"
                }`}
              >
                {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                {isPositive ? "+" : ""}{priceChange.toFixed(2)}%
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-500">Live</span>
          </div>
        </div>

        {/* Timeframe Selector */}
        <div className="flex gap-2 flex-wrap mt-4">
          {timeframes.map((tf) => (
            <Button
              key={tf}
              variant={timeframe === tf ? "default" : "outline"}
              size="sm"
              onClick={() => onTimeframeChange?.(tf)}
              className={`text-xs ${
                timeframe === tf 
                  ? "gradient-paisabuddy text-white" 
                  : "border-paisabuddy-primary/20 text-paisabuddy-primary bg-transparent"
              }`}
            >
              {tf}
            </Button>
          ))}
        </div>
      </CardHeader>

      {/* Chart */}
      <CardContent className="pb-4">
        <ChartContainer config={chartConfig} className="h-80 w-full">
          <LineChart
            accessibilityLayer
            data={priceData}
            margin={{
              top: 10,
              left: 20,
              right: 20,
              bottom: 20,
            }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.2} />
            <XAxis
              dataKey="time"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11, fill: '#6B7280' }}
              interval="preserveStartEnd"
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
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11, fill: '#6B7280' }}
              domain={yAxisDomain}
              tickCount={6}
              tickFormatter={(value: number) => `₹${Math.round(value).toLocaleString("en-IN")}`}
            />
            <ChartTooltip
              cursor={{ strokeDasharray: "3 3" }}
              content={
                <ChartTooltipContent
                  indicator="line"
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleString("en-IN", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  }}
                  formatter={(value) => [
                    `₹${Number(value).toLocaleString("en-IN")}`,
                    "Stock Price"
                  ]}
                />
              }
            />
            <Line
              dataKey="price"
              type="monotone"
              stroke="var(--color-price)"
              strokeWidth={3}
              dot={false}
              activeDot={{
                r: 6,
                stroke: "var(--color-price)",
                strokeWidth: 2,
                fill: "white"
              }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <div className="grid grid-cols-2 gap-3">
        <Button className="bg-green-600 text-white hover:bg-green-700">
  Buy
</Button>
<Button className="bg-red-600 text-white hover:bg-red-700">
  Sell
</Button>
      </div>

      {/* Stats Footer */}
      <CardFooter className="pt-4 border-t border-gray-100">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
          <div className="text-center p-3 bg-paisabuddy-lavender/10 rounded-lg">
            <p className="text-sm text-gray-600">High</p>
            <p className="font-semibold text-paisabuddy-primary">₹{Math.max(...prices).toLocaleString("en-IN")}</p>
          </div>
          <div className="text-center p-3 bg-paisabuddy-mint/10 rounded-lg">
            <p className="text-sm text-gray-600">Low</p>
            <p className="font-semibold text-paisabuddy-mint">₹{Math.min(...prices).toLocaleString("en-IN")}</p>
          </div>
          <div className="text-center p-3 bg-paisabuddy-rose/10 rounded-lg">
            <p className="text-sm text-gray-600">Volume</p>
            <p className="font-semibold text-paisabuddy-rose">{(priceData[priceData.length - 1]?.volume || 0).toLocaleString("en-IN")}</p>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <p className="text-sm text-gray-600">Avg Price</p>
            <p className="font-semibold text-orange-600">₹{(prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)}</p>
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}