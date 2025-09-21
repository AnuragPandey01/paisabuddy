"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Trophy, 
  Medal, 
  Star, 
  Flame, 
  Shield, 
  Target,
  Calendar,
  Zap,
  Crown,
  Diamond,
  Award,
  Lock,
  CheckCircle,
  TrendingUp,
  Calendar as CalendarIcon,
  Clock,
  RotateCcw,
  Home,
  Search,
  Mail,
  MessageSquare,
  DollarSign,
  Monitor,
  Bird
} from "lucide-react"
import Link from "next/link"
import { getUserXPData, saveUserXPData, unlockAchievement } from "@/lib/xp-manager"

interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  condition: string
  xpReward: number
  unlocked: boolean
  unlockedAt?: Date
  rarity: "common" | "rare" | "epic" | "legendary"
}

interface UserProgress {
  totalXP: number
  currentStreak: number
  longestStreak: number
  gamesPlayed: number
  perfectScores: number
  fraudsDetected: number
  lastPlayDate: string
  achievements: string[]
  level: number
}

const achievements: Achievement[] = [
  // Basic achievements
  {
    id: "first_game",
    title: "Getting Started",
    description: "Complete your first fraud detection game",
    icon: "target",
    condition: "Play any game once",
    xpReward: 50,
    unlocked: false,
    rarity: "common"
  },
  {
    id: "detective_novice",
    title: "Detective Novice",
    description: "Successfully detect 5 fraud attempts",
    icon: "search",
    condition: "Detect 5 frauds correctly",
    xpReward: 100,
    unlocked: false,
    rarity: "common"
  },
  {
    id: "security_aware",
    title: "Security Aware",
    description: "Score 80% or higher in any game",
    icon: "shield",
    condition: "Get 80%+ score in any game",
    xpReward: 75,
    unlocked: false,
    rarity: "common"
  },
  
  // Streak achievements
  {
    id: "streak_3",
    title: "On Fire!",
    description: "Play games for 3 consecutive days",
    icon: "flame",
    condition: "3-day streak",
    xpReward: 150,
    unlocked: false,
    rarity: "rare"
  },
  {
    id: "streak_7",
    title: "Dedication",
    description: "Play games for 7 consecutive days",
    icon: "star",
    condition: "7-day streak",
    xpReward: 300,
    unlocked: false,
    rarity: "rare"
  },
  {
    id: "streak_30",
    title: "Habit Former",
    description: "Play games for 30 consecutive days",
    icon: "diamond",
    condition: "30-day streak",
    xpReward: 1000,
    unlocked: false,
    rarity: "legendary"
  },

  // Perfect score achievements
  {
    id: "perfect_score",
    title: "Perfection",
    description: "Get a perfect score in any game",
    icon: "award",
    condition: "100% score in any game",
    xpReward: 200,
    unlocked: false,
    rarity: "rare"
  },
  {
    id: "perfect_streak",
    title: "Flawless",
    description: "Get perfect scores in 3 games in a row",
    icon: "star",
    condition: "3 perfect scores consecutively",
    xpReward: 500,
    unlocked: false,
    rarity: "epic"
  },

  // Game-specific achievements
  {
    id: "email_expert",
    title: "Email Expert",
    description: "Complete Email Detective game with 90%+ accuracy",
    icon: "mail",
    condition: "90%+ in Email Detective",
    xpReward: 125,
    unlocked: false,
    rarity: "rare"
  },
  {
    id: "phishing_master",
    title: "Phishing Master",
    description: "Sort 50+ emails correctly in Phishing Challenge",
    icon: "search",
    condition: "50+ correct in Phishing Challenge",
    xpReward: 175,
    unlocked: false,
    rarity: "rare"
  },
  {
    id: "chat_guardian",
    title: "Chat Guardian",
    description: "Complete all chatbot scenarios without falling for scams",
    icon: "message-square",
    condition: "Complete all chatbot scenarios safely",
    xpReward: 250,
    unlocked: false,
    rarity: "epic"
  },

  // Volume achievements
  {
    id: "enthusiast",
    title: "Fraud Fighter",
    description: "Play 10 different games",
    icon: "shield",
    condition: "Play 10 games",
    xpReward: 200,
    unlocked: false,
    rarity: "rare"
  },
  {
    id: "expert",
    title: "Security Expert",
    description: "Play 25 different games",
    icon: "medal",
    condition: "Play 25 games",
    xpReward: 400,
    unlocked: false,
    rarity: "epic"
  },
  {
    id: "master",
    title: "Fraud Master",
    description: "Play 50 different games",
    icon: "crown",
    condition: "Play 50 games",
    xpReward: 800,
    unlocked: false,
    rarity: "legendary"
  },

  // Special achievements
  {
    id: "speed_demon",
    title: "Lightning Fast",
    description: "Complete any game in under 2 minutes",
    icon: "zap",
    condition: "Complete game < 2 minutes",
    xpReward: 150,
    unlocked: false,
    rarity: "rare"
  },
  {
    id: "night_owl",
    title: "Night Guardian",
    description: "Play a game after 10 PM",
    icon: "bird",
    condition: "Play after 10 PM",
    xpReward: 75,
    unlocked: false,
    rarity: "common"
  },
  {
    id: "early_bird",
    title: "Early Bird",
    description: "Play a game before 7 AM",
    icon: "bird",
    condition: "Play before 7 AM",
    xpReward: 75,
    unlocked: false,
    rarity: "common"
  }
]

