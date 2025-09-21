"use client"

import { useEffect, useState } from "react"
import { AppHeader } from "@/components/app-header"
import { TabNavigation } from "@/components/tab-navigation"
import { PortfolioOverview } from "@/components/portfolio-overview"
// import { DailyChallenge } from "@/components/daily-challenge"
// import { LearningTools } from "@/components/learning-tools"
import { StocksSimulator } from "@/components/stocks-simulator"
import { StockModal } from "@/components/stock-modal"
import { QuickActions } from "@/components/quick-actions"
// import { BottomNavigation } from "@/components/bottom-navigation"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  TrendingUp,
  Filter,
  Search,
} from "lucide-react"
import Sip from "@/components/sip"
import pb from "@/lib/pb"

interface Stock {
  symbol: string
  name: string
  price: number
  change: number
  category: string
  rating: number
}

interface CompanyData {
  id: string
  collectionId: string
  collectionName: string
  company_name: string
  created: string
  dividend_yield_percent: number
  isin_code: string
  market_cap_category: string
  market_cap_inr_crore: number
  pe_ratio: number
  symbol: string
  updated: string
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

export default function PaisabuddyApp() {
  const [activeTab, setActiveTab] = useState("explore")
  const [portfolioValue] = useState(485750)
  const [dayChange] = useState(2.34)
  const [totalReturns] = useState(8.67)
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null)
  const [selectedStockHistory, setSelectedStockHistory] = useState<CompanyHistory[]>([])
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null)
  const [isStockModalOpen, setIsStockModalOpen] = useState(false)
  const [trendingStocks, setTrendingStocks] = useState<CompanyData[]>([])
  const [stockPrices, setStockPrices] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<CompanyData[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [selectedSearchIndex, setSelectedSearchIndex] = useState(-1)
  const [stockData, setStockData] = useState<any[]>([])

  // Debounced search function
  const debouncedSearch = async (query: string) => {
    if (query.trim() === "") {
      setSearchResults([])
      setShowSearchResults(false)
      return
    }

    setSearchLoading(true)
    setShowSearchResults(true)

    try {
      const resultList = await pb.collection('Company').getList(1, 50, {
        filter: `company_name ~ "${query}" || symbol ~ "${query}"`,
      })
      const companies = resultList.items as CompanyData[]
      setSearchResults(companies)
    } catch (error) {
      console.error('Error searching stocks:', error)
      setSearchResults([])
    } finally {
      setSearchLoading(false)
    }
  }

  // Search debounce effect
  useEffect(() => {
    const timer = setTimeout(() => {
      debouncedSearch(searchQuery)
    }, 300) // 300ms debounce

    return () => clearTimeout(timer)
  }, [searchQuery])

  // Reset selected index when search results change
  useEffect(() => {
    setSelectedSearchIndex(-1)
  }, [searchResults])

  // Handle keyboard navigation
  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (!showSearchResults || searchResults.length === 0) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedSearchIndex(prev => 
          prev < searchResults.length - 1 ? prev + 1 : 0
        )
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedSearchIndex(prev => 
          prev > 0 ? prev - 1 : searchResults.length - 1
        )
        break
      case 'Enter':
        e.preventDefault()
        if (selectedSearchIndex >= 0 && selectedSearchIndex < searchResults.length) {
          handleStockClick(searchResults[selectedSearchIndex])
        }
        break
      case 'Escape':
        setShowSearchResults(false)
        setSelectedSearchIndex(-1)
        break
    }
  }

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      const searchContainer = document.querySelector('[data-search-container]')
      if (searchContainer && !searchContainer.contains(target)) {
        setShowSearchResults(false)
        setSelectedSearchIndex(-1)
      }
    }

    if (showSearchResults) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showSearchResults])

  // Function to refetch user holdings data
  const refetchUserHoldings = async () => {
    try {
      console.log("Refetching user stock holdings data");
      const resultList = await pb.collection('user_stocks_holding').getList(1, 50, {expand: "company_id", requestKey: null});
      console.log("Refetched user stock holding records:", resultList.items);
      setStockData(resultList.items);
    } catch (error) {
      console.error("Error refetching user stock holding:", error);
    }
  }

  // Function to trigger refetch of stock data (call this after buying/selling stocks)
  const triggerStockDataRefetch = () => {
    console.log("triggerStockDataRefetch called, refetching holdings...");
    refetchUserHoldings();
  }

  // Function to fetch company history data
  const fetchCompanyHistory = async (companyId: string): Promise<CompanyHistory[]> => {
    try {
      const resultList = await pb.collection('Company_History').getList(1, 90, {
        filter: `company_id = "${companyId}"`,
        sort: '-date',
        requestKey: null
      });
      return resultList.items as CompanyHistory[];
    } catch (error) {
      console.error('Error fetching company history:', error);
      return [];
    }
  }

  // Initial load of user holdings data
  useEffect(() => {
    refetchUserHoldings();
  }, [])

  const handleStockClick = async (stockData: CompanyData) => {
    try {
      // Close search results when stock is clicked
      setShowSearchResults(false)
      
      // Fetch 90 days of company history data
      const companyHistory = await fetchCompanyHistory(stockData.id);
      
      // Use stored price or get from history
      let openPrice = stockPrices[stockData.id];
      if (!openPrice && companyHistory.length > 0) {
        openPrice = companyHistory[0].open;
      } else if (!openPrice) {
        openPrice = Math.floor(Math.random() * 2000) + 500;
      }
      
      const stock: Stock = {
        symbol: stockData.symbol,
        name: stockData.company_name,
        price: openPrice,
        change: (Math.random() * 10 - 5),
        category: stockData.market_cap_category,
        rating: Math.floor(Math.random() * 2) + 4,
      }
      
      setSelectedStock(stock)
      setSelectedStockHistory(companyHistory)
      setSelectedCompanyId(stockData.id)
      setIsStockModalOpen(true)
    } catch (error) {
      console.error('Error handling stock click:', error);
      setShowSearchResults(false)
      const stock: Stock = {
        symbol: stockData.symbol,
        name: stockData.company_name,
        price: Math.floor(Math.random() * 2000) + 500,
        change: (Math.random() * 10 - 5),
        category: stockData.market_cap_category,
        rating: Math.floor(Math.random() * 2) + 4,
      }
      setSelectedStock(stock)
      setSelectedStockHistory([])
      setSelectedCompanyId(stockData.id)
      setIsStockModalOpen(true)
    }
  }

  useEffect(() => {
    async function getData() {
      try {
        setLoading(true)
        const records = await pb.collection('Company').getList(1, 10, {requestKey: null});
        const companies = records.items as CompanyData[];
        
        // Fetch history for each company and store prices
        const priceMap: Record<string, number> = {};
        
        for (const company of companies) {
          const history = await fetchCompanyHistory(company.id);
          if (history.length > 0) {
            // Use the most recent open price
            priceMap[company.id] = history[0].open;
          } else {
            // Fallback to random price if no history available
            priceMap[company.id] = Math.floor(Math.random() * 2000) + 500;
          }
        }
        
        setTrendingStocks(companies);
        setStockPrices(priceMap);
      } catch (error) {
        console.error('Error fetching company records:', error)
      } finally {
        setLoading(false)
      }
    } 
    getData()
  }, [])

  const handleCloseStockModal = () => {
    setIsStockModalOpen(false)
    setSelectedStock(null)
    setSelectedStockHistory([])
    setSelectedCompanyId(null)
  }

  const categories = [
    { name: "Large Cap", count: "150+ stocks", color: "bg-emerald-500" },
    { name: "Mid Cap", count: "200+ stocks", color: "bg-blue-500" },
    { name: "Small Cap", count: "300+ stocks", color: "bg-purple-500" },
    { name: "Sectoral", count: "50+ sectors", color: "bg-orange-500" },
  ]

  const renderTabContent = () => {
    switch (activeTab) {
      case "explore":
        return (
          <div className="space-y-6 lg:space-y-8">
            {/* Search and Filter */}
            <div className="flex gap-3 lg:gap-4 max-w-2xl lg:max-w-4xl relative" data-search-container>
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search stocks, sectors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  onFocus={() => {
                    if (searchQuery.trim() && searchResults.length > 0) {
                      setShowSearchResults(true)
                    }
                  }}
                  className="w-full pl-10 pr-4 py-3 lg:py-4 bg-card border border-border rounded-xl text-sm lg:text-base focus:outline-none focus:ring-2 focus:ring-primary/20"
                  role="combobox"
                  aria-expanded={showSearchResults}
                  aria-haspopup="listbox"
                  aria-activedescendant={selectedSearchIndex >= 0 ? `search-result-${selectedSearchIndex}` : undefined}
                />
                
                {/* Search Results Dropdown */}
                {showSearchResults && (
                  <div 
                    className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-lg max-h-80 overflow-y-auto z-50"
                    role="listbox"
                  >
                    {searchLoading ? (
                      <div className="p-4 text-center text-muted-foreground">
                        <Search className="w-5 h-5 animate-spin mx-auto mb-2" />
                        Searching...
                      </div>
                    ) : searchResults.length > 0 ? (
                      <div className="py-2">
                        {searchResults.map((stock, index) => (
                          <div
                            key={stock.id}
                            id={`search-result-${index}`}
                            onClick={() => handleStockClick(stock)}
                            className={`px-4 py-3 hover:bg-muted cursor-pointer transition-colors flex items-center justify-between ${
                              index === selectedSearchIndex ? 'bg-muted' : ''
                            }`}
                            role="option"
                            aria-selected={index === selectedSearchIndex}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center">
                                <span className="text-xs font-bold text-white">{stock.symbol.slice(0, 2)}</span>
                              </div>
                              <div>
                                <h3 className="font-medium text-foreground">{stock.symbol}</h3>
                                <p className="text-sm text-muted-foreground truncate max-w-[200px]">{stock.company_name}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge variant="secondary" className="text-xs capitalize">
                                {stock.market_cap_category}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : searchQuery.trim() && !searchLoading ? (
                      <div className="p-4 text-center text-muted-foreground">
                        No stocks found for "{searchQuery}"
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
              <button className="p-3 lg:p-4 bg-card border border-border rounded-xl hover:bg-muted transition-colors">
                <Filter className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Desktop Layout */}
            <div className="hidden lg:grid lg:grid-cols-4 gap-6 xl:gap-8">
              {/* Left Column - Categories */}
              <div className="lg:col-span-1 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-foreground">Market Categories</h2>
                </div>
                <div className="space-y-4">
                  {categories.map((category) => (
                    <Card key={category.name} className="p-4 bg-gradient-to-br from-card to-card/50 border-border/50 hover:shadow-lg transition-all cursor-pointer group">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 ${category.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                          <TrendingUp className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground text-sm">{category.name}</h3>
                          <p className="text-xs text-muted-foreground">{category.count}</p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Right Column - Trending Stocks */}
              <div className="lg:col-span-3 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-foreground">Trending Today</h2>
                  <Badge variant="secondary" className="bg-primary/10 text-primary px-3 py-1">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Hot Picks
                  </Badge>
                </div>
                <div className="grid gap-4">
                  {loading ? (
                    // Loading skeleton
                    Array.from({ length: 5 }).map((_, index) => (
                      <Card key={index} className="p-6 bg-gradient-to-r from-card to-card/80 border-border/50">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-gray-200 rounded-xl animate-pulse"></div>
                            <div>
                              <div className="h-5 bg-gray-200 rounded animate-pulse mb-2 w-24"></div>
                              <div className="h-4 bg-gray-200 rounded animate-pulse w-32"></div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="h-6 bg-gray-200 rounded animate-pulse mb-2 w-20"></div>
                            <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
                          </div>
                        </div>
                      </Card>
                    ))
                  ) : (
                    trendingStocks.map((stock) => {
                      const actualPrice = stockPrices[stock.id] || Math.floor(Math.random() * 2000) + 500;
                      const randomChange = (Math.random() * 10 - 5).toFixed(2);
                      const isPositive = parseFloat(randomChange) >= 0;
                      
                      return (
                        <Card 
                          key={stock.id} 
                          className="p-6 bg-gradient-to-r from-card to-card/80 border-border/50 hover:shadow-lg transition-all cursor-pointer"
                          onClick={() => handleStockClick(stock)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-14 h-14 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center">
                                <span className="text-sm font-bold text-white">{stock.symbol.slice(0, 3)}</span>
                              </div>
                              <div>
                                <h3 className="font-semibold text-foreground text-lg">{stock.symbol}</h3>
                                <p className="text-muted-foreground text-sm truncate max-w-[200px]">{stock.company_name}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="secondary" className="text-xs capitalize">
                                    {stock.market_cap_category}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">
                                    PE: {stock.pe_ratio}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-foreground text-xl">₹{actualPrice.toLocaleString()}</p>
                              <p className={`text-sm flex items-center gap-1 justify-end ${isPositive ? "text-emerald-500" : "text-red-500"}`}>
                                {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingUp className="w-4 h-4 rotate-180" />}
                                {isPositive ? '+' : ''}{randomChange}%
                              </p>
                              <div className="text-xs text-muted-foreground mt-1">
                                Div Yield: {stock.dividend_yield_percent}%
                              </div>
                            </div>
                          </div>
                        </Card>
                      )
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Mobile Layout */}
            <div className="lg:hidden space-y-8">
              {/* Market Categories */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-foreground">Market Categories</h2>
                  <Badge variant="outline" className="text-xs">
                    4 Categories
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {categories.map((category) => (
                    <Card key={category.name} className="p-4 bg-gradient-to-br from-card to-card/50 border-border/50 hover:shadow-md transition-all cursor-pointer group">
                      <div className="flex flex-col items-center text-center space-y-3">
                        <div className={`w-12 h-12 ${category.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                          <TrendingUp className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground text-sm">{category.name}</h3>
                          <p className="text-xs text-muted-foreground mt-1">{category.count}</p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Trending Stocks */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-foreground">Trending Today</h2>
                  <Badge variant="secondary" className="bg-primary/10 text-primary text-xs">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Hot
                  </Badge>
                </div>
                <div className="space-y-3">
                  {loading ? (
                    // Loading skeleton for mobile
                    Array.from({ length: 5 }).map((_, index) => (
                      <Card key={index} className="p-4 bg-gradient-to-r from-card to-card/80 border-border/50">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                            <div className="flex-1">
                              <div className="h-4 bg-gray-200 rounded animate-pulse mb-2 w-16"></div>
                              <div className="h-3 bg-gray-200 rounded animate-pulse w-24"></div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="h-4 bg-gray-200 rounded animate-pulse mb-1 w-16"></div>
                            <div className="h-3 bg-gray-200 rounded animate-pulse w-12"></div>
                          </div>
                        </div>
                      </Card>
                    ))
                  ) : (
                    trendingStocks.map((stock) => {
                      const actualPrice = stockPrices[stock.id] || Math.floor(Math.random() * 2000) + 500;
                      const randomChange = (Math.random() * 10 - 5).toFixed(2);
                      const isPositive = parseFloat(randomChange) >= 0;
                      
                      return (
                        <Card 
                          key={stock.id} 
                          className="p-4 bg-gradient-to-r from-card to-card/80 border-border/50 cursor-pointer hover:shadow-md transition-all active:scale-[0.98]"
                          onClick={() => handleStockClick(stock)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center flex-shrink-0">
                                <span className="text-xs font-bold text-white">{stock.symbol.slice(0, 2)}</span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-foreground text-sm">{stock.symbol}</h3>
                                <p className="text-xs text-muted-foreground truncate">{stock.company_name}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="secondary" className="text-xs capitalize">
                                    {stock.market_cap_category}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0 ml-2">
                              <p className="font-semibold text-foreground text-sm">₹{actualPrice.toLocaleString()}</p>
                              <p className={`text-xs flex items-center gap-1 justify-end ${isPositive ? "text-emerald-500" : "text-red-500"}`}>
                                {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingUp className="w-3 h-3 rotate-180" />}
                                {isPositive ? '+' : ''}{randomChange}%
                              </p>
                              <p className="text-xs text-muted-foreground">
                                PE: {stock.pe_ratio}
                              </p>
                            </div>
                          </div>
                        </Card>
                      )
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )

      case "sips":
        return (
          <Sip />
        )

      default:
        return (
          <div className="space-y-6 lg:space-y-8">
            {/* Desktop Portfolio Layout */}
            <div className="hidden lg:grid lg:grid-cols-2 gap-8">
              {/* Left Column - Portfolio Overview */}
              <div className="lg:col-span-2 space-y-6">
                <PortfolioOverview data={stockData} portfolioValue={portfolioValue} dayChange={dayChange} totalReturns={totalReturns} />
                <StocksSimulator data={stockData} onStockTransaction={triggerStockDataRefetch} />
              </div>
              
              {/* Right Column - Quick Actions */}
              <div>
                {/* <QuickActions /> */}
              </div>
            </div>

            {/* Mobile Portfolio Layout */}
            <div className="lg:hidden space-y-6">
              <PortfolioOverview data={stockData} portfolioValue={portfolioValue} dayChange={dayChange} totalReturns={totalReturns} />
              <StocksSimulator data={stockData} onStockTransaction={triggerStockDataRefetch} />
              {/* <QuickActions /> */}
            </div>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* <AppHeader /> */}
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="p-4 lg:p-6 xl:p-8 max-w-7xl mx-auto">
        {renderTabContent()}
      </main>

      {/* Stock Modal */}
      <StockModal
        stock={selectedStock}
        isOpen={isStockModalOpen}
        onClose={handleCloseStockModal}
        companyHistory={selectedStockHistory}
        companyId={selectedCompanyId}
        onStockTransaction={triggerStockDataRefetch}
      />
    </div>
  )
}
