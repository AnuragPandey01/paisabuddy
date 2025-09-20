"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown, Star, ShoppingCart } from "lucide-react"

interface Stock {
  name: string
  symbol: string
  price: number
  change: number
  category: string
  rating: number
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
                <span className="font-bold text-lg">{stock.symbol.slice(0, 2)}</span>
              </div>
              <div>
                <h3 className="font-bold text-lg">{stock.symbol}</h3>
                <p className="text-sm text-muted-foreground">{stock.name}</p>
              </div>
            </div>
            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg ${stock.change >= 0 ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400" : "bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400"}`}>
              {stock.change >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span className="font-semibold">
                {stock.change >= 0 ? "+" : ""}
                {stock.change}%
              </span>
            </div>
          </div>

          {/* Price */}
          <div>
            <p className="text-2xl font-bold">₹{stock.price.toLocaleString("en-IN")}</p>
          </div>

          {/* Category and Rating */}
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="text-xs">
              {stock.category}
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
            <span className="font-bold text-sm">{stock.symbol.slice(0, 2)}</span>
          </div>
          <div>
            <h3 className="font-semibold text-sm">{stock.name}</h3>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {stock.category}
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
          <p className="font-semibold">₹{stock.price.toLocaleString("en-IN")}</p>
          <div className={`flex items-center gap-1 text-sm ${stock.change >= 0 ? "text-success" : "text-destructive"}`}>
            {stock.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>
              {stock.change >= 0 ? "+" : ""}
              {stock.change}%
            </span>
          </div>
        </div>
      </div>
    </Card>
  )
}
