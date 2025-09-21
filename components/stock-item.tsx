"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown, Star, ShoppingCart } from "lucide-react"

interface Stock {
  buy_date: string
  buy_price: number
  company_id: string
  quantity: number
  sell_date: string
  sell_price: number
  expand: {
    company_id: {
      company_name: string
      symbol: string
      market_cap_category: string
      pe_ratio: number
      dividend_yield_percent: number
      isin_code: string
      market_cap_inr_crore: number
    }
  }
  // Legacy properties for backward compatibility
  name?: string
  symbol?: string
  price?: number
  change?: number
  category?: string
  rating?: number
}

interface StockItemProps {
  stock: Stock
  layout?: "card" | "list"
  onStockClick?: (stock: Stock) => void
}

export function StockItem({ stock, layout = "list", onStockClick }: StockItemProps) {
  const handleClick = () => {
    // onStockClick?.(stock)
  }

  if (layout === "card") {
    return (
      <Card 
        className="p-6 hover:shadow-lg transition-all bg-gradient-to-br from-card to-card/90"
        onClick={handleClick}
      >
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                <span className="font-bold text-lg">
                  {stock.expand?.company_id?.symbol?.slice(0, 2) || stock.symbol?.slice(0, 2) || "??"}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-lg">
                  {stock.expand?.company_id?.symbol || stock.symbol || "Unknown"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {stock.expand?.company_id?.company_name || stock.name || "Unknown Company"}
                </p>
              </div>
            </div>
            <Badge variant="outline" className="text-xs">
              Holdings
            </Badge>
          </div>

          {/* Price */}
          <div>
            <p className="text-2xl font-bold">₹{stock.buy_price?.toLocaleString("en-IN") || stock.price?.toLocaleString("en-IN") || "0"}</p>
            <p className="text-sm text-muted-foreground">Qty: {stock.quantity || 0}</p>
          </div>

          {/* Category and Rating */}
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="text-xs">
              {stock.expand?.company_id?.market_cap_category || stock.category || "Unknown"}
            </Badge>
            <div className="flex">
              {/* {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${i < stock.rating ? "text-yellow-400 fill-yellow-400" : "text-muted"}`}
                />
              ))} */}
            </div>
          </div>

          {/* Action Button */}
          {/* <Button 
            className="w-full bg-primary hover:bg-primary/90"
            onClick={(e) => {
              e.stopPropagation()
              // Handle direct trade action if needed
            }}
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Trade Now
          </Button> */}
        </div>
      </Card>
    )
  }

  return (
    <Card 
      className="p-4 hover:bg-card/80 transition-colors cursor-pointer"
      onClick={handleClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
            <span className="font-bold text-sm">
              {stock.expand?.company_id?.symbol?.slice(0, 2) || stock.symbol?.slice(0, 2) || "??"}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-sm">
              {stock.expand?.company_id?.company_name || stock.name || "Unknown Company"}
            </h3>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {stock.expand?.company_id?.market_cap_category || stock.category || "Unknown"}
              </Badge>
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3 h-3 ${i < stock.rating ? "text-warning fill-warning" : "text-muted"}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="font-semibold">₹{stock.buy_price?.toLocaleString("en-IN") || stock.price?.toLocaleString("en-IN") || "0"}</p>
          <p className="text-xs text-muted-foreground">Qty: {stock.quantity || 0}</p>
          {/* Remove change percentage since we don't have that data in holdings */}
        </div>
      </div>
    </Card>
  )
}
