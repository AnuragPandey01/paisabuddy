"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Trophy, Target, Home, RotateCcw, Star } from "lucide-react"
import Link from "next/link"

interface Item {
  id: string
  name: string
  cost: number
  category: "need" | "want"
  icon: string
}

interface GameState {
  budget: number
  spent: number
  items: Item[]
  selectedItems: Item[]
  level: number
  score: number
  completed: boolean
}

const gameItems: Item[] = [
  { id: "1", name: "Rent", cost: 1200, category: "need", icon: "🏠" },
  { id: "2", name: "Groceries", cost: 400, category: "need", icon: "🛒" },
  { id: "3", name: "Gaming Console", cost: 500, category: "want", icon: "🎮" },
  { id: "4", name: "Designer Shoes", cost: 300, category: "want", icon: "👟" },
  { id: "5", name: "Utilities", cost: 150, category: "need", icon: "💡" },
  { id: "6", name: "Transportation", cost: 200, category: "need", icon: "🚗" },
  { id: "7", name: "Coffee Subscription", cost: 50, category: "want", icon: "☕" },
  { id: "8", name: "Health Insurance", cost: 300, category: "need", icon: "🏥" },
  { id: "9", name: "Netflix", cost: 15, category: "want", icon: "📺" },
  { id: "10", name: "Emergency Savings", cost: 200, category: "need", icon: "💰" }
]

