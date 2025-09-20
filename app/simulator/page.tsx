"use client"

import { useState } from "react"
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
  Calendar,
  Plus,
  Pause,
  Play,
  BookOpen,
  Trophy,
  Target,
  Clock,
  Star,
} from "lucide-react"
import Sip from "@/components/sip"

interface Stock {
  symbol: string
  name: string
  price: number
  change: number
  category: string
  rating: number
}

export default function PaisabuddyApp() {
  const [activeTab, setActiveTab] = useState("explore")
  const [portfolioValue] = useState(485750)
  const [dayChange] = useState(2.34)
  const [totalReturns] = useState(8.67)
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null)
  const [isStockModalOpen, setIsStockModalOpen] = useState(false)

  const handleStockClick = (stockData: any) => {
    const stock: Stock = {
      symbol: stockData.symbol,
      name: stockData.name,
      price: parseFloat(stockData.price.replace('₹', '').replace(',', '')),
      change: parseFloat(stockData.change.replace('%', '').replace('+', '')),
      category: "Large Cap", // Default category
      rating: 4, // Default rating
    }
    setSelectedStock(stock)
    setIsStockModalOpen(true)
  }

  const handleCloseStockModal = () => {
    setIsStockModalOpen(false)
    setSelectedStock(null)
  }

  const trendingStocks = [
    { symbol: "RELIANCE", name: "Reliance Industries", price: "₹2,847", change: "+2.4%", trend: "up" },
    { symbol: "TCS", name: "Tata Consultancy Services", price: "₹4,123", change: "+1.8%", trend: "up" },
    { symbol: "HDFCBANK", name: "HDFC Bank", price: "₹1,654", change: "-0.5%", trend: "down" },
    { symbol: "INFY", name: "Infosys", price: "₹1,789", change: "+3.2%", trend: "up" },
    { symbol: "ICICIBANK", name: "ICICI Bank", price: "₹1,234", change: "+1.1%", trend: "up" },
  ]

  const categories = [
    { name: "Large Cap", count: "150+ stocks", color: "bg-emerald-500" },
    { name: "Mid Cap", count: "200+ stocks", color: "bg-blue-500" },
    { name: "Small Cap", count: "300+ stocks", color: "bg-purple-500" },
    { name: "Sectoral", count: "50+ sectors", color: "bg-orange-500" },
  ]

  const activeSIPs = [
    {
      name: "Reliance Growth SIP",
      amount: "₹5,000",
      frequency: "Monthly",
      nextDate: "25 Sep",
      returns: "+12.4%",
      status: "active",
    },
    {
      name: "Tech Sector SIP",
      amount: "₹3,000",
      frequency: "Monthly",
      nextDate: "28 Sep",
      returns: "+8.7%",
      status: "active",
    },
    {
      name: "Banking Index SIP",
      amount: "₹2,500",
      frequency: "Weekly",
      nextDate: "22 Sep",
      returns: "+15.2%",
      status: "paused",
    },
  ]

  const sipSuggestions = [
    { name: "Diversified Equity", risk: "Moderate", minAmount: "₹500", expectedReturn: "12-15%" },
    { name: "Large Cap Stable", risk: "Low", minAmount: "₹1,000", expectedReturn: "10-12%" },
    { name: "Small Cap Growth", risk: "High", minAmount: "₹2,000", expectedReturn: "15-20%" },
  ]

  const learningPaths = [
    {
      title: "Stock Market Basics",
      progress: 75,
      lessons: 8,
      duration: "2 hours",
      level: "Beginner",
      xp: 150,
    },
    {
      title: "Technical Analysis",
      progress: 30,
      lessons: 12,
      duration: "4 hours",
      level: "Intermediate",
      xp: 300,
    },
    {
      title: "Portfolio Management",
      progress: 0,
      lessons: 10,
      duration: "3 hours",
      level: "Advanced",
      xp: 250,
    },
  ]

  const achievements = [
    { name: "First Trade", icon: "🎯", unlocked: true },
    { name: "Week Streak", icon: "🔥", unlocked: true },
    { name: "Quiz Master", icon: "🧠", unlocked: false },
    { name: "Portfolio Pro", icon: "💼", unlocked: false },
  ]

  const renderTabContent = () => {
    switch (activeTab) {
      case "explore":
        return (
          <div className="space-y-6 lg:space-y-8">
            {/* Search and Filter */}
            <div className="flex gap-3 lg:gap-4 max-w-2xl lg:max-w-4xl">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search stocks, sectors..."
                  className="w-full pl-10 pr-4 py-3 lg:py-4 bg-card border border-border rounded-xl text-sm lg:text-base focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <button className="p-3 lg:p-4 bg-card border border-border rounded-xl hover:bg-muted transition-colors">
                <Filter className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Desktop Layout */}
            <div className="hidden lg:grid lg:grid-cols-3 gap-8">
              {/* Left Column - Categories */}
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-foreground">Market Categories</h2>
                <div className="space-y-4">
                  {categories.map((category) => (
                    <Card key={category.name} className="p-6 bg-gradient-to-br from-card to-card/50 border-border/50 hover:shadow-lg transition-all cursor-pointer">
                      <div className={`w-12 h-12 ${category.color} rounded-lg mb-4 flex items-center justify-center`}>
                        <TrendingUp className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="font-semibold text-foreground text-lg">{category.name}</h3>
                      <p className="text-muted-foreground">{category.count}</p>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Right Column - Trending Stocks */}
              <div className="col-span-2 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-foreground">Trending Today</h2>
                  <Badge variant="secondary" className="bg-primary/10 text-primary px-3 py-1">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Hot Picks
                  </Badge>
                </div>
                <div className="grid gap-4">
                  {trendingStocks.map((stock) => (
                    <Card 
                      key={stock.symbol} 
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
                            <p className="text-muted-foreground">{stock.name}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-foreground text-xl">{stock.price}</p>
                          <p className={`text-sm flex items-center gap-1 justify-end ${stock.trend === "up" ? "text-emerald-500" : "text-red-500"}`}>
                            {stock.trend === "up" ? <TrendingUp className="w-4 h-4" /> : <TrendingUp className="w-4 h-4 rotate-180" />}
                            {stock.change}
                          </p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </div>

            {/* Mobile Layout */}
            <div className="lg:hidden space-y-6">
              {/* Market Categories */}
              <div>
                <h2 className="text-lg font-semibold mb-4 text-foreground">Market Categories</h2>
                <div className="grid grid-cols-2 gap-3">
                  {categories.map((category) => (
                    <Card key={category.name} className="p-4 bg-gradient-to-br from-card to-card/50 border-border/50">
                      <div className={`w-10 h-10 ${category.color} rounded-lg mb-3 flex items-center justify-center`}>
                        <TrendingUp className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-medium text-foreground">{category.name}</h3>
                      <p className="text-sm text-muted-foreground">{category.count}</p>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Trending Stocks */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-foreground">Trending Today</h2>
                  <Badge variant="secondary" className="bg-primary/10 text-primary">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Hot
                  </Badge>
                </div>
                <div className="space-y-3">
                  {trendingStocks.map((stock) => (
                    <Card 
                      key={stock.symbol} 
                      className="p-4 bg-gradient-to-r from-card to-card/80 border-border/50 cursor-pointer hover:shadow-md transition-all"
                      onClick={() => handleStockClick(stock)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center">
                            <span className="text-xs font-bold text-white">{stock.symbol.slice(0, 2)}</span>
                          </div>
                          <div>
                            <h3 className="font-medium text-foreground">{stock.symbol}</h3>
                            <p className="text-sm text-muted-foreground">{stock.name}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-foreground">{stock.price}</p>
                          <p className={`text-sm ${stock.trend === "up" ? "text-emerald-500" : "text-red-500"}`}>
                            {stock.change}
                          </p>
                        </div>
                      </div>
                    </Card>
                  ))}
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
                <PortfolioOverview portfolioValue={portfolioValue} dayChange={dayChange} totalReturns={totalReturns} />
                <StocksSimulator />
              </div>
              
              {/* Right Column - Quick Actions */}
              <div>
                {/* <QuickActions /> */}
              </div>
            </div>

            {/* Mobile Portfolio Layout */}
            <div className="lg:hidden space-y-6">
              <PortfolioOverview portfolioValue={portfolioValue} dayChange={dayChange} totalReturns={totalReturns} />
              <StocksSimulator />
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
      />
    </div>
  )
}
