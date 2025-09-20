"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  TrendingUp, 
  Calculator, 
  BookOpen, 
  Shield, 
  Target,
  Zap,
  Clock,
  Award
} from "lucide-react"
import Link from "next/link"

export function QuickActions() {
  const actions = [
    {
      title: "Start Trading",
      description: "Practice with virtual money",
      icon: TrendingUp,
      color: "bg-emerald-500",
      colorLight: "bg-emerald-50 dark:bg-emerald-950/20",
      textColor: "text-emerald-600 dark:text-emerald-400",
      href: "/simulator"
    },
    {
      title: "SIP Calculator",
      description: "Calculate investment returns",
      icon: Calculator,
      color: "bg-blue-500",
      colorLight: "bg-blue-50 dark:bg-blue-950/20",
      textColor: "text-blue-600 dark:text-blue-400",
      href: "#"
    },
    {
      title: "Learn Finance",
      description: "Interactive lessons",
      icon: BookOpen,
      color: "bg-purple-500",
      colorLight: "bg-purple-50 dark:bg-purple-950/20",
      textColor: "text-purple-600 dark:text-purple-400",
      href: "/learn",
      badge: "New"
    },
    {
      title: "Fraud Awareness",
      description: "Stay safe from scams",
      icon: Shield,
      color: "bg-red-500",
      colorLight: "bg-red-50 dark:bg-red-950/20",
      textColor: "text-red-600 dark:text-red-400",
      href: "/fraud"
    },
  ]

  const dailyTasks = [
    { title: "Complete Daily Quiz", xp: 50, icon: Target },
    { title: "Practice Trade", xp: 100, icon: Zap },
    { title: "Read Market News", xp: 25, icon: Clock },
  ]

  return (
    <div className="space-y-6">
      {/* Desktop Layout */}
      <div className="hidden lg:block">
        <Card className="p-6 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
          <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Quick Actions
          </h3>
          <div className="space-y-4">
            {actions.map((action, index) => {
              const Icon = action.icon
              return (
                <Link key={index} href={action.href}>
                  <Card className="p-4 hover:shadow-md transition-all cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 ${action.colorLight} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <Icon className={`w-6 h-6 ${action.textColor}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-foreground">{action.title}</h4>
                          {action.badge && (
                            <Badge variant="secondary" className="bg-orange-100 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 text-xs">
                              {action.badge}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{action.description}</p>
                      </div>
                    </div>
                  </Card>
                </Link>
              )
            })}
          </div>
        </Card>

        {/* Daily Tasks */}
        <Card className="p-6 bg-gradient-to-br from-orange-500/5 to-yellow-500/5 border-orange-200 dark:border-orange-800">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-orange-500" />
            Daily Tasks
          </h3>
          <div className="space-y-3">
            {dailyTasks.map((task, index) => {
              const Icon = task.icon
              return (
                <div key={index} className="flex items-center justify-between p-3 bg-card rounded-lg border border-border/50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-orange-100 dark:bg-orange-950/20 rounded-lg flex items-center justify-center">
                      <Icon className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                    </div>
                    <span className="text-sm font-medium">{task.title}</span>
                  </div>
                  <Badge variant="outline" className="text-orange-600 dark:text-orange-400">
                    +{task.xp} XP
                  </Badge>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      {/* Mobile Layout */}
      <Card className="p-4 lg:hidden bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
        <h3 className="font-semibold mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3">
          <Link href="/simulator">
            <Button className="bg-primary hover:bg-primary/90 h-12 w-full">
              <TrendingUp className="w-4 h-4 mr-2" />
              Start Trading
            </Button>
          </Link>
          <Button variant="outline" className="h-12 border-secondary text-secondary hover:bg-secondary/10 bg-transparent">
            <Calculator className="w-4 h-4 mr-2" />
            SIP Calculator
          </Button>
        </div>
      </Card>
    </div>
  )
}