export default function BudgetChallengePage() {
  const [gameState, setGameState] = useState<GameState>({
    budget: 2500,
    spent: 0,
    items: gameItems,
    selectedItems: [],
    level: 1,
    score: 0,
    completed: false
  })

  const [draggedItem, setDraggedItem] = useState<Item | null>(null)
  const [gameMessage, setGameMessage] = useState("")

  const handleDragStart = (item: Item) => {
    setDraggedItem(item)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, zone: "budget" | "remove") => {
    e.preventDefault()
    if (!draggedItem) return

    if (zone === "budget") {
      // Add item to budget
      if (!gameState.selectedItems.find(item => item.id === draggedItem.id)) {
        const newSpent = gameState.spent + draggedItem.cost
        if (newSpent <= gameState.budget) {
          setGameState(prev => ({
            ...prev,
            selectedItems: [...prev.selectedItems, draggedItem],
            spent: newSpent
          }))
          setGameMessage(`Added ${draggedItem.name} to your budget!`)
        } else {
          setGameMessage("Not enough budget remaining!")
        }
      }
    } else if (zone === "remove") {
      // Remove item from budget
      const existingItem = gameState.selectedItems.find(item => item.id === draggedItem.id)
      if (existingItem) {
        setGameState(prev => ({
          ...prev,
          selectedItems: prev.selectedItems.filter(item => item.id !== draggedItem.id),
          spent: prev.spent - existingItem.cost
        }))
        setGameMessage(`Removed ${draggedItem.name} from your budget!`)
      }
    }

    setDraggedItem(null)
    setTimeout(() => setGameMessage(""), 3000)
  }

  const calculateScore = () => {
    const needs = gameState.selectedItems.filter(item => item.category === "need")
    const wants = gameState.selectedItems.filter(item => item.category === "want")
    const remainingBudget = gameState.budget - gameState.spent
    
    let score = 0
    score += needs.length * 20 // 20 points per need
    score += Math.min(wants.length, 2) * 10 // 10 points per want (max 2)
    score += Math.floor(remainingBudget / 10) // 1 point per $10 saved
    
    return Math.max(0, score)
  }

  const finishGame = () => {
    const finalScore = calculateScore()
    setGameState(prev => ({
      ...prev,
      score: finalScore,
      completed: true
    }))

    // Save XP to localStorage
    const saved = localStorage.getItem("paisabuddy-learning-progress")
    const progress = saved ? JSON.parse(saved) : { totalXP: 0, completedLessons: [] }
    progress.totalXP = (progress.totalXP || 0) + Math.min(finalScore, 100)
    localStorage.setItem("paisabuddy-learning-progress", JSON.stringify(progress))
  }

  const resetGame = () => {
    setGameState({
      budget: 2500,
      spent: 0,
      items: gameItems,
      selectedItems: [],
      level: 1,
      score: 0,
      completed: false
    })
    setGameMessage("")
  }

  const getRemainingBudget = () => gameState.budget - gameState.spent
  const getBudgetPercentage = () => (gameState.spent / gameState.budget) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <div className="max-w-6xl mx-auto">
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
              <h1 className="text-2xl font-bold text-gray-900">Budget Challenge</h1>
              <p className="text-gray-600">Drag and drop items to create your perfect budget!</p>
            </div>
          </div>
          <Button onClick={resetGame} variant="outline" size="sm">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset Game
          </Button>
        </div>

        {/* Game Message */}
        {gameMessage && (
          <div className="bg-blue-100 border border-blue-300 text-blue-800 px-4 py-2 rounded-lg mb-4 text-center">
            {gameMessage}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Budget Overview */}
          <div className="lg:col-span-1">
            <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm mb-4">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  Your Budget
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Monthly Budget</span>
                      <span className="font-bold">${gameState.budget}</span>
                    </div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Spent</span>
                      <span className="text-red-600">${gameState.spent}</span>
                    </div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Remaining</span>
                      <span className="text-green-600">${getRemainingBudget()}</span>
                    </div>
                    <Progress value={getBudgetPercentage()} className="h-3" />
                  </div>
                  
                  {!gameState.completed ? (
                    <Button onClick={finishGame} className="w-full">
                      Finish Budget
                    </Button>
                  ) : (
                    <div className="text-center space-y-2">
                      <div className="flex items-center justify-center gap-2">
                        <Star className="w-5 h-5 text-yellow-500" />
                        <span className="text-lg font-bold">Score: {gameState.score}</span>
                      </div>
                      <Badge className="bg-green-500">
                        +{Math.min(gameState.score, 100)} XP Earned!
                      </Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Selected Items */}
            <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg">Your Budget Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div 
                  className="min-h-[200px] border-2 border-dashed border-green-300 rounded-lg p-4 bg-green-50"
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, "budget")}
                >
                  {gameState.selectedItems.length === 0 ? (
                    <p className="text-center text-gray-500 text-sm">
                      Drag items here to add them to your budget
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {gameState.selectedItems.map(item => (
                        <div 
                          key={item.id}
                          className="flex items-center justify-between p-2 bg-white rounded-lg shadow-sm border cursor-move"
                          draggable
                          onDragStart={() => handleDragStart(item)}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{item.icon}</span>
                            <span className="text-sm font-medium">{item.name}</span>
                            <Badge variant={item.category === "need" ? "default" : "secondary"} className="text-xs">
                              {item.category}
                            </Badge>
                          </div>
                          <span className="text-sm font-bold">${item.cost}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Available Items */}
          <div className="lg:col-span-2">
            <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg">Available Items</CardTitle>
                <p className="text-sm text-gray-600">Drag items to your budget or to the remove zone</p>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  {gameState.items.map(item => (
                    <div
                      key={item.id}
                      className={`p-4 border-2 rounded-lg cursor-move transition-all hover:shadow-md ${
                        gameState.selectedItems.find(selected => selected.id === item.id)
                          ? "border-green-300 bg-green-50"
                          : "border-gray-200 bg-white hover:border-gray-300"
                      }`}
                      draggable
                      onDragStart={() => handleDragStart(item)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{item.icon}</span>
                          <div>
                            <h4 className="font-medium">{item.name}</h4>
                            <Badge variant={item.category === "need" ? "default" : "secondary"} className="text-xs">
                              {item.category}
                            </Badge>
                          </div>
                        </div>
                        <span className="text-lg font-bold">${item.cost}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Remove Zone */}
                <div 
                  className="border-2 border-dashed border-red-300 rounded-lg p-6 bg-red-50 text-center"
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, "remove")}
                >
                  <Target className="w-8 h-8 text-red-400 mx-auto mb-2" />
                  <p className="text-red-600 font-medium">Drop here to remove from budget</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Game Rules */}
        <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm mt-6">
          <CardHeader>
            <CardTitle className="text-lg">How to Play</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div>
                <h4 className="font-medium mb-2">🎯 Goal</h4>
                <p>Create a balanced budget that covers your needs while staying within your $2,500 monthly budget.</p>
              </div>
              <div>
                <h4 className="font-medium mb-2">🏆 Scoring</h4>
                <p>Earn points for including needs (20 pts each), some wants (10 pts each), and saving money (1 pt per $10).</p>
              </div>
              <div>
                <h4 className="font-medium mb-2">🎮 Controls</h4>
                <p>Drag items from the available list to your budget. Drag items to the red zone to remove them.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}