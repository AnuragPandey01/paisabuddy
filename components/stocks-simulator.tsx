"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { StockItem } from "./stock-item"
import { StockModal } from "./stock-modal"
import { Filter, ArrowUpDown, TrendingUp, BarChart3 } from "lucide-react"

interface Stock {
  name: string
  symbol: string
  price: number
  change: number
  category: string
  rating: number
}

const mockStocks: Stock[] = [
  { name: "Reliance Industries", symbol: "RELIANCE", price: 2456.8, change: 3.2, category: "Large Cap", rating: 4 },
  { name: "HDFC Bank", symbol: "HDFCBANK", price: 1678.45, change: -1.1, category: "Banking", rating: 5 },
  { name: "Infosys", symbol: "INFY", price: 1834.2, change: 2.8, category: "IT", rating: 4 },
  { name: "TCS", symbol: "TCS", price: 3567.9, change: 1.5, category: "IT", rating: 5 },
  { name: "ITC", symbol: "ITC", price: 456.75, change: -0.8, category: "FMCG", rating: 3 },
]

export function StocksSimulator() {
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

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
        {mockStocks.map((stock, index) => (
          <StockItem 
            key={index} 
            stock={stock} 
            layout="card" 
            onStockClick={handleStockClick}
          />
        ))}
      </div>

      {/* Mobile List Layout */}
      <div className="lg:hidden space-y-3">
        {mockStocks.map((stock, index) => (
          <StockItem 
            key={index} 
            stock={stock} 
            layout="list" 
            onStockClick={handleStockClick}
          />
        ))}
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
      />
    </div>
  )
}
