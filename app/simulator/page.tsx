"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { SandboxHeader } from "@/components/sandbox-header"
import { getSeedData, type SeedData, type Stock } from "@/lib/data"
import Link from "next/link"
import {
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  BarChart3,
  ShoppingCart,
  DollarSign,
  Home,
  RefreshCw,
} from "lucide-react"

interface Holding {
  symbol: string
  name: string
  quantity: number
  avgPrice: number
  currentPrice: number
}

export default function SimulatorPage() {
  const [seedData, setSeedData] = useState<SeedData | null>(null)
  const [balance, setBalance] = useState(100000)
  const [holdings, setHoldings] = useState<Holding[]>([])
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null)
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy")
  const [quantity, setQuantity] = useState("")
  const [isTradeDialogOpen, setIsTradeDialogOpen] = useState(false)

  useEffect(() => {
    getSeedData().then(setSeedData)
    // Load saved data from localStorage
    const savedBalance = localStorage.getItem("paisabuddy-balance")
    const savedHoldings = localStorage.getItem("paisabuddy-holdings")
    if (savedBalance) setBalance(Number.parseFloat(savedBalance))
    if (savedHoldings) setHoldings(JSON.parse(savedHoldings))
  }, [])

  const saveToLocalStorage = (newBalance: number, newHoldings: Holding[]) => {
    localStorage.setItem("paisabuddy-balance", newBalance.toString())
    localStorage.setItem("paisabuddy-holdings", JSON.stringify(newHoldings))
  }

  const executeTrade = () => {
    if (!selectedStock || !quantity || Number.parseFloat(quantity) <= 0) return

    const qty = Number.parseFloat(quantity)
    const totalValue = selectedStock.price * qty

    if (tradeType === "buy") {
      if (totalValue > balance) {
        alert("Insufficient balance!")
        return
      }

      const newBalance = balance - totalValue
      const existingHolding = holdings.find((h) => h.symbol === selectedStock.symbol)

      let newHoldings: Holding[]
      if (existingHolding) {
        const totalQty = existingHolding.quantity + qty
        const newAvgPrice = (existingHolding.avgPrice * existingHolding.quantity + selectedStock.price * qty) / totalQty
        newHoldings = holdings.map((h) =>
          h.symbol === selectedStock.symbol
            ? { ...h, quantity: totalQty, avgPrice: newAvgPrice, currentPrice: selectedStock.price }
            : h,
        )
      } else {
        newHoldings = [
          ...holdings,
          {
            symbol: selectedStock.symbol,
            name: selectedStock.name,
            quantity: qty,
            avgPrice: selectedStock.price,
            currentPrice: selectedStock.price,
          },
        ]
      }

      setBalance(newBalance)
      setHoldings(newHoldings)
      saveToLocalStorage(newBalance, newHoldings)
    } else {
      // Sell
      const existingHolding = holdings.find((h) => h.symbol === selectedStock.symbol)
      if (!existingHolding || existingHolding.quantity < qty) {
        alert("Insufficient shares to sell!")
        return
      }

      const newBalance = balance + totalValue
      const newHoldings = holdings
        .map((h) =>
          h.symbol === selectedStock.symbol
            ? { ...h, quantity: h.quantity - qty, currentPrice: selectedStock.price }
            : h,
        )
        .filter((h) => h.quantity > 0)

      setBalance(newBalance)
      setHoldings(newHoldings)
      saveToLocalStorage(newBalance, newHoldings)
    }

    setQuantity("")
    setIsTradeDialogOpen(false)
  }

  const openTradeDialog = (stock: Stock, type: "buy" | "sell") => {
    setSelectedStock(stock)
    setTradeType(type)
    setIsTradeDialogOpen(true)
  }

  const loadStarterPortfolio = (portfolioId: string) => {
    if (!seedData) return

    const portfolio = seedData.starterPortfolios.find((p) => p.id === portfolioId)
    if (!portfolio) return

    // Simple implementation: buy equal amounts of first 3 stocks
    const stocksToAllocate = Math.floor(balance * (portfolio.allocation.stocks || 0)) / 100
    const perStock = stocksToAllocate / 3

    const newHoldings: Holding[] = []
    let newBalance = balance

    seedData.simStocks.slice(0, 3).forEach((stock) => {
      const qty = Math.floor(perStock / stock.price)
      if (qty > 0) {
        newHoldings.push({
          symbol: stock.symbol,
          name: stock.name,
          quantity: qty,
          avgPrice: stock.price,
          currentPrice: stock.price,
        })
        newBalance -= qty * stock.price
      }
    })

    setHoldings(newHoldings)
    setBalance(newBalance)
    saveToLocalStorage(newBalance, newHoldings)
  }

  const getTotalPortfolioValue = () => {
    return balance + holdings.reduce((total, holding) => total + holding.quantity * holding.currentPrice, 0)
  }

  const getTotalPnL = () => {
    return holdings.reduce((total, holding) => total + holding.quantity * (holding.currentPrice - holding.avgPrice), 0)
  }

  if (!seedData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-paisabuddy-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-paisabuddy-muted">Loading simulator...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50">
      <SandboxHeader />

      <div className="pt-20 pb-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Stock Simulator</h1>
              <p className="text-gray-600">Practice trading with virtual money</p>
            </div>
            <Link href="/dashboard">
              <Button variant="outline" className="rounded-xl bg-transparent">
                <Home className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
          </div>

          {/* Portfolio Summary */}
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-2">
                  <Wallet className="w-5 h-5 text-paisabuddy-primary" />
                  <span className="text-sm text-gray-600">Cash Balance</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">₹{balance.toLocaleString("en-IN")}</div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-5 h-5 text-paisabuddy-primary" />
                  <span className="text-sm text-gray-600">Portfolio Value</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  ₹{getTotalPortfolioValue().toLocaleString("en-IN")}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5 text-paisabuddy-mint" />
                  <span className="text-sm text-gray-600">Total P&L</span>
                </div>
                <div
                  className={`text-2xl font-bold ${getTotalPnL() >= 0 ? "text-paisabuddy-mint" : "text-paisabuddy-rose"}`}
                >
                  {getTotalPnL() >= 0 ? "+" : ""}₹{getTotalPnL().toLocaleString("en-IN")}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-2">
                  <ShoppingCart className="w-5 h-5 text-paisabuddy-primary" />
                  <span className="text-sm text-gray-600">Holdings</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">{holdings.length}</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Stock List */}
            <div className="lg:col-span-2">
              <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Available Stocks</span>
                    <Button size="sm" variant="ghost" className="text-paisabuddy-primary">
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {seedData.simStocks.map((stock) => (
                    <div
                      key={stock.symbol}
                      className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl hover:bg-gray-100/50 transition-colors"
                    >
                      <div>
                        <div className="font-semibold text-gray-900">{stock.symbol}</div>
                        <div className="text-sm text-gray-600">{stock.name}</div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="font-semibold">₹{stock.price}</div>
                          <div
                            className={`text-sm flex items-center gap-1 ${
                              (stock.change || 0) >= 0 ? "text-paisabuddy-mint" : "text-paisabuddy-rose"
                            }`}
                          >
                            {(stock.change || 0) >= 0 ? (
                              <ArrowUpRight className="w-3 h-3" />
                            ) : (
                              <ArrowDownRight className="w-3 h-3" />
                            )}
                            {Math.abs(stock.change || 0)}%
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => openTradeDialog(stock, "buy")}
                            className="bg-paisabuddy-mint text-white hover:bg-paisabuddy-mint/90 rounded-lg"
                          >
                            Buy
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openTradeDialog(stock, "sell")}
                            className="border-paisabuddy-rose text-paisabuddy-rose hover:bg-red-50 rounded-lg"
                          >
                            Sell
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Holdings & Starter Portfolios */}
            <div className="space-y-6">
              {/* Current Holdings */}
              <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Your Holdings</CardTitle>
                </CardHeader>
                <CardContent>
                  {holdings.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <ShoppingCart className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>No holdings yet</p>
                      <p className="text-sm">Start trading to build your portfolio</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {holdings.map((holding) => (
                        <div key={holding.symbol} className="p-3 bg-paisabuddy-lavender/30 rounded-xl">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium text-sm">{holding.symbol}</span>
                            <span className="text-sm">{holding.quantity} shares</span>
                          </div>
                          <div className="flex items-center justify-between text-xs text-gray-600">
                            <span>Avg: ₹{holding.avgPrice.toFixed(2)}</span>
                            <span
                              className={
                                holding.currentPrice >= holding.avgPrice
                                  ? "text-paisabuddy-mint"
                                  : "text-paisabuddy-rose"
                              }
                            >
                              P&L: ₹{((holding.currentPrice - holding.avgPrice) * holding.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Starter Portfolios */}
              <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Starter Portfolios</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {seedData.starterPortfolios.map((portfolio) => (
                    <div key={portfolio.id} className="p-4 border border-gray-200 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{portfolio.name}</h4>
                        <Badge variant="secondary" className="text-xs">
                          {portfolio.allocation.stocks}% Stocks
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{portfolio.description}</p>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => loadStarterPortfolio(portfolio.id)}
                        className="w-full rounded-lg border-paisabuddy-primary text-paisabuddy-primary hover:bg-paisabuddy-lavender"
                      >
                        Load Portfolio
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Trade Dialog */}
      <Dialog open={isTradeDialogOpen} onOpenChange={setIsTradeDialogOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>
              {tradeType === "buy" ? "Buy" : "Sell"} {selectedStock?.symbol}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <div className="text-sm text-gray-600 mb-1">Stock Price</div>
              <div className="text-2xl font-bold">₹{selectedStock?.price}</div>
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">Quantity</label>
              <Input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Enter quantity"
                className="rounded-xl"
              />
            </div>
            {quantity && selectedStock && (
              <div className="p-3 bg-gray-50 rounded-xl">
                <div className="flex justify-between text-sm">
                  <span>Total Value:</span>
                  <span className="font-medium">₹{(Number.parseFloat(quantity) * selectedStock.price).toFixed(2)}</span>
                </div>
              </div>
            )}
            <div className="flex gap-3">
              <Button
                onClick={executeTrade}
                className={`flex-1 rounded-xl ${
                  tradeType === "buy"
                    ? "bg-paisabuddy-mint text-white hover:bg-paisabuddy-mint/90"
                    : "bg-paisabuddy-rose text-white hover:bg-paisabuddy-rose/90"
                }`}
              >
                {tradeType === "buy" ? "Buy" : "Sell"} Shares
              </Button>
              <Button variant="outline" onClick={() => setIsTradeDialogOpen(false)} className="rounded-xl">
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
