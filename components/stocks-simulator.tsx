"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { StockItem } from "./stock-item"
import { StockModal } from "./stock-modal"
import { Filter, ArrowUpDown, TrendingUp, BarChart3 } from "lucide-react"
import pb from "@/lib/pb"

interface Stock {
  name: string
  symbol: string
  price: number
  change: number
  category: string
  rating: number
}

interface StocksSimulatorProps {
  data: any[]
  onStockTransaction?: () => void
}

export function StocksSimulator({ data, onStockTransaction }: StocksSimulatorProps) {
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Log data updates for debugging
  useEffect(() => {
    console.log("StocksSimulator received new data:", data);
  }, [data])

  // Process the holdings data to create stock objects for display
  const processedStocks = data?.map((holding: any) => ({
    name: holding.expand?.company_id?.company_name || 'Unknown Company',
    symbol: holding.expand?.company_id?.symbol || 'N/A',
    price: holding.buy_price || 0,
    change: Math.random() * 10 - 5, // Random change for now
    category: holding.expand?.company_id?.market_cap_category || 'unknown',
    rating: 4,
    quantity: holding.quantity,
    totalValue: holding.quantity * holding.buy_price
  })) || []

  const handleStockClick = (stock: Stock) => {
    setSelectedStock(stock)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedStock(null)
  }

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg lg:text-xl font-semibold">Indian Stocks Simulator</h2>
            <p className="text-sm text-muted-foreground hidden lg:block">Practice trading with virtual money</p>
          </div>
        </div>
        <div className="flex gap-2 lg:gap-3">
          <Button variant="outline" size="sm" className="lg:size-default">
            <Filter className="w-4 h-4 mr-1 lg:mr-2" />
            <span className="hidden sm:inline">Filter</span>
          </Button>
          <Button variant="outline" size="sm" className="lg:size-default">
            <ArrowUpDown className="w-4 h-4 mr-1 lg:mr-2" />
            <span className="hidden sm:inline">Sort</span>
          </Button>
        </div>
      </div>

      {/* Desktop Grid Layout */}
      <div className="hidden lg:grid lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {processedStocks.length > 0 ? (
          processedStocks.map((stock, index) => (
            <StockItem 
              key={`${stock.symbol}-${index}`} 
              stock={stock} 
              layout="card" 
              onStockClick={handleStockClick}
            />
          ))
        ) : (
          <div className="col-span-full text-center py-8 text-muted-foreground">
            <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No stocks in your portfolio</p>
            <p className="text-sm">Buy some stocks to see them here</p>
          </div>
        )}
      </div>

      {/* Mobile List Layout */}
      <div className="lg:hidden space-y-3">
        {processedStocks.length > 0 ? (
          processedStocks.map((stock, index) => (
            <StockItem 
              key={`${stock.symbol}-${index}`} 
              stock={stock} 
              layout="list" 
              onStockClick={handleStockClick}
            />
          ))
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No stocks in your portfolio</p>
            <p className="text-sm">Buy some stocks to see them here</p>
          </div>
        )}
      </div>

      {/* View More Button - Desktop */}
      <div className="hidden lg:flex justify-center pt-4">
        <Button variant="outline" className="px-8">
          <TrendingUp className="w-4 h-4 mr-2" />
          View More Stocks
        </Button>
      </div>

      {/* Stock Modal */}
      <StockModal
        stock={selectedStock}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onStockTransaction={onStockTransaction}
      />
    </div>
  )
}
