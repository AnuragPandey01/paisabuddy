"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Gamepad2, Trophy, Target, Play, Smartphone, Calculator, TrendingUp } from "lucide-react"
import Link from "next/link"

export function FinanceGames() {
  const games = [
    {
      title: "Budget Challenge",
      description: "Test your budgeting skills in an interactive 2D game with real-world scenarios",
      icon: Trophy,
      iconColor: "text-yellow-600",
      href: "/games/budget-challenge",
      buttonText: "Play Now",
      buttonClass: "gradient-paisabuddy text-white",
      xp: "100+ XP"
    },
    {
      title: "Investment Quiz",
      description: "Quick investment knowledge test with multiple scenarios and instant feedback",
      icon: Target,
      iconColor: "text-blue-600",
      href: "/games/investment-quiz",
      buttonText: "Start Quiz",
      buttonClass: "bg-blue-600 hover:bg-blue-700 text-white",
      xp: "50+ XP"
    },
    {
      title: "Investment Simulator",
      description: "Build wealth over 20 years in 20 minutes with realistic market conditions",
      icon: Gamepad2,
      iconColor: "text-purple-600",
      href: "/games/investment-simulator",
      buttonText: "Start Simulation",
      buttonClass: "bg-purple-600 hover:bg-purple-700 text-white",
      xp: "150+ XP"
    },
    {
      title: "UPI Master",
      description: "Process UPI transactions safely and learn payment security fundamentals",
      icon: Smartphone,
      iconColor: "text-green-600",
      href: "/games/upi-master",
      buttonText: "Start Processing",
      buttonClass: "bg-green-600 hover:bg-green-700 text-white",
      xp: "120+ XP"
    },
    {
      title: "Tax Detective",
      description: "Solve income tax calculation cases and master deduction strategies",
      icon: Calculator,
      iconColor: "text-orange-600",
      href: "/games/tax-detective",
      buttonText: "Solve Cases",
      buttonClass: "bg-orange-600 hover:bg-orange-700 text-white",
      xp: "180+ XP"
    },
    {
      title: "Credit Score Hero",
      description: "Build your credit score from 300 to 800+ through smart financial decisions",
      icon: TrendingUp,
      iconColor: "text-indigo-600",
      href: "/games/credit-score-hero",
      buttonText: "Start Journey",
      buttonClass: "bg-indigo-600 hover:bg-indigo-700 text-white",
      xp: "200+ XP"
    }
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Gamepad2 className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold">Finance Games</h2>
        </div>
        <Badge className="px-3 py-1">
          Interactive Learning
        </Badge>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.map((game, index) => {
          const IconComponent = game.icon
          return (
            <Card key={index} className="transition-all duration-300 hover:shadow-lg h-full flex flex-col">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-semibold">{game.title}</CardTitle>
                  <IconComponent className={`w-6 h-6 ${game.iconColor} shrink-0`} />
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <p className="text-muted-foreground text-sm leading-relaxed mb-6 flex-1">
                  {game.description}
                </p>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="text-xs font-medium">
                      {game.xp}
                    </Badge>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Trophy className="w-3 h-3" />
                      <span>Rewards Available</span>
                    </div>
                  </div>
                  <Link href={game.href} target="_blank" className="block">
                    <Button className={`w-full ${game.buttonClass}`} size="default">
                      <Play className="w-4 h-4 mr-2" />
                      {game.buttonText}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
      
      <Card>
        <CardContent className="pt-6 text-center">
          <Gamepad2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <CardTitle className="text-lg mb-2">More Games Coming Soon!</CardTitle>
          <p className="text-muted-foreground mb-4">
            We're developing more interactive financial games to make learning fun
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Badge variant="outline">UPI Security</Badge>
            <Badge variant="outline">Tax Planning</Badge>
            <Badge variant="outline">Credit Building</Badge>
            <Badge variant="outline">Retirement Planner</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
