"use client"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, Grid3X3, Bell, Settings, TrendingUp } from "lucide-react"
import Link from "next/link"

export function AppHeader() {
  return (
    <header className="flex items-center justify-between p-4 lg:px-6 xl:px-8 bg-card/80 backdrop-blur-sm border-b border-border/50 sticky top-0 z-50">
      <div className="flex items-center gap-3 lg:gap-4">
        <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center animate-pulse-glow">
          <span className="text-primary-foreground font-bold text-lg lg:text-xl">₹</span>
        </div>
        <div>
          <h1 className="text-xl lg:text-2xl font-bold gradient-text">Paisabuddy</h1>
          <p className="text-xs text-muted-foreground hidden lg:block">Learn Finance, Build Wealth</p>
        </div>
      </div>

      {/* Desktop Navigation Links */}
      <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
        <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          Dashboard
        </Link>
        <Link href="/portfolio" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          Portfolio
        </Link>
        <Link href="/simulator" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          Simulator
        </Link>
        <Link href="/learn" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          Learn
        </Link>
      </nav>

      {/* Desktop Search Bar */}
      <div className="hidden md:flex items-center gap-3 flex-1 max-w-md mx-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input 
            placeholder="Search stocks, lessons..." 
            className="pl-10 bg-background/50 border-border/50 focus:bg-background"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 lg:gap-3">
        {/* Mobile Search */}
        <Button variant="ghost" size="icon" className="md:hidden">
          <Search className="w-5 h-5" />
        </Button>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative hidden sm:flex">
          <Bell className="w-5 h-5" />
          <Badge className="absolute -top-1 -right-1 w-4 h-4 p-0 text-xs bg-red-500 hover:bg-red-500">
            3
          </Badge>
        </Button>

        {/* Market Status - Desktop only */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/20 rounded-lg">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Market Open</span>
          <TrendingUp className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
        </div>

        <Button variant="ghost" size="icon" className="hidden sm:flex">
          <Settings className="w-5 h-5" />
        </Button>

        <Button variant="ghost" size="icon" className="lg:hidden">
          <Grid3X3 className="w-5 h-5" />
        </Button>

        <Avatar className="w-8 h-8 lg:w-10 lg:h-10">
          <AvatarFallback className="bg-accent text-accent-foreground text-sm lg:text-base">A</AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
