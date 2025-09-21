"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Trophy, BarChart3, Wallet, Target } from "lucide-react"

interface PortfolioOverviewProps {
  portfolioValue: number
  dayChange: number
  totalReturns: number
  data: any[]
}

export function PortfolioOverview({ portfolioValue, dayChange, totalReturns, data }: PortfolioOverviewProps) {
  const [totalXP, setTotalXP] = useState<number>(0)

  useEffect(() => {
    const xpData = localStorage.getItem('paisabuddy-xp-data')
    if (xpData) {
      try {
        const parsedData = JSON.parse(xpData)
        setTotalXP(parsedData.totalXP || 0)
      } catch (error) {
        console.error('Error parsing XP data from localStorage:', error)
        setTotalXP(0)
      }
    }
  }, [])

  const calculatePortfolioMetrics = () => {
    if (!data || data.length === 0) {
      return {
        totalInvested: 0,
        currentValue: 0,
        holdingsCount: 0
      }
    }

    console.log(data)

    let totalInvested = 0
    const holdingDetails = []

    data.forEach((holding) => {
      const holdingValue = holding.quantity * holding.buy_price
      totalInvested += holdingValue
      
      holdingDetails.push({
        company: holding.expand?.company_id?.company_name || 'Unknown',
        symbol: holding.expand?.company_id?.symbol || 'N/A',
        quantity: holding.quantity,
        buyPrice: holding.buy_price,
        totalValue: holdingValue
      })
    })

    return {
      totalInvested,
      currentValue: totalInvested,
      holdingsCount: data.length
    }
  }

  const metrics = calculatePortfolioMetrics()
  
  // Calculate day change and returns
  const calculatedDayChange = dayChange || 0
  const calculatedReturns = totalReturns || 0

  return (
    <Card className="p-6 lg:p-8 bg-gradient-to-br from-card to-card/80 border-border/50 animate-float">
      {/* Desktop Layout */}
      <div className="hidden lg:block">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm text-muted-foreground mb-2">VIRTUAL PORTFOLIO</p>
            <div className="flex items-center gap-3">
              <span className="text-4xl font-bold">₹{metrics.currentValue.toLocaleString("en-IN")}</span>
              {/* <Badge variant="secondary" className="bg-success/20 text-success border-success/30 px-3 py-1">
                <Trophy className="w-4 h-4 mr-2" />
                Level 3 Trader
              </Badge> */}
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-semibold text-primary">
              ₹{(100000 - metrics.currentValue).toLocaleString("en-IN")}
            </div>
            <p className="text-sm text-muted-foreground">Remaining Funds</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 pt-6 border-t border-border/50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <Wallet className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Invested</p>
              <p className="font-bold text-lg">₹{metrics.totalInvested.toLocaleString("en-IN")}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center">
              <Target className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Learning XP</p>
              <p className="text-orange-500 font-bold text-lg">{totalXP.toLocaleString("en-IN")} XP</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Holdings</p>
              <p className="font-bold text-lg">{metrics.holdingsCount} Stocks</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="lg:hidden">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">VIRTUAL PORTFOLIO</p>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold">₹{metrics.currentValue.toLocaleString("en-IN")}</span>
              <Badge variant="secondary" className="bg-success/20 text-success border-success/30">
                <Trophy className="w-3 h-3 mr-1" />
                Level 3
              </Badge>
            </div>
          </div>
          <div className="text-right">
            <div className={`flex items-center gap-1 ${calculatedDayChange >= 0 ? "text-success" : "text-destructive"}`}>
              {calculatedDayChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span className="font-semibold">
                {calculatedDayChange >= 0 ? "+" : ""}
                {calculatedDayChange}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Today</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border/50">
          <div>
            <p className="text-xs text-muted-foreground">Total Returns</p>
            <p className="text-success font-semibold">+{calculatedReturns}%</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Invested</p>
            <p className="font-semibold">₹{metrics.totalInvested.toLocaleString("en-IN")}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Learning XP</p>
            <p className="text-accent font-semibold">{totalXP.toLocaleString("en-IN")} XP</p>
          </div>
        </div>
      </div>
    </Card>
  )
}
