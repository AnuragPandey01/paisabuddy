"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { SandboxHeader } from "@/components/sandbox-header"
import { getSeedData, type SeedData } from "@/lib/data"
import PrivateRoute from "@/components/PrivateRoutes"
import { FinanceGames } from "@/components/games/finance-games"
import Link from "next/link"
import { BookOpen, Clock, Award, Play, Home, Star, GraduationCap, Gamepad2 } from "lucide-react"

export default function LearnPage() {
  const [seedData, setSeedData] = useState<SeedData | null>(null)
  const [completedLessons, setCompletedLessons] = useState<string[]>([])
  const [totalXP, setTotalXP] = useState(0)
  const [activeSection, setActiveSection] = useState<'learning' | 'games'>('learning')

  useEffect(() => {
    getSeedData().then(setSeedData)
    // Load progress from localStorage
    const saved = localStorage.getItem("paisabuddy-learning-progress")
    if (saved) {
      const progress = JSON.parse(saved)
      setCompletedLessons(progress.completedLessons || [])
      setTotalXP(progress.totalXP || 0)
    }
  }, [])

  const getLevel = (xp: number) => {
    if (xp < 100) return { level: 1, title: "Beginner" }
    if (xp < 300) return { level: 2, title: "Learner" }
    if (xp < 600) return { level: 3, title: "Explorer" }
    if (xp < 1000) return { level: 4, title: "Investor" }
    return { level: 5, title: "Expert" }
  }

  const currentLevel = getLevel(totalXP)
  const nextLevelXP = currentLevel.level === 5 ? 1000 : [100, 300, 600, 1000][currentLevel.level - 1]
  const progressToNext = currentLevel.level === 5 ? 100 : (totalXP / nextLevelXP) * 100

  if (!seedData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-paisabuddy-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-paisabuddy-muted">Loading lessons...</p>
        </div>
      </div>
    )
  }

  return (
    <PrivateRoute>
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50">
        <SandboxHeader />

      <div className="pt-20 pb-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Learn Finance</h1>
              <p className="text-gray-600">Master personal finance through interactive lessons</p>
            </div>
            <Link href="/dashboard">
              <Button variant="outline" className="rounded-xl bg-transparent">
                <Home className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
          </div>

          <div className="grid lg:grid-cols-4 gap-6">
            {/* Progress Sidebar */}
            <div className="lg:col-span-1">
              <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm mb-6">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 gradient-paisabuddy rounded-full flex items-center justify-center mx-auto mb-3">
                    <Award className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-lg">Level {currentLevel.level}</CardTitle>
                  <p className="text-sm text-gray-600">{currentLevel.title}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>XP Progress</span>
                        <span>
                          {totalXP}/{nextLevelXP}
                        </span>
                      </div>
                      <Progress value={progressToNext} className="h-2" />
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-paisabuddy-primary">{totalXP}</div>
                        <div className="text-xs text-gray-600">Total XP</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-paisabuddy-mint">{completedLessons.length}</div>
                        <div className="text-xs text-gray-600">Completed</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Section Tabs */}
              <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm mb-6">
                <CardHeader>
                  <CardTitle className="text-lg">Sections</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Button
                      variant={activeSection === 'learning' ? 'default' : 'outline'}
                      className={`w-full justify-start rounded-xl ${
                        activeSection === 'learning'
                          ? 'gradient-paisabuddy text-white'
                          : 'bg-transparent hover:bg-paisabuddy-lavender/30'
                      }`}
                      onClick={() => setActiveSection('learning')}
                    >
                      <GraduationCap className="w-4 h-4 mr-2" />
                      Learning
                    </Button>
                    <Button
                      variant={activeSection === 'games' ? 'default' : 'outline'}
                      className={`w-full justify-start rounded-xl ${
                        activeSection === 'games'
                          ? 'gradient-paisabuddy text-white'
                          : 'bg-transparent hover:bg-paisabuddy-lavender/30'
                      }`}
                      onClick={() => setActiveSection('games')}
                    >
                      <Gamepad2 className="w-4 h-4 mr-2" />
                      Games
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Learning Path */}
              <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Learning Path</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-2 bg-paisabuddy-lavender/30 rounded-lg">
                      <div className="w-2 h-2 bg-paisabuddy-mint rounded-full"></div>
                      <span className="text-sm">Basics</span>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded-lg">
                      <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                      <span className="text-sm text-gray-500">Investing</span>
                    </div>
                    <div className="flex items-center gap-3 p-2 rounded-lg">
                      <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                      <span className="text-sm text-gray-500">Advanced</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Lessons Grid */}
            <div className="lg:col-span-3">
              {activeSection === 'learning' && (
                <>
                  <div className="grid md:grid-cols-2 gap-6">
                    {seedData.lessons.map((lesson) => {
                      const isCompleted = completedLessons.includes(lesson.id)
                      return (
                        <Card
                          key={lesson.id}
                          className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all"
                        >
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <CardTitle className="text-lg mb-2">{lesson.title}</CardTitle>
                                <p className="text-sm text-gray-600 mb-3">{lesson.summary}</p>
                              </div>
                              {isCompleted && (
                                <Badge className="bg-paisabuddy-mint text-white">
                                  <Star className="w-3 h-3 mr-1" />
                                  Done
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <div className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {lesson.duration}
                              </div>
                              <div className="flex items-center gap-1">
                                <Award className="w-4 h-4" />
                                {lesson.xp} XP
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-4">
                              <div>
                                <h4 className="font-medium text-sm mb-2">What you'll learn:</h4>
                                <ul className="text-sm text-gray-600 space-y-1">
                                  {lesson.slides.slice(0, 3).map((slide, index) => (
                                    <li key={index} className="flex items-center gap-2">
                                      <div className="w-1.5 h-1.5 bg-paisabuddy-primary rounded-full"></div>
                                      {slide}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <Link href={`/learn/${lesson.id}`}>
                                <Button
                                  className={`w-full rounded-xl ${
                                    isCompleted
                                      ? "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                      : "gradient-paisabuddy text-white"
                                  }`}
                                >
                                  <Play className="w-4 h-4 mr-2" />
                                  {isCompleted ? "Review Lesson" : "Start Lesson"}
                                </Button>
                              </Link>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>

                  {/* Coming Soon */}
                  <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm mt-6">
                    <CardContent className="p-8 text-center">
                      <BookOpen className="w-12 h-12 text-paisabuddy-muted mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">More Lessons Coming Soon!</h3>
                      <p className="text-gray-600 mb-4">
                        We're constantly adding new content to help you master personal finance
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        <Badge variant="secondary">Tax Planning</Badge>
                        <Badge variant="secondary">Mutual Funds</Badge>
                        <Badge variant="secondary">Insurance</Badge>
                        <Badge variant="secondary">Retirement Planning</Badge>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {activeSection === 'games' && (
                <div className="space-y-6">
                  <FinanceGames />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
    </PrivateRoute>
  )
}