export function FraudGamificationCenter() {
  const [userProgress, setUserProgress] = useState<UserProgress>({
    totalXP: 0,
    currentStreak: 0,
    longestStreak: 0,
    gamesPlayed: 0,
    perfectScores: 0,
    fraudsDetected: 0,
    lastPlayDate: "",
    achievements: [],
    level: 1
  })
  const [selectedCategory, setSelectedCategory] = useState<"all" | "unlocked" | "locked">("all")
  const [newlyUnlocked, setNewlyUnlocked] = useState<string[]>([])

  useEffect(() => {
    loadUserProgress()
  }, [])

  const renderAchievementIcon = (iconType: string, isUnlocked: boolean) => {
    const iconClass = "w-6 h-6"
    
    if (!isUnlocked) {
      return <Lock className={iconClass} />
    }
    
    switch (iconType) {
      case "target": return <Target className={iconClass} />
      case "search": return <Search className={iconClass} />
      case "shield": return <Shield className={iconClass} />
      case "flame": return <Flame className={iconClass} />
      case "star": return <Star className={iconClass} />
      case "diamond": return <Diamond className={iconClass} />
      case "award": return <Award className={iconClass} />
      case "mail": return <Mail className={iconClass} />
      case "message-square": return <MessageSquare className={iconClass} />
      case "medal": return <Medal className={iconClass} />
      case "crown": return <Crown className={iconClass} />
      case "zap": return <Zap className={iconClass} />
      case "bird": return <Bird className={iconClass} />
      default: return <Trophy className={iconClass} />
    }
  }

  const loadUserProgress = () => {
    // Try to load from new centralized XP system first
    const centralizedData = getUserXPData()
    
    // If we have centralized data, use it
    if (centralizedData && centralizedData.totalXP > 0) {
      setUserProgress({
        totalXP: centralizedData.totalXP,
        currentStreak: centralizedData.currentStreak || 0,
        longestStreak: centralizedData.longestStreak || 0,
        gamesPlayed: centralizedData.gamesPlayed || 0,
        perfectScores: centralizedData.perfectScores || 0,
        fraudsDetected: centralizedData.fraudsDetected || 0,
        lastPlayDate: centralizedData.lastPlayDate || '',
        achievements: centralizedData.achievements || [],
        level: centralizedData.level || 1
      })
      checkForNewAchievements({
        totalXP: centralizedData.totalXP,
        currentStreak: centralizedData.currentStreak || 0,
        longestStreak: centralizedData.longestStreak || 0,
        gamesPlayed: centralizedData.gamesPlayed || 0,
        perfectScores: centralizedData.perfectScores || 0,
        fraudsDetected: centralizedData.fraudsDetected || 0,
        lastPlayDate: centralizedData.lastPlayDate || '',
        achievements: centralizedData.achievements || [],
        level: centralizedData.level || 1
      })
      return
    }
    
    // Fallback to old system if no centralized data
    const saved = localStorage.getItem("paisabuddy-fraud-progress")
    if (saved) {
      const progress = JSON.parse(saved)
      setUserProgress(progress)
      checkForNewAchievements(progress)
    }
  }

  const checkForNewAchievements = (progress: UserProgress) => {
    const newAchievements: string[] = []
    
    achievements.forEach(achievement => {
      if (!progress.achievements.includes(achievement.id)) {
        let shouldUnlock = false
        
        switch (achievement.id) {
          case "first_game":
            shouldUnlock = progress.gamesPlayed >= 1
            break
          case "detective_novice":
            shouldUnlock = progress.fraudsDetected >= 5
            break
          case "security_aware":
            shouldUnlock = progress.gamesPlayed >= 1 // Simplified check
            break
          case "streak_3":
            shouldUnlock = progress.currentStreak >= 3
            break
          case "streak_7":
            shouldUnlock = progress.currentStreak >= 7
            break
          case "streak_30":
            shouldUnlock = progress.currentStreak >= 30
            break
          case "perfect_score":
            shouldUnlock = progress.perfectScores >= 1
            break
          case "perfect_streak":
            shouldUnlock = progress.perfectScores >= 3
            break
          case "enthusiast":
            shouldUnlock = progress.gamesPlayed >= 10
            break
          case "expert":
            shouldUnlock = progress.gamesPlayed >= 25
            break
          case "master":
            shouldUnlock = progress.gamesPlayed >= 50
            break
          case "night_owl":
            shouldUnlock = new Date().getHours() >= 22
            break
          case "early_bird":
            shouldUnlock = new Date().getHours() <= 7
            break
        }
        
        if (shouldUnlock) {
          newAchievements.push(achievement.id)
        }
      }
    })
    
    if (newAchievements.length > 0) {
      const updatedProgress = {
        ...progress,
        achievements: [...progress.achievements, ...newAchievements],
        totalXP: progress.totalXP + newAchievements.reduce((sum, id) => {
          const achievement = achievements.find(a => a.id === id)
          return sum + (achievement?.xpReward || 0)
        }, 0)
      }
      
      setUserProgress(updatedProgress)
      setNewlyUnlocked(newAchievements)
      localStorage.setItem("paisabuddy-fraud-progress", JSON.stringify(updatedProgress))
    }
  }

  const getLevel = (xp: number) => {
    return Math.floor(xp / 500) + 1
  }

  const getXPForNextLevel = (currentLevel: number) => {
    return currentLevel * 500
  }

  const getXPProgress = (xp: number, level: number) => {
    const currentLevelXP = (level - 1) * 500
    const nextLevelXP = level * 500
    return ((xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100
  }

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "common": return "bg-gray-400"
      case "rare": return "bg-blue-500"
      case "epic": return "bg-purple-500"
      case "legendary": return "bg-yellow-500"
      default: return "bg-gray-400"
    }
  }

  const getRarityBorder = (rarity: string) => {
    switch (rarity) {
      case "common": return "border-gray-300"
      case "rare": return "border-blue-300"
      case "epic": return "border-purple-300"
      case "legendary": return "border-yellow-300"
      default: return "border-gray-300"
    }
  }

  const filteredAchievements = achievements.filter(achievement => {
    const isUnlocked = userProgress.achievements.includes(achievement.id)
    switch (selectedCategory) {
      case "unlocked": return isUnlocked
      case "locked": return !isUnlocked
      default: return true
    }
  })

  const resetProgress = () => {
    if (confirm("Are you sure you want to reset all progress? This cannot be undone.")) {
      localStorage.removeItem("paisabuddy-fraud-progress")
      setUserProgress({
        totalXP: 0,
        currentStreak: 0,
        longestStreak: 0,
        gamesPlayed: 0,
        perfectScores: 0,
        fraudsDetected: 0,
        lastPlayDate: "",
        achievements: [],
        level: 1
      })
      setNewlyUnlocked([])
    }
  }

  const currentLevel = getLevel(userProgress.totalXP)
  const nextLevelXP = getXPForNextLevel(currentLevel)
  const progressPercent = getXPProgress(userProgress.totalXP, currentLevel)

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Link href="/fraud">
            <Button variant="outline" size="sm">
              <Home className="w-4 h-4 mr-2" />
              Back to Fraud Training
            </Button>
          </Link>
          <Button onClick={resetProgress} variant="outline" size="sm" className="text-red-600">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset Progress
          </Button>
        </div>

        <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm mb-6">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl">Fraud Protection Achievements</CardTitle>
            <p className="text-gray-600">Track your progress and unlock rewards as you learn</p>
          </CardHeader>
        </Card>

        {/* User Progress Overview */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-500" />
                Level {currentLevel}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>XP Progress</span>
                  <span>{userProgress.totalXP} / {nextLevelXP}</span>
                </div>
                <Progress value={progressPercent} className="h-3" />
                <div className="text-xs text-gray-600">
                  {nextLevelXP - userProgress.totalXP} XP to next level
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Flame className="w-5 h-5 text-red-500" />
                Current Streak
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-3xl font-bold text-red-500 mb-2">{userProgress.currentStreak}</div>
                <div className="text-sm text-gray-600">
                  Best: {userProgress.longestStreak} days
                </div>
                {userProgress.currentStreak > 0 && (
                  <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
                    <Flame className="w-3 h-3" />
                    Keep it up!
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Medal className="w-5 h-5 text-blue-500" />
                Achievements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-500 mb-2">
                  {userProgress.achievements.length}/{achievements.length}
                </div>
                <div className="text-sm text-gray-600">
                  {Math.round((userProgress.achievements.length / achievements.length) * 100)}% Complete
                </div>
                <Progress 
                  value={(userProgress.achievements.length / achievements.length) * 100} 
                  className="h-2 mt-2" 
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Stats */}
        <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Detailed Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-indigo-600">{userProgress.gamesPlayed}</div>
                <div className="text-sm text-gray-600">Games Played</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">{userProgress.fraudsDetected}</div>
                <div className="text-sm text-gray-600">Frauds Detected</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">{userProgress.perfectScores}</div>
                <div className="text-sm text-gray-600">Perfect Scores</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">{userProgress.totalXP}</div>
                <div className="text-sm text-gray-600">Total XP</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Achievement Categories */}
        <div className="flex gap-4 mb-6">
          <Button
            variant={selectedCategory === "all" ? "default" : "outline"}
            onClick={() => setSelectedCategory("all")}
            className="flex items-center gap-2"
          >
            <Trophy className="w-4 h-4" />
            All ({achievements.length})
          </Button>
          <Button
            variant={selectedCategory === "unlocked" ? "default" : "outline"}
            onClick={() => setSelectedCategory("unlocked")}
            className="flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4" />
            Unlocked ({userProgress.achievements.length})
          </Button>
          <Button
            variant={selectedCategory === "locked" ? "default" : "outline"}
            onClick={() => setSelectedCategory("locked")}
            className="flex items-center gap-2"
          >
            <Lock className="w-4 h-4" />
            Locked ({achievements.length - userProgress.achievements.length})
          </Button>
        </div>

        {/* Achievements Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAchievements.map(achievement => {
            const isUnlocked = userProgress.achievements.includes(achievement.id)
            const isNewlyUnlocked = newlyUnlocked.includes(achievement.id)
            
            return (
              <Card 
                key={achievement.id} 
                className={`rounded-xl shadow-lg border-2 transition-all ${
                  isNewlyUnlocked ? "animate-pulse border-yellow-400 bg-yellow-50" :
                  isUnlocked ? `${getRarityBorder(achievement.rarity)} bg-white/90` :
                  "border-gray-200 bg-gray-50/90"
                } backdrop-blur-sm`}
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      isUnlocked ? "bg-white shadow-sm" : "bg-gray-200"
                    }`}>
                      {renderAchievementIcon(achievement.icon, isUnlocked)}
                    </div>
                    <div className="flex-1">
                      <CardTitle className={`text-lg ${isUnlocked ? "text-gray-900" : "text-gray-500"}`}>
                        {achievement.title}
                      </CardTitle>
                      <Badge className={`${getRarityColor(achievement.rarity)} text-white text-xs`}>
                        {achievement.rarity}
                      </Badge>
                    </div>
                    {isUnlocked && (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className={`text-sm mb-3 ${isUnlocked ? "text-gray-700" : "text-gray-500"}`}>
                    {achievement.description}
                  </p>
                  <div className="flex justify-between items-center">
                    <div className="text-xs text-gray-500">{achievement.condition}</div>
                    <Badge variant="outline" className="text-xs">
                      +{achievement.xpReward} XP
                    </Badge>
                  </div>
                  {isNewlyUnlocked && (
                    <div className="mt-3 text-center">
                      <Badge className="bg-yellow-500 text-white animate-bounce flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        Just Unlocked!
                      </Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        {filteredAchievements.length === 0 && (
          <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
            <CardContent className="text-center py-12">
              <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-600 mb-2">No achievements found</h3>
              <p className="text-gray-500">Try playing some fraud detection games to unlock achievements!</p>
            </CardContent>
          </Card>
        )}

        {/* Motivational Section */}
        <Card className="rounded-xl shadow-lg border-0 bg-gradient-to-r from-indigo-500 to-purple-600 text-white mt-6">
          <CardContent className="p-6 text-center">
            <Star className="w-12 h-12 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Keep Learning, Stay Protected!</h3>
            <p className="text-indigo-100 mb-4">
              Every game you play makes you more resilient against fraud. Keep building your knowledge!
            </p>
            <Link href="/fraud">
              <Button variant="secondary" className="bg-white text-indigo-600 hover:bg-gray-100">
                Continue Training
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}