"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Dispatch, SetStateAction } from "react"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, PieChart, Repeat, GraduationCap } from "lucide-react"

interface TabNavigationProps {
  activeTab?: string
  onTabChange?: Dispatch<SetStateAction<string>>
}

export function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
  const pathname = usePathname()

  const tabs = [
    { 
      id: "explore", 
      label: "Explore", 
      href: "/explore",
      icon: TrendingUp,
      description: "Market insights"
    },
    { 
      id: "portfolio", 
      label: "Portfolio", 
      href: "/",
      icon: PieChart,
      description: "Your investments"
    },
    { 
      id: "sips", 
      label: "SIPs", 
      href: "/sips",
      icon: Repeat,
      description: "Systematic plans"
    },
  ]

  const getActiveTab = () => {
    if (activeTab) return activeTab
    if (pathname === "/") return "portfolio"
    if (pathname === "/explore") return "explore"
    if (pathname === "/sips") return "sips"
    if (pathname === "/learn") return "learn"
    return "portfolio"
  }

  const currentActiveTab = getActiveTab()

  const handleTabClick = (tabId: string) => {
    if (onTabChange) {
      onTabChange(tabId)
    }
  }

  return (
    <nav className="flex bg-card/80 backdrop-blur-sm border-b border-border/50 sticky z-40">
      {tabs.map((tab) => {
        const Icon = tab.icon
        const isActive = currentActiveTab === tab.id
        
        return (
          <div
            key={tab.id}
            className={`flex-1 lg:flex-none lg:min-w-[160px] xl:min-w-[200px] py-4 px-3 lg:px-6 transition-all duration-200 relative cursor-pointer group ${
              isActive 
                ? "text-primary bg-primary/5" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
            }`}
            onClick={() => handleTabClick(tab.id)}
          >
            {/* Mobile Layout */}
            <div className="flex flex-col items-center gap-1 lg:hidden">
              <Icon className="w-4 h-4" />
              <span className="text-xs font-medium">{tab.label}</span>
            </div>
            
            {/* Desktop Layout */}
            <div className="hidden lg:flex items-center gap-3">
              <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} />
              <div className="flex-1">
                <div className={`text-sm font-medium transition-colors ${isActive ? 'text-primary' : 'text-foreground'}`}>
                  {tab.label}
                </div>
                <div className="text-xs text-muted-foreground hidden xl:block">
                  {tab.description}
                </div>
              </div>
              {tab.id === "learn" && (
                <Badge variant="secondary" className="text-xs bg-orange-100 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 hidden xl:flex">
                  New
                </Badge>
              )}
            </div>
            
            {/* Active indicator */}
            {isActive && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full lg:h-1" />
            )}
          </div>
        )
      })}
      
      {/* Desktop Stats - right aligned */}
      <div className="hidden xl:flex items-center gap-6 ml-auto px-6 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
          <span>NIFTY 50: +0.85%</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
          <span>SENSEX: +1.2%</span>
        </div>
      </div>
    </nav>
  )
}
