"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown, Clock, X } from "lucide-react"
import { CartesianGrid, LabelList, Line, LineChart, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import pb from "@/lib/pb"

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
  timeframe?: "1W" | "1M" | "3M" | "1Y"
  onTimeframeChange?: (timeframe: "1W" | "1M" | "3M" | "1Y") => void
  companyId?: string
  onHoldingsUpdate?: () => void
  onStockTransaction?: () => void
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
  timeframe = "1W",
  onTimeframeChange,
  companyId,
  onHoldingsUpdate,
  onStockTransaction,
}: StockGraphProps) {
  const [showBuyForm, setShowBuyForm] = useState(false)
  const [buyFormData, setBuyFormData] = useState({
    price: currentPrice,
    quantity: 1
  })
  const [showSellForm, setShowSellForm] = useState(false)
  const [sellFormData, setSellFormData] = useState({
    price: currentPrice,
    quantity: 1,
    maxQuantity: 0
  })
  const [userHolding, setUserHolding] = useState<any>(null)

  useEffect(() => {
    if (!showBuyForm) {
      setBuyFormData(prev => ({
        ...prev,
        price: currentPrice
      }))
    }
    if (!showSellForm) {
      setSellFormData(prev => ({
        ...prev,
        price: currentPrice
      }))
    }
  }, [currentPrice, showBuyForm, showSellForm])

  // Function to fetch user holdings for the current stock
  const fetchUserHolding = async () => {
    if (!companyId) return null
    
    try {
      const existingRecords = await pb.collection('user_stocks_holding').getList(1, 1, {
        filter: `user_id = "${pb.authStore.model?.id}" && company_id = "${companyId}"`, requestKey: null
      })
      
      if (existingRecords.items.length > 0) {
        return existingRecords.items[0]
      }
      return null
    } catch (error) {
      console.error('Error fetching user holdings:', error)
      return null
    }
  }

  const handleBuyClick = () => {
    setBuyFormData({
      price: currentPrice,
      quantity: 1
    })
    setShowBuyForm(true)
  }

  const handleSellClick = async () => {
    // First check if user has any holdings of this stock
    const holding = await fetchUserHolding()
    
    if (!holding || holding.quantity <= 0) {
      alert('You do not own any shares of this stock to sell')
      return
    }
    
    setUserHolding(holding)
    setSellFormData({
      price: currentPrice,
      quantity: 1,
      maxQuantity: holding.quantity
    })
    setShowSellForm(true)
  }

  const handleBuyFormChange = (field: string, value: string | number) => {
    setBuyFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSellFormChange = (field: string, value: string | number) => {
    setSellFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSellSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Form validation
    if (sellFormData.quantity <= 0) {
      alert('Please enter a valid quantity greater than 0')
      return
    }
    
    if (sellFormData.quantity > sellFormData.maxQuantity) {
      alert(`You can only sell up to ${sellFormData.maxQuantity} shares`)
      return
    }
    
    try {
      if (!userHolding) {
        alert('No holdings found to sell')
        return
      }
      
      const newQuantity = userHolding.quantity - sellFormData.quantity
      
      if (newQuantity === 0) {
        // Delete the record if selling all shares
        await pb.collection('user_stocks_holding').delete(userHolding.id)
        console.log('Deleted holding record - sold all shares')
      } else {
        // Update the record with new quantity
        const data = {
          company_id: companyId || "RELATION_RECORD_ID",
          buy_price: userHolding.buy_price, // Keep original buy price
          sell_price: sellFormData.price, // Record sell price for this transaction
          buy_date: userHolding.buy_date, // Keep original buy date
          sell_date: new Date().toISOString(), // Set sell date
          quantity: newQuantity, // Reduce quantity
          user_id: pb.authStore.model?.id || "RELATION_RECORD_ID"
        }
        
        await pb.collection('user_stocks_holding').update(userHolding.id, data)
        console.log('Updated holding record - partial sell')
      }
      
      console.log('Sell order processed successfully')
      
      setShowSellForm(false)
      setSellFormData({
        price: currentPrice,
        quantity: 1,
        maxQuantity: 0
      })
      setUserHolding(null)
      
      // Trigger holdings refresh in parent component
      if (onHoldingsUpdate) {
        onHoldingsUpdate()
      }

      // Trigger main page data refresh
      if (onStockTransaction) {
        onStockTransaction()
      }
      
    } catch (error) {
      console.error('Error processing sell order:', error)
      alert('Error processing sell order. Please try again.')
    }
  }

  const handleBuySubmit = async (e: React.FormEvent) => {
    
    // Form validation
    if (buyFormData.quantity <= 0) {
      alert('Please enter a valid quantity greater than 0')
      return
    }
    
    try {
      // First, try to find existing record for this user and company
      const existingRecords = await pb.collection('user_stocks_holding').getList(1, 1, {
        filter: `user_id = "${pb.authStore.model?.id}" && company_id = "${companyId}"`, requestKey: null
      });
      
      let record;
      if (existingRecords.items.length > 0) {
        // Update existing record - ADD to existing quantity and calculate weighted average price
        const existingRecord = existingRecords.items[0];
        const existingQuantity = existingRecord.quantity || 0;
        const existingBuyPrice = existingRecord.buy_price || 0;
        
        // Calculate new totals
        const newQuantity = existingQuantity + buyFormData.quantity;
        const existingInvestment = existingQuantity * existingBuyPrice;
        const newInvestment = buyFormData.quantity * buyFormData.price;
        const totalInvestment = existingInvestment + newInvestment;
        
        // Calculate weighted average buy price
        const weightedAverageBuyPrice = totalInvestment / newQuantity;
        
        const data = {
          company_id: companyId || "RELATION_RECORD_ID",
          buy_price: weightedAverageBuyPrice, // Weighted average of all purchases
          sell_price: null,
          buy_date: new Date().toISOString(), // Update to latest purchase date
          sell_date: null,
          quantity: newQuantity, // Add to existing quantity
          user_id: pb.authStore.model?.id || "RELATION_RECORD_ID"
        }
        
        const recordId = existingRecord.id;
        
        record = await pb.collection('user_stocks_holding').update(recordId, data);
      } else {
        // Create new record if none exists
        const data = {
          company_id: companyId || "RELATION_RECORD_ID",
          buy_price: buyFormData.price,
          sell_price: null,
          buy_date: new Date().toISOString(),
          sell_date: null,
          quantity: buyFormData.quantity,
          user_id: pb.authStore.model?.id || "RELATION_RECORD_ID"
        }
        
        console.log('Creating new record for first-time purchase');
        record = await pb.collection('user_stocks_holding').create(data);
      }
      
      console.log('Buy order processed:', record);
      
      setShowBuyForm(false)
      setBuyFormData({
        price: currentPrice,
        quantity: 1
      })
      
      // Trigger holdings refresh in parent component
      if (onHoldingsUpdate) {
        onHoldingsUpdate();
      }

      // Trigger main page data refresh
      if (onStockTransaction) {
        onStockTransaction();
      }
      
    } catch (error) {
      console.error('Error processing buy order:', error)
    }
  }

  const timeframes = ["1W", "1M", "3M", "1Y"] as const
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
                return new Date(value).toLocaleDateString("en-IN", {
                    month: "short",
                    day: "numeric",
                  })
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
        <Button 
          className="bg-green-600 text-white hover:bg-green-700"
          onClick={handleBuyClick}
        >
          Buy
        </Button>
        <Button 
          className="bg-red-600 text-white hover:bg-red-700"
          onClick={handleSellClick}
        >
          Sell
        </Button>
      </div>

      {/* Buy Form Modal */}
      {showBuyForm && (
        <div className="mt-6 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-green-800">Buy {stockSymbol}</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowBuyForm(false)}
              className="text-green-600 hover:text-green-800"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="buy-price" className="text-sm font-medium text-green-700">
                  Buy Price (₹)
                </Label>
                <Input
                  id="buy-price"
                  type="number"
                  step="0.01"
                  value={buyFormData.price}
                  readOnly
                  className="border-green-300 bg-gray-50 cursor-not-allowed"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="buy-quantity" className="text-sm font-medium text-green-700">
                  Quantity
                </Label>
                <Input
                  id="buy-quantity"
                  type="number"
                  min="1"
                  value={buyFormData.quantity}
                  onChange={(e) => handleBuyFormChange('quantity', parseInt(e.target.value) || 1)}
                  className="border-green-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>
            </div>
            
            <div className="bg-white/50 p-4 rounded-lg">
              <div className="flex justify-between items-center text-sm text-green-700">
                <span>Total Amount:</span>
                <span className="font-semibold text-lg">
                  ₹{(buyFormData.price * buyFormData.quantity).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
            
            <div className="flex gap-3 pt-2">
              <Button
                onClick={handleBuySubmit}
                type="submit"
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                Confirm Buy Order
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowBuyForm(false)}
                className="border-green-300 text-green-700 hover:bg-green-50"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Sell Form Modal */}
      {showSellForm && userHolding && (
        <div className="mt-6 p-6 bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 rounded-lg">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-red-800">Sell {stockSymbol}</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSellForm(false)}
              className="text-red-600 hover:text-red-800"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <form onSubmit={handleSellSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sell-price" className="text-sm font-medium text-red-700">
                  Sell Price (₹)
                </Label>
                <Input
                  id="sell-price"
                  type="number"
                  step="0.01"
                  value={sellFormData.price}
                  readOnly
                  className="border-red-300 bg-gray-50 cursor-not-allowed"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="sell-quantity" className="text-sm font-medium text-red-700">
                  Quantity (Max: {sellFormData.maxQuantity})
                </Label>
                <Input
                  id="sell-quantity"
                  type="number"
                  min="1"
                  max={sellFormData.maxQuantity}
                  value={sellFormData.quantity}
                  onChange={(e) => handleSellFormChange('quantity', parseInt(e.target.value) || 1)}
                  className="border-red-300 focus:border-red-500 focus:ring-red-500"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-red-700">Available Shares</Label>
                <div className="p-2 bg-red-100 rounded border border-red-200">
                  <p className="text-sm font-semibold text-red-800">{userHolding.quantity} shares</p>
                  <p className="text-xs text-red-600">Bought at ₹{userHolding.buy_price.toLocaleString("en-IN")}</p>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/50 p-4 rounded-lg">
                <div className="flex justify-between items-center text-sm text-red-700">
                  <span>Total Sale Amount:</span>
                  <span className="font-semibold text-lg">
                    ₹{(sellFormData.price * sellFormData.quantity).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
              
              <div className="bg-white/50 p-4 rounded-lg">
                <div className="flex justify-between items-center text-sm text-red-700">
                  <span>P&L per Share:</span>
                  <span className={`font-semibold text-lg ${
                    (sellFormData.price - userHolding.buy_price) >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {(sellFormData.price - userHolding.buy_price) >= 0 ? '+' : ''}
                    ₹{(sellFormData.price - userHolding.buy_price).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                Confirm Sell Order
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowSellForm(false)}
                className="border-red-300 text-red-700 hover:bg-red-50"
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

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