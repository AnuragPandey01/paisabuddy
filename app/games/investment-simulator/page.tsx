"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  PiggyBank, 
  FileText, 
  Building,
  BarChart3,
  Zap,
  Wheat,
  Coins,
  Home,
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  Trophy,
  Clock,
  Target
} from "lucide-react"
import Link from "next/link"

interface Investment {
  id: string
  name: string
  icon: string
  description: string
  riskLevel: "Low" | "Medium" | "High"
  unlockYear: number
  currentPrice: number
  basePrice: number
  holdings: number
  totalValue: number
  performance: number
  color: string
}

interface LifeEvent {
  id: string
  title: string
  description: string
  cost: number
  icon: string
}

interface GameState {
  cash: number
  totalNetWorth: number
  currentYear: number
  gameTime: number // in seconds
  isPlaying: boolean
  gameEnded: boolean
  investments: Investment[]
  computerNetWorth: number
  lastCashInjection: number
  lifeEvents: LifeEvent[]
  currentLifeEvent: LifeEvent | null
}

const GAME_DURATION = 600 // 10 minutes in seconds
const CASH_INJECTION_INTERVAL = 15 // 15 seconds = 6 months
const CASH_INJECTION_AMOUNT = 4000

const initialInvestments: Investment[] = [
  {
    id: "savings",
    name: "Savings Account",
    icon: "🏦",
    description: "Very safe, low returns",
    riskLevel: "Low",
    unlockYear: 0,
    currentPrice: 1.0,
    basePrice: 1.0,
    holdings: 0,
    totalValue: 0,
    performance: 0,
    color: "bg-green-100 border-green-300"
  },
  {
    id: "cd",
    name: "Certificate of Deposit",
    icon: "📋",
    description: "Fixed-term, better than savings",
    riskLevel: "Low",
    unlockYear: 2,
    currentPrice: 1.0,
    basePrice: 1.0,
    holdings: 0,
    totalValue: 0,
    performance: 0,
    color: "bg-blue-100 border-blue-300"
  },
  {
    id: "bonds",
    name: "Government Bonds",
    icon: "🏛️",
    description: "Government-backed security",
    riskLevel: "Low",
    unlockYear: 4,
    currentPrice: 100,
    basePrice: 100,
    holdings: 0,
    totalValue: 0,
    performance: 0,
    color: "bg-purple-100 border-purple-300"
  },
  {
    id: "index",
    name: "Index Funds",
    icon: "📊",
    description: "Diversified stock market",
    riskLevel: "Medium",
    unlockYear: 6,
    currentPrice: 100,
    basePrice: 100,
    holdings: 0,
    totalValue: 0,
    performance: 0,
    color: "bg-indigo-100 border-indigo-300"
  },
  {
    id: "stocks",
    name: "Individual Stocks",
    icon: "📈",
    description: "High risk, high reward",
    riskLevel: "High",
    unlockYear: 10,
    currentPrice: 50,
    basePrice: 50,
    holdings: 0,
    totalValue: 0,
    performance: 0,
    color: "bg-red-100 border-red-300"
  },
  {
    id: "commodities",
    name: "Commodities (Crops)",
    icon: "🌾",
    description: "Agricultural investments",
    riskLevel: "High",
    unlockYear: 14,
    currentPrice: 25,
    basePrice: 25,
    holdings: 0,
    totalValue: 0,
    performance: 0,
    color: "bg-yellow-100 border-yellow-300"
  },
  {
    id: "gold",
    name: "Gold",
    icon: "🥇",
    description: "Classic commodity hedge",
    riskLevel: "Medium",
    unlockYear: 16,
    currentPrice: 2000,
    basePrice: 2000,
    holdings: 0,
    totalValue: 0,
    performance: 0,
    color: "bg-amber-100 border-amber-300"
  }
]

const lifeEvents: LifeEvent[] = [
  { id: "1", title: "Car Repair", description: "Your car needs emergency repairs", cost: 1500, icon: "🚗" },
  { id: "2", title: "Medical Bill", description: "Unexpected medical expenses", cost: 2500, icon: "🏥" },
  { id: "3", title: "Home Repair", description: "Roof leak needs fixing", cost: 3000, icon: "🏠" },
  { id: "4", title: "Job Loss", description: "Temporary unemployment", cost: 5000, icon: "💼" },
  { id: "5", title: "Family Emergency", description: "Help family member financially", cost: 2000, icon: "👨‍👩‍👧‍👦" },
  { id: "6", title: "Pet Emergency", description: "Veterinary emergency", cost: 1200, icon: "🐕" },
  { id: "7", title: "Tax Bill", description: "Unexpected tax payment", cost: 1800, icon: "📋" },
  { id: "8", title: "Appliance Breakdown", description: "Replace broken appliances", cost: 1000, icon: "🔧" }
]

export default function InvestmentSimulatorPage() {
  const [gameState, setGameState] = useState<GameState>({
    cash: 4000,
    totalNetWorth: 4000,
    currentYear: 1,
    gameTime: 0,
    isPlaying: false,
    gameEnded: false,
    investments: initialInvestments,
    computerNetWorth: 4000,
    lastCashInjection: 0,
    lifeEvents: [],
    currentLifeEvent: null
  })

  const [selectedInvestment, setSelectedInvestment] = useState<string>("")
  const [investmentAmount, setInvestmentAmount] = useState<string>("")
  const [showResults, setShowResults] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Market simulation with dummy data patterns
  const updateMarketPrices = () => {
    setGameState(prev => {
      const updatedInvestments = prev.investments.map(investment => {
        let priceChange = 0
        
        // Different volatility patterns for each investment type
        switch (investment.id) {
          case "savings":
            priceChange = 0.001 // 0.1% growth per update
            break
          case "cd":
            priceChange = 0.002 // 0.2% growth per update
            break
          case "bonds":
            priceChange = (Math.random() - 0.5) * 0.01 // ±0.5% volatility
            break
          case "index":
            priceChange = (Math.random() - 0.45) * 0.03 // Slight upward bias with 3% volatility
            break
          case "stocks":
            priceChange = (Math.random() - 0.5) * 0.08 // High volatility ±4%
            break
          case "commodities":
            priceChange = (Math.random() - 0.5) * 0.06 // Commodity volatility ±3%
            break
          case "gold":
            priceChange = (Math.random() - 0.5) * 0.04 // Gold volatility ±2%
            break
        }

        const newPrice = Math.max(investment.currentPrice * (1 + priceChange), 0.01)
        const performance = ((newPrice - investment.basePrice) / investment.basePrice) * 100
        const totalValue = investment.holdings * newPrice

        return {
          ...investment,
          currentPrice: newPrice,
          performance,
          totalValue
        }
      })

      // Update computer player (only invests in index funds)
      const indexFund = updatedInvestments.find(inv => inv.id === "index")
      const computerGrowth = indexFund ? (indexFund.currentPrice / indexFund.basePrice) : 1
      const newComputerNetWorth = 4000 + (prev.currentYear * 4000 * computerGrowth)

      const newTotalNetWorth = prev.cash + updatedInvestments.reduce((sum, inv) => sum + inv.totalValue, 0)

      return {
        ...prev,
        investments: updatedInvestments,
        totalNetWorth: newTotalNetWorth,
        computerNetWorth: newComputerNetWorth
      }
    })
  }

  // Game timer and events
  useEffect(() => {
    if (gameState.isPlaying && !gameState.gameEnded) {
      intervalRef.current = setInterval(() => {
        setGameState(prev => {
          const newGameTime = prev.gameTime + 1
          const newYear = Math.floor(newGameTime / 30) + 1

          // Check for cash injection every 15 seconds
          const shouldInjectCash = newGameTime > 0 && newGameTime % CASH_INJECTION_INTERVAL === 0

          // Check for life events (random chance every 30 seconds)
          const shouldTriggerLifeEvent = newGameTime > 0 && newGameTime % 30 === 0 && Math.random() < 0.3

          // Game ends after 10 minutes
          if (newGameTime >= GAME_DURATION) {
            return {
              ...prev,
              gameTime: GAME_DURATION,
              gameEnded: true,
              isPlaying: false
            }
          }

          let updatedState = {
            ...prev,
            gameTime: newGameTime,
            currentYear: newYear
          }

          if (shouldInjectCash) {
            updatedState = {
              ...updatedState,
              cash: prev.cash + CASH_INJECTION_AMOUNT,
              lastCashInjection: newGameTime
            }
          }

          if (shouldTriggerLifeEvent && !prev.currentLifeEvent) {
            const randomEvent = lifeEvents[Math.floor(Math.random() * lifeEvents.length)]
            updatedState = {
              ...updatedState,
              currentLifeEvent: randomEvent
            }
          }

          return updatedState
        })

        // Update market prices
        updateMarketPrices()
      }, 1000)

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
        }
      }
    }
  }, [gameState.isPlaying, gameState.gameEnded])

  const startGame = () => {
    setGameState(prev => ({ ...prev, isPlaying: true }))
  }

  const pauseGame = () => {
    setGameState(prev => ({ ...prev, isPlaying: false }))
  }

  const resetGame = () => {
    setGameState({
      cash: 4000,
      totalNetWorth: 4000,
      currentYear: 1,
      gameTime: 0,
      isPlaying: false,
      gameEnded: false,
      investments: initialInvestments.map(inv => ({ ...inv, currentPrice: inv.basePrice, holdings: 0, totalValue: 0, performance: 0 })),
      computerNetWorth: 4000,
      lastCashInjection: 0,
      lifeEvents: [],
      currentLifeEvent: null
    })
    setShowResults(false)
    setSelectedInvestment("")
    setInvestmentAmount("")
  }

  const handleInvestment = (action: "buy" | "sell") => {
    if (!selectedInvestment || !investmentAmount) return

    const amount = parseFloat(investmentAmount)
    if (isNaN(amount) || amount <= 0) return

    setGameState(prev => {
      const investment = prev.investments.find(inv => inv.id === selectedInvestment)
      if (!investment) return prev

      let updatedCash = prev.cash
      let updatedInvestments = [...prev.investments]
      const investmentIndex = updatedInvestments.findIndex(inv => inv.id === selectedInvestment)

      if (action === "buy") {
        const cost = amount
        if (cost > prev.cash) return prev // Not enough cash

        const shares = cost / investment.currentPrice
        updatedCash -= cost
        updatedInvestments[investmentIndex] = {
          ...investment,
          holdings: investment.holdings + shares,
          totalValue: (investment.holdings + shares) * investment.currentPrice
        }
      } else if (action === "sell") {
        const sharesToSell = amount
        if (sharesToSell > investment.holdings) return prev // Not enough shares

        const proceeds = sharesToSell * investment.currentPrice
        updatedCash += proceeds
        updatedInvestments[investmentIndex] = {
          ...investment,
          holdings: investment.holdings - sharesToSell,
          totalValue: (investment.holdings - sharesToSell) * investment.currentPrice
        }
      }

      const newTotalNetWorth = updatedCash + updatedInvestments.reduce((sum, inv) => sum + inv.totalValue, 0)

      return {
        ...prev,
        cash: updatedCash,
        totalNetWorth: newTotalNetWorth,
        investments: updatedInvestments
      }
    })

    setInvestmentAmount("")
  }

  const handleLifeEvent = (pay: boolean) => {
    if (!gameState.currentLifeEvent) return

    setGameState(prev => {
      if (pay && prev.currentLifeEvent) {
        const newCash = Math.max(prev.cash - prev.currentLifeEvent.cost, 0)
        const newTotalNetWorth = newCash + prev.investments.reduce((sum, inv) => sum + inv.totalValue, 0)
        
        return {
          ...prev,
          cash: newCash,
          totalNetWorth: newTotalNetWorth,
          currentLifeEvent: null,
          lifeEvents: [...prev.lifeEvents, prev.currentLifeEvent]
        }
      }
      
      return {
        ...prev,
        currentLifeEvent: null
      }
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  const getAvailableInvestments = () => {
    return gameState.investments.filter(inv => inv.unlockYear <= gameState.currentYear)
  }

  if (gameState.gameEnded || showResults) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Results Header */}
          <div className="flex items-center justify-between mb-6">
            <Link href="/learn">
              <Button variant="outline" size="sm">
                <Home className="w-4 h-4 mr-2" />
                Back to Learn
              </Button>
            </Link>
            <Button onClick={resetGame} variant="outline" size="sm">
              <RotateCcw className="w-4 h-4 mr-2" />
              Play Again
            </Button>
          </div>

          <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm mb-6">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl">20-Year Investment Journey Complete!</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="text-center p-4 bg-gradient-to-r from-green-100 to-green-200 rounded-lg">
                  <h3 className="font-bold text-lg text-green-800">Your Performance</h3>
                  <div className="text-3xl font-bold text-green-900">{formatCurrency(gameState.totalNetWorth)}</div>
                  <div className="text-sm text-green-700">
                    Growth: {formatCurrency(gameState.totalNetWorth - (gameState.currentYear * 4000))}
                  </div>
                </div>
                <div className="text-center p-4 bg-gradient-to-r from-blue-100 to-blue-200 rounded-lg">
                  <h3 className="font-bold text-lg text-blue-800">Computer (Index Only)</h3>
                  <div className="text-3xl font-bold text-blue-900">{formatCurrency(gameState.computerNetWorth)}</div>
                  <div className="text-sm text-blue-700">
                    Growth: {formatCurrency(gameState.computerNetWorth - (gameState.currentYear * 4000))}
                  </div>
                </div>
              </div>

              <div className="text-center mb-6">
                <Badge className={`text-lg px-4 py-2 ${
                  gameState.totalNetWorth > gameState.computerNetWorth ? "bg-green-500" : "bg-red-500"
                }`}>
                  {gameState.totalNetWorth > gameState.computerNetWorth ? "🎉 You Beat the Computer!" : "🤖 Computer Won This Round"}
                </Badge>
              </div>

              {/* Portfolio Breakdown */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold">Final Portfolio Breakdown</h3>
                <div className="grid gap-3">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium">💰 Cash</span>
                    <span className="font-bold">{formatCurrency(gameState.cash)}</span>
                  </div>
                  {gameState.investments
                    .filter(inv => inv.holdings > 0)
                    .map(investment => (
                      <div key={investment.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <span>{investment.icon}</span>
                          <span className="font-medium">{investment.name}</span>
                          <Badge variant={investment.performance >= 0 ? "default" : "destructive"} className="text-xs">
                            {investment.performance >= 0 ? "+" : ""}{investment.performance.toFixed(1)}%
                          </Badge>
                        </div>
                        <span className="font-bold">{formatCurrency(investment.totalValue)}</span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Life Events */}
              {gameState.lifeEvents.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-bold mb-3">Life Events Survived</h3>
                  <div className="grid gap-2">
                    {gameState.lifeEvents.map((event, index) => (
                      <div key={index} className="flex items-center gap-3 p-2 bg-red-50 rounded-lg">
                        <span>{event.icon}</span>
                        <span className="text-sm">{event.title}: {formatCurrency(event.cost)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/learn">
              <Button variant="outline" size="sm">
                <Home className="w-4 h-4 mr-2" />
                Back to Learn
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Investment Simulator</h1>
              <p className="text-gray-600">Build your wealth over 20 years in 10 minutes!</p>
            </div>
          </div>
          <div className="flex gap-2">
            {!gameState.isPlaying && !gameState.gameEnded ? (
              <Button onClick={startGame} className="bg-green-600 hover:bg-green-700">
                <Play className="w-4 h-4 mr-2" />
                Start Game
              </Button>
            ) : (
              <Button onClick={pauseGame} variant="outline">
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </Button>
            )}
            <Button onClick={resetGame} variant="outline" size="sm">
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>
        </div>

        {/* Life Event Modal */}
        {gameState.currentLifeEvent && (
          <Card className="mb-6 border-2 border-red-400 bg-red-50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-red-800">
                <AlertTriangle className="w-5 h-5" />
                Life Happens! {gameState.currentLifeEvent.icon}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold">{gameState.currentLifeEvent.title}</h3>
                  <p className="text-sm text-gray-600">{gameState.currentLifeEvent.description}</p>
                  <p className="font-bold text-lg">Cost: {formatCurrency(gameState.currentLifeEvent.cost)}</p>
                </div>
                <div className="flex gap-3">
                  <Button 
                    onClick={() => handleLifeEvent(true)}
                    className="bg-red-600 hover:bg-red-700"
                    disabled={gameState.cash < gameState.currentLifeEvent.cost}
                  >
                    Pay {formatCurrency(gameState.currentLifeEvent.cost)}
                  </Button>
                  <Button onClick={() => handleLifeEvent(false)} variant="outline">
                    Skip (Keep Cash)
                  </Button>
                </div>
                {gameState.cash < gameState.currentLifeEvent.cost && (
                  <p className="text-sm text-red-600">⚠️ Not enough cash! You might need to sell investments.</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Game Status */}
          <div className="lg:col-span-1 space-y-4">
            <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-500" />
                  Game Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Year</span>
                    <span className="font-bold">{gameState.currentYear}/20</span>
                  </div>
                  <Progress value={(gameState.currentYear / 20) * 100} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Time</span>
                    <span className="font-bold">{formatTime(gameState.gameTime)}/10:00</span>
                  </div>
                  <Progress value={(gameState.gameTime / GAME_DURATION) * 100} className="h-2" />
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{formatCurrency(gameState.totalNetWorth)}</div>
                  <div className="text-xs text-gray-600">Total Net Worth</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">{formatCurrency(gameState.cash)}</div>
                  <div className="text-xs text-gray-600">Available Cash</div>
                </div>
                <div className="text-center p-2 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium">Computer</div>
                  <div className="text-lg font-bold">{formatCurrency(gameState.computerNetWorth)}</div>
                </div>
              </CardContent>
            </Card>

            {/* Investment Actions */}
            <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg">Make Investment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <select 
                  value={selectedInvestment}
                  onChange={(e) => setSelectedInvestment(e.target.value)}
                  className="w-full p-2 border rounded-lg"
                >
                  <option value="">Select Investment</option>
                  {getAvailableInvestments().map(inv => (
                    <option key={inv.id} value={inv.id}>
                      {inv.icon} {inv.name}
                    </option>
                  ))}
                </select>
                <Input
                  type="number"
                  placeholder="Amount (₹)"
                  value={investmentAmount}
                  onChange={(e) => setInvestmentAmount(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button 
                    onClick={() => handleInvestment("buy")}
                    className="flex-1"
                    disabled={!selectedInvestment || !investmentAmount}
                  >
                    Buy
                  </Button>
                  <Button 
                    onClick={() => handleInvestment("sell")}
                    variant="outline"
                    className="flex-1"
                    disabled={!selectedInvestment || !investmentAmount}
                  >
                    Sell
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Investment Options */}
          <div className="lg:col-span-3">
            <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg">Investment Options</CardTitle>
                <p className="text-sm text-gray-600">New options unlock as you progress through the years</p>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {gameState.investments.map(investment => {
                    const isUnlocked = investment.unlockYear <= gameState.currentYear
                    const isPerforming = investment.performance >= 0
                    
                    return (
                      <div
                        key={investment.id}
                        className={`p-4 border-2 rounded-lg transition-all ${
                          isUnlocked 
                            ? `${investment.color} hover:shadow-md cursor-pointer` 
                            : "bg-gray-100 border-gray-300 opacity-50"
                        }`}
                        onClick={() => isUnlocked && setSelectedInvestment(investment.id)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{investment.icon}</span>
                            <h4 className="font-medium text-sm">{investment.name}</h4>
                          </div>
                          {isUnlocked ? (
                            <Badge variant={isPerforming ? "default" : "destructive"} className="text-xs">
                              {isPerforming ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="text-xs">
                              Year {investment.unlockYear}
                            </Badge>
                          )}
                        </div>
                        
                        <p className="text-xs text-gray-600 mb-2">{investment.description}</p>
                        
                        {isUnlocked && (
                          <div className="space-y-1 text-xs">
                            <div className="flex justify-between">
                              <span>Price:</span>
                              <span className="font-bold">{formatCurrency(investment.currentPrice)}</span>
                            </div>
                            {investment.holdings > 0 && (
                              <>
                                <div className="flex justify-between">
                                  <span>Holdings:</span>
                                  <span>{investment.holdings.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Value:</span>
                                  <span className="font-bold">{formatCurrency(investment.totalValue)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Performance:</span>
                                  <span className={investment.performance >= 0 ? "text-green-600" : "text-red-600"}>
                                    {investment.performance >= 0 ? "+" : ""}{investment.performance.toFixed(1)}%
                                  </span>
                                </div>
                              </>
                            )}
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${
                                investment.riskLevel === "Low" ? "border-green-500 text-green-700" :
                                investment.riskLevel === "Medium" ? "border-yellow-500 text-yellow-700" :
                                "border-red-500 text-red-700"
                              }`}
                            >
                              {investment.riskLevel} Risk
                            </Badge>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Game Instructions */}
            <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm mt-6">
              <CardHeader>
                <CardTitle className="text-lg">How to Play</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <h4 className="font-medium mb-2">💰 Cash Injections</h4>
                    <p>Every 15 seconds (6 months), you receive ₹4,000 to invest.</p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">📈 Investment Strategy</h4>
                    <p>Balance risk and reward. Diversify across different asset types as they unlock.</p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">⚠️ Life Events</h4>
                    <p>Unexpected expenses will occur. Keep some cash for emergencies!</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}