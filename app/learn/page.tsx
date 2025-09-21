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
import { getUserXPData, getLevelFromXP, getProgressToNextLevel, migrateOldXPData, type UserXPData } from "@/lib/xp-manager"
import { XPDebugPanel } from "@/components/xp-debug-panel"

export default function LearnPage() {
  const [seedData, setSeedData] = useState<SeedData | null>(null)
  const [userXPData, setUserXPData] = useState<UserXPData | null>(null)
  const [activeSection, setActiveSection] = useState<'learning' | 'games'>('learning')
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'basics' | 'investing' | 'advanced'>('all')

  const refreshXPData = () => {
    const xpData = getUserXPData()
    setUserXPData(xpData)
    console.log('🔄 Refreshed XP data on learn page:', xpData)
  }

  useEffect(() => {
    getSeedData().then(setSeedData)
    // Load and migrate XP data on first load only
    const xpData = migrateOldXPData()
    setUserXPData(xpData)
    console.log('🚀 Initial XP data loaded on learn page:', xpData)
  }, [])

  // Add focus event listener to refresh XP when user returns to the page
  useEffect(() => {
    const handleFocus = () => {
      refreshXPData()
    }

    window.addEventListener('focus', handleFocus)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        refreshXPData()
      }
    })

    return () => {
      window.removeEventListener('focus', handleFocus)
      document.removeEventListener('visibilitychange', handleFocus)
    }
  }, [])

  const getLevel = (xp: number) => {
    return getLevelFromXP(xp)
  }

  if (!seedData || !userXPData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-paisabuddy-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-paisabuddy-muted">Loading lessons...</p>
        </div>
      </div>
    )
  }

  const currentLevel = getLevel(userXPData.totalXP)
  const progressToNext = getProgressToNextLevel(userXPData.totalXP)

  // Calculate progress for each category
  const getCategoryProgress = (category: 'basics' | 'investing' | 'advanced') => {
    if (!seedData) return { completed: 0, total: 0, percentage: 0 }
    
    const categoryLessons = seedData.lessons.filter(lesson => lesson.category === category)
    const completed = categoryLessons.filter(lesson => userXPData.completedLessons.includes(lesson.id)).length
    const total = categoryLessons.length
    const percentage = total > 0 ? (completed / total) * 100 : 0
    
    return { completed, total, percentage }
  }

  const basicsProgress = getCategoryProgress('basics')
  const investingProgress = getCategoryProgress('investing')
  const advancedProgress = getCategoryProgress('advanced')

  if (!seedData || !userXPData) {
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

      <div className="pt-8 pb-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Learn Finance</h1>
              <p className="text-gray-600">Master personal finance through interactive lessons</p>
            </div>
            {/* <Link href="/dashboard">
              <Button variant="outline" className="rounded-xl bg-transparent">
                <Home className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link> */}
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
                          {userXPData.totalXP}/{progressToNext.next}
                        </span>
                      </div>
                      <Progress value={progressToNext.percentage} className="h-2" />
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-paisabuddy-primary">{userXPData.totalXP}</div>
                        <div className="text-xs text-gray-600">Total XP</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-paisabuddy-mint">{userXPData.completedLessons.length}</div>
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
                    <div 
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                        selectedCategory === 'basics' 
                          ? 'bg-paisabuddy-mint/20 border-paisabuddy-mint border-2 shadow-md ring-2 ring-paisabuddy-mint/30' 
                          : 'bg-paisabuddy-lavender/30 border-paisabuddy-mint/20 hover:bg-paisabuddy-lavender/40 hover:border-paisabuddy-mint/40'
                      }`}
                      onClick={() => setSelectedCategory(selectedCategory === 'basics' ? 'all' : 'basics')}
                    >
                      <div className={`w-3 h-3 rounded-full ${
                        selectedCategory === 'basics' ? 'bg-paisabuddy-mint shadow-lg' : 'bg-paisabuddy-mint'
                      }`}></div>
                      <div className="flex-1">
                        <span className={`text-sm ${selectedCategory === 'basics' ? 'font-bold text-paisabuddy-mint' : 'font-medium'}`}>
                          Basics {selectedCategory === 'basics' && '✓'}
                        </span>
                        <div className="text-xs text-gray-500 mt-1">{basicsProgress.completed}/{basicsProgress.total} lessons completed</div>
                        <Progress value={basicsProgress.percentage} className="h-1 mt-2" />
                      </div>
                    </div>
                    <div 
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                        selectedCategory === 'investing' 
                          ? 'bg-blue-100 border-blue-500 border-2 shadow-md ring-2 ring-blue-300' 
                          : 'bg-blue-50 border-blue-200 hover:bg-blue-100 hover:border-blue-400'
                      }`}
                      onClick={() => setSelectedCategory(selectedCategory === 'investing' ? 'all' : 'investing')}
                    >
                      <div className={`w-3 h-3 rounded-full ${
                        selectedCategory === 'investing' ? 'bg-blue-600 shadow-lg' : 'bg-blue-500'
                      }`}></div>
                      <div className="flex-1">
                        <span className={`text-sm ${selectedCategory === 'investing' ? 'font-bold text-blue-700' : 'font-medium'}`}>
                          Investing {selectedCategory === 'investing' && '✓'}
                        </span>
                        <div className="text-xs text-gray-500 mt-1">{investingProgress.completed}/{investingProgress.total} lessons completed</div>
                        <Progress value={investingProgress.percentage} className="h-1 mt-2" />
                      </div>
                    </div>
                    <div 
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                        selectedCategory === 'advanced' 
                          ? 'bg-purple-100 border-purple-500 border-2 shadow-md ring-2 ring-purple-300' 
                          : 'border-purple-200 hover:bg-purple-50 hover:border-purple-400'
                      }`}
                      onClick={() => setSelectedCategory(selectedCategory === 'advanced' ? 'all' : 'advanced')}
                    >
                      <div className={`w-3 h-3 rounded-full ${
                        selectedCategory === 'advanced' ? 'bg-purple-600 shadow-lg' : 'bg-purple-300'
                      }`}></div>
                      <div className="flex-1">
                        <span className={`text-sm ${
                          selectedCategory === 'advanced' 
                            ? 'font-bold text-purple-700' 
                            : 'text-gray-500'
                        }`}>
                          Advanced {selectedCategory === 'advanced' && '✓'}
                        </span>
                        <div className="text-xs text-gray-400 mt-1">{advancedProgress.completed}/{advancedProgress.total} lessons completed</div>
                        <Progress value={advancedProgress.percentage} className="h-1 mt-2" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Lessons Grid */}
            <div className="lg:col-span-3">
              {activeSection === 'learning' && (
                <>
                  {/* Filter Header */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-2xl font-bold">
                        {selectedCategory === 'all' ? 'All Lessons' : 
                         selectedCategory === 'basics' ? 'Basics' :
                         selectedCategory === 'investing' ? 'Investing' :
                         'Advanced'}
                      </h2>
                      {selectedCategory !== 'all' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedCategory('all')}
                          className="text-sm"
                        >
                          Show All Lessons
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Basics Section */}
                  {(selectedCategory === 'all' || selectedCategory === 'basics') && (
                    <div className="mb-8">
                      {selectedCategory === 'all' && (
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-3 h-3 bg-paisabuddy-mint rounded-full"></div>
                          <h2 className="text-xl font-semibold">Basics</h2>
                          <Badge className="bg-paisabuddy-mint text-white">{basicsProgress.total} Lessons</Badge>
                        </div>
                      )}
                      <div className="grid md:grid-cols-2 gap-6">
                        {seedData.lessons
                          .filter(lesson => lesson.category === 'basics')
                          .map((lesson) => {
                            const isCompleted = userXPData.completedLessons.includes(lesson.id)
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
                    </div>
                  )}

                  {/* Investing Section */}
                  {(selectedCategory === 'all' || selectedCategory === 'investing') && (
                    <div className="mb-8">
                      {selectedCategory === 'all' && (
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                          <h2 className="text-xl font-semibold">Investing</h2>
                          <Badge className="bg-blue-500 text-white">{investingProgress.total} Lessons</Badge>
                        </div>
                      )}
                      <div className="grid md:grid-cols-2 gap-6">
                        {seedData.lessons
                          .filter(lesson => lesson.category === 'investing')
                          .map((lesson) => {
                            const isCompleted = userXPData.completedLessons.includes(lesson.id)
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
                                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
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
                                            : "bg-blue-500 hover:bg-blue-600 text-white"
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
                    </div>
                  )}

                  {/* Advanced Section */}
                  {(selectedCategory === 'all' || selectedCategory === 'advanced') && (
                    <div className="mb-8">
                      {selectedCategory === 'all' && (
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                          <h2 className="text-xl font-semibold">Advanced</h2>
                          <Badge className="bg-purple-500 text-white">{advancedProgress.total} Lessons</Badge>
                        </div>
                      )}
                      <div className="grid md:grid-cols-2 gap-6">
                        {seedData.lessons
                          .filter(lesson => lesson.category === 'advanced')
                          .map((lesson) => {
                            const isCompleted = userXPData.completedLessons.includes(lesson.id)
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
                                            <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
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
                                            : "bg-purple-500 hover:bg-purple-600 text-white"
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
                    </div>
                  )}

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
