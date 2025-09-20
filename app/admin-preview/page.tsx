"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { SandboxHeader } from "@/components/sandbox-header"
import { getSeedData, type SeedData } from "@/lib/data"
import Link from "next/link"
import { Database, BookOpen, Shield, TrendingUp, Home, Eye, Edit } from "lucide-react"

export default function AdminPreviewPage() {
  const [seedData, setSeedData] = useState<SeedData | null>(null)
  const [activeTab, setActiveTab] = useState<"stocks" | "lessons" | "fraud" | "portfolios">("stocks")

  useEffect(() => {
    getSeedData().then(setSeedData)
  }, [])

  if (!seedData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-paisabuddy-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-paisabuddy-muted">Loading admin data...</p>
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
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Preview</h1>
              <p className="text-gray-600">Read-only view of seed data for quick reference</p>
            </div>
            <div className="flex gap-3">
              <Link href="/styleguide">
                <Button variant="outline" className="rounded-xl bg-transparent">
                  <Eye className="w-4 h-4 mr-2" />
                  Styleguide
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" className="rounded-xl bg-transparent">
                  <Home className="w-4 h-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6 text-center">
                <TrendingUp className="w-8 h-8 text-paisabuddy-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{seedData.simStocks.length}</div>
                <div className="text-sm text-gray-600">Stocks</div>
              </CardContent>
            </Card>
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6 text-center">
                <BookOpen className="w-8 h-8 text-paisabuddy-mint mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{seedData.lessons.length}</div>
                <div className="text-sm text-gray-600">Lessons</div>
              </CardContent>
            </Card>
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6 text-center">
                <Shield className="w-8 h-8 text-paisabuddy-rose mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{seedData.fraudScenarios.length}</div>
                <div className="text-sm text-gray-600">Fraud Scenarios</div>
              </CardContent>
            </Card>
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6 text-center">
                <Database className="w-8 h-8 text-paisabuddy-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{seedData.starterPortfolios.length}</div>
                <div className="text-sm text-gray-600">Portfolios</div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            {[
              { id: "stocks", label: "Stocks", icon: TrendingUp },
              { id: "lessons", label: "Lessons", icon: BookOpen },
              { id: "fraud", label: "Fraud Scenarios", icon: Shield },
              { id: "portfolios", label: "Portfolios", icon: Database },
            ].map((tab) => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "default" : "outline"}
                onClick={() => setActiveTab(tab.id as any)}
                className={`rounded-xl ${activeTab === tab.id ? "gradient-paisabuddy text-white" : "bg-transparent"}`}
              >
                <tab.icon className="w-4 h-4 mr-2" />
                {tab.label}
              </Button>
            ))}
          </div>

          {/* Content */}
          <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>
                  {activeTab === "stocks" && "Stock Data"}
                  {activeTab === "lessons" && "Lesson Content"}
                  {activeTab === "fraud" && "Fraud Scenarios"}
                  {activeTab === "portfolios" && "Starter Portfolios"}
                </span>
                <Badge variant="secondary">Read Only</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activeTab === "stocks" && (
                <div className="space-y-4">
                  {seedData.simStocks.map((stock) => (
                    <div key={stock.symbol} className="p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-semibold text-lg">{stock.symbol}</div>
                        <div className="text-right">
                          <div className="font-bold">₹{stock.price}</div>
                          <div
                            className={`text-sm ${
                              (stock.change || 0) >= 0 ? "text-paisabuddy-mint" : "text-paisabuddy-rose"
                            }`}
                          >
                            {(stock.change || 0) >= 0 ? "+" : ""}
                            {stock.change || 0}%
                          </div>
                        </div>
                      </div>
                      <div className="text-gray-600">{stock.name}</div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "lessons" && (
                <div className="space-y-4">
                  {seedData.lessons.map((lesson) => (
                    <div key={lesson.id} className="p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-lg">{lesson.title}</h3>
                          <p className="text-gray-600 text-sm">{lesson.summary}</p>
                        </div>
                        <div className="text-right">
                          <Badge variant="secondary">{lesson.xp} XP</Badge>
                          <div className="text-sm text-gray-500 mt-1">{lesson.duration}</div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div>
                          <h4 className="font-medium text-sm">Slides:</h4>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {lesson.slides.map((slide, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {slide}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm">Quiz Question:</h4>
                          <p className="text-sm text-gray-700 mt-1">{lesson.quiz[0]?.q}</p>
                          <div className="text-xs text-gray-500 mt-1">
                            Correct Answer: {lesson.quiz[0]?.options[lesson.quiz[0]?.answer]}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "fraud" && (
                <div className="space-y-4">
                  {seedData.fraudScenarios.map((scenario) => (
                    <div key={scenario.id} className="p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-semibold text-lg">{scenario.title}</h3>
                        <div className="text-right text-sm">
                          <div className="text-paisabuddy-mint">+₹{scenario.reward}</div>
                          <div className="text-paisabuddy-rose">₹{scenario.penalty}</div>
                        </div>
                      </div>
                      <p className="text-gray-700 text-sm mb-3">{scenario.prompt}</p>
                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">Options:</h4>
                        {scenario.options.map((option, index) => (
                          <div
                            key={option.id}
                            className={`p-2 rounded-lg text-sm ${
                              option.id === scenario.correct
                                ? "bg-green-100 border border-green-200 text-green-800"
                                : "bg-white border border-gray-200"
                            }`}
                          >
                            {option.text}
                            {option.id === scenario.correct && (
                              <Badge className="ml-2 bg-green-600 text-white text-xs">Correct</Badge>
                            )}
                          </div>
                        ))}
                        <div className="mt-2 p-2 bg-blue-50 rounded-lg">
                          <div className="font-medium text-sm text-blue-800">Explanation:</div>
                          <div className="text-sm text-blue-700">{scenario.explanation}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "portfolios" && (
                <div className="space-y-4">
                  {seedData.starterPortfolios.map((portfolio) => (
                    <div key={portfolio.id} className="p-4 bg-gray-50 rounded-xl">
                      <h3 className="font-semibold text-lg mb-2">{portfolio.name}</h3>
                      <p className="text-gray-600 text-sm mb-3">{portfolio.description}</p>
                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">Allocation:</h4>
                        <div className="grid grid-cols-3 gap-3">
                          {portfolio.allocation.stocks && (
                            <div className="text-center p-2 bg-paisabuddy-primary/10 rounded-lg">
                              <div className="font-bold text-paisabuddy-primary">{portfolio.allocation.stocks}%</div>
                              <div className="text-xs text-gray-600">Stocks</div>
                            </div>
                          )}
                          {portfolio.allocation.mf && (
                            <div className="text-center p-2 bg-paisabuddy-mint/10 rounded-lg">
                              <div className="font-bold text-paisabuddy-mint">{portfolio.allocation.mf}%</div>
                              <div className="text-xs text-gray-600">Mutual Funds</div>
                            </div>
                          )}
                          {portfolio.allocation.cash && (
                            <div className="text-center p-2 bg-gray-100 rounded-lg">
                              <div className="font-bold text-gray-700">{portfolio.allocation.cash}%</div>
                              <div className="text-xs text-gray-600">Cash</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* JSON Preview */}
          <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Edit className="w-5 h-5" />
                Raw JSON Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-900 text-green-400 p-4 rounded-xl overflow-auto max-h-96 text-sm font-mono">
                <pre>{JSON.stringify(seedData, null, 2)}</pre>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                This data is loaded from <code className="bg-gray-100 px-2 py-1 rounded">/public/seed.json</code>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
