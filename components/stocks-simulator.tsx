"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { StockItem } from "./stock-item"
import { StockModal } from "./stock-modal"
import { Filter, ArrowUpDown, TrendingUp, BarChart3, Bookmark, Eye } from "lucide-react"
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
  const [watchlistStocks, setWatchlistStocks] = useState<any[]>([])
  const [watchlistLoading, setWatchlistLoading] = useState(false)

  // Log data updates for debugging
  useEffect(() => {
    console.log("StocksSimulator received new data:", data);
  }, [data])

  // Fetch watchlist data
  useEffect(() => {
    const fetchWatchlist = async () => {
      if (!pb.authStore.model?.id) return;
      
      setWatchlistLoading(true);
      try {
        const records = await pb.collection('stock_watchlist').getFullList({
          expand: 'company_id',
          filter: `user_id="${pb.authStore.model.id}"`,
          requestKey: null
        });
        console.log("Watchlist records:", records);
        setWatchlistStocks(records);
      } catch (error) {
        console.error("Error fetching watchlist:", error);
      } finally {
        setWatchlistLoading(false);
      }
    };

    fetchWatchlist();
  }, [])

  // Process the watchlist data to create stock objects for display
  const processedWatchlistStocks = watchlistStocks?.map((watchlistItem: any) => ({
    name: watchlistItem.expand?.company_id?.company_name || 'Unknown Company',
    symbol: watchlistItem.expand?.company_id?.symbol || 'N/A',
    price: Math.random() * 1000 + 100, // Random price for demo
    change: Math.random() * 10 - 5, // Random change for now
    category: watchlistItem.expand?.company_id?.market_cap_category || 'unknown',
    rating: 4,
    companyId: watchlistItem.company_id
  })) || []

  // Process the holdings data to create stock objects for display
  const processedStocks = data?.map((holding: any) => ({
    name: holding.expand?.company_id?.company_name || 'Unknown Company',
    symbol: holding.expand?.company_id?.symbol || 'N/A',
    price: holding.buy_price || 0,
    change: Math.random() * 10 - 5, // Random change for now
    category: holding.expand?.company_id?.market_cap_category || 'unknown',
    rating: 4,
    quantity: holding.quantity,
    totalValue: holding.quantity * holding.buy_price,
    companyId: holding.company_id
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
      {/* <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg lg:text-xl font-semibold">Indian Stocks Simulator</h2>
            <p className="text-sm text-muted-foreground hidden lg:block">Practice trading with virtual money</p>
          </div>
        </div>
      </div> */}

      {/* Portfolio Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
          </div>
          <div>
            <h3 className="text-base lg:text-lg font-medium">My Portfolio</h3>
            <p className="text-xs lg:text-sm text-muted-foreground">Your current stock holdings</p>
          </div>
        </div>

        {/* Desktop Grid Layout */}
        <div className="hidden lg:grid lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {processedStocks.length > 0 ? (
            processedStocks.map((stock, index) => (
              <StockItem 
                key={`portfolio-${stock.symbol}-${index}`} 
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
                key={`portfolio-mobile-${stock.symbol}-${index}`} 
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
      </div>

      {/* Watchlist Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center">
            <Bookmark className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
          </div>
          <div>
            <h3 className="text-base lg:text-lg font-medium">My Watchlist</h3>
            <p className="text-xs lg:text-sm text-muted-foreground">Stocks you're keeping an eye on</p>
          </div>
        </div>

        {watchlistLoading ? (
          <div className="text-center py-4 text-muted-foreground">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
            <p className="text-sm">Loading watchlist...</p>
          </div>
        ) : (
          <>
            {/* Desktop Watchlist Grid */}
            <div className="hidden lg:grid lg:grid-cols-2 xl:grid-cols-4 gap-3">
              {processedWatchlistStocks.length > 0 ? (
                processedWatchlistStocks.slice(0, 4).map((stock, index) => (
                  <StockItem 
                    key={`watchlist-${stock.symbol}-${index}`} 
                    stock={stock} 
                    layout="card" 
                    onStockClick={handleStockClick}
                  />
                ))
              ) : (
                <div className="col-span-full text-center py-6 text-muted-foreground">
                  <Eye className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No stocks in watchlist</p>
                </div>
              )}
            </div>

            {/* Mobile Watchlist List */}
            <div className="lg:hidden">
              {processedWatchlistStocks.length > 0 ? (
                <div className="space-y-2">
                  {processedWatchlistStocks.slice(0, 3).map((stock, index) => (
                    <StockItem 
                      key={`watchlist-mobile-${stock.symbol}-${index}`} 
                      stock={stock} 
                      layout="list" 
                      onStockClick={handleStockClick}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  <Eye className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No stocks in watchlist</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      

      {/* View More Button - Desktop */}
    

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
