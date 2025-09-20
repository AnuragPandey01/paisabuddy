"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Gamepad2, Trophy, Target, Play } from "lucide-react"
import Link from "next/link"

export function FinanceGames() {
  return (
    <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm mb-6">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Gamepad2 className="w-5 h-5 text-paisabuddy-primary" />
          Finance Games
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="p-3 bg-gradient-to-r from-paisabuddy-primary/10 to-paisabuddy-mint/10 rounded-lg border border-paisabuddy-primary/20">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-sm">Budget Challenge</h4>
              <Trophy className="w-4 h-4 text-yellow-500" />
            </div>
            <p className="text-xs text-gray-600 mb-2">Test your budgeting skills in an interactive 2D game</p>
            <Link href="/games/budget-challenge" target="_blank">
              <Button size="sm" className="w-full text-xs rounded-lg gradient-paisabuddy text-white">
                <Play className="w-3 h-3 mr-1" />
                Play Now
              </Button>
            </Link>
          </div>
          
            <div className="p-3 bg-gradient-to-r from-paisabuddy-mint/10 to-paisabuddy-lavender/20 rounded-lg border border-paisabuddy-mint/20">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-sm">Investment Quiz</h4>
                <Target className="w-4 h-4 text-paisabuddy-primary" />
              </div>
              <p className="text-xs text-gray-600 mb-2">Quick investment knowledge test</p>
              <Link href="/games/investment-quiz" target="_blank">
                <Button size="sm" variant="outline" className="w-full text-xs rounded-lg">
                  <Play className="w-3 h-3 mr-1" />
                  Start Quiz
                </Button>
              </Link>
            </div>

            <div className="p-3 bg-gradient-to-r from-purple-100/50 to-blue-100/50 rounded-lg border border-purple-300/50">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-sm">Investment Simulator</h4>
                <Gamepad2 className="w-4 h-4 text-purple-600" />
              </div>
              <p className="text-xs text-gray-600 mb-2">Build wealth over 20 years in 20 minutes!</p>
              <Link href="/games/investment-simulator" target="_blank">
                <Button size="sm" className="w-full text-xs rounded-lg bg-purple-600 hover:bg-purple-700 text-white">
                  <Play className="w-3 h-3 mr-1" />
                  Start Simulation
                </Button>
              </Link>
            </div>

          <div className="text-center pt-2">
            <Badge variant="secondary" className="text-xs">
              Earn 50-100+ XP per game
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
