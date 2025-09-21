"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  TrendingUp, 
  CreditCard, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Trophy,
  Target,
  AlertTriangle,
  PiggyBank,
  Calendar,
  Shield
} from "lucide-react"

interface CreditScenario {
  id: string
  title: string
  description: string
  options: {
    text: string
    impact: {
      score: number
      utilization?: number
      history?: number
      mix?: number
    }
    explanation: string
  }[]
}

interface CreditProfile {
  score: number
  paymentHistory: number // 35%
  utilization: number // 30%
  creditHistory: number // 15%
  creditMix: number // 10%
  newCredit: number // 10%
  month: number
}

const creditScenarios: CreditScenario[] = [
  {
    id: "first-card",
    title: "First Credit Card Application",
    description: "You're 22 years old with no credit history. Which credit card should you apply for?",
    options: [
      {
        text: "Apply for a premium card with high rewards",
        impact: { score: -20 },
        explanation: "Premium cards often reject first-time applicants, creating a hard inquiry that lowers your score."
      },
      {
        text: "Get a secured credit card with small deposit",
        impact: { score: +15, history: +10 },
        explanation: "Secured cards are perfect for building credit history with lower risk for banks."
      },
      {
        text: "Apply for multiple cards to increase chances",
        impact: { score: -30 },
        explanation: "Multiple applications create many hard inquiries, significantly hurting your new credit score."
      }
    ]
  },
  {
    id: "payment-choice",
    title: "Monthly Payment Decision",
    description: "Your credit card bill is ₹15,000. You have ₹20,000 in your account. What do you do?",
    options: [
      {
        text: "Pay minimum amount (₹1,500) to save cash",
        impact: { score: -5, utilization: +10 },
        explanation: "Paying minimum increases utilization ratio and accrues high interest charges."
      },
      {
        text: "Pay full amount immediately",
        impact: { score: +10, utilization: -15 },
        explanation: "Full payment maintains low utilization and builds excellent payment history."
      },
      {
        text: "Pay 50% now, 50% next week",
        impact: { score: +5, utilization: -8 },
        explanation: "Good approach, but paying full amount immediately is better for utilization ratio."
      }
    ]
  },
  {
    id: "credit-limit",
    title: "Credit Limit Increase Offer",
    description: "Your bank offers to increase your credit limit from ₹50,000 to ₹1,00,000. You currently use ₹30,000.",
    options: [
      {
        text: "Accept the increase",
        impact: { score: +15, utilization: -20 },
        explanation: "Higher limit reduces utilization ratio (30% to 15%), significantly improving your score."
      },
      {
        text: "Decline to avoid temptation",
        impact: { score: 0 },
        explanation: "Conservative choice, but you miss an opportunity to improve utilization ratio."
      },
      {
        text: "Accept and immediately use the extra credit",
        impact: { score: -10, utilization: +15 },
        explanation: "Using more credit increases utilization ratio, which hurts your credit score."
      }
    ]
  },
  {
    id: "loan-application",
    title: "Personal Loan Emergency",
    description: "You need ₹2,00,000 for a medical emergency. Your credit score is 720. What's your best option?",
    options: [
      {
        text: "Apply to multiple lenders for best rate",
        impact: { score: -25 },
        explanation: "Multiple loan applications create too many hard inquiries in short time."
      },
      {
        text: "Research and apply to 1-2 reputable lenders",
        impact: { score: -5, mix: +5 },
        explanation: "Smart approach - minimal inquiries while adding to your credit mix responsibly."
      },
      {
        text: "Max out all credit cards instead",
        impact: { score: -30, utilization: +40 },
        explanation: "Maxing out cards severely hurts utilization ratio and your credit score."
      }
    ]
  },
  {
    id: "old-card",
    title: "Old Credit Card Decision",
    description: "You have an old credit card with ₹500 annual fee that you rarely use. What should you do?",
    options: [
      {
        text: "Cancel the card to save money",
        impact: { score: -15, history: -10 },
        explanation: "Closing old accounts reduces credit history length and available credit."
      },
      {
        text: "Keep it open with small monthly purchases",
        impact: { score: +10, history: +5 },
        explanation: "Keeping old accounts maintains credit history length and utilization ratio."
      },
      {
        text: "Downgrade to no-fee version of same card",
        impact: { score: +5, history: +5 },
        explanation: "Smart move - maintains credit history while eliminating fees."
      }
    ]
  }
]

export function CreditScoreHero() {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'completed'>('menu')
  const [profile, setProfile] = useState<CreditProfile>({
    score: 300,
    paymentHistory: 0,
    utilization: 90,
    creditHistory: 0,
    creditMix: 0,
    newCredit: 0,
    month: 1
  })
  const [currentScenario, setCurrentScenario] = useState(0)
  const [scenariosCompleted, setScenariosCompleted] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const [lastChoice, setLastChoice] = useState<string>('')

  const startGame = () => {
    setGameState('playing')
    setProfile({
      score: 300,
      paymentHistory: 0,
      utilization: 90,
      creditHistory: 0,
      creditMix: 0,
      newCredit: 0,
      month: 1
    })
    setCurrentScenario(0)
    setScenariosCompleted(0)
    setShowResult(false)
    setLastChoice('')
  }

  const makeChoice = (optionIndex: number) => {
    const scenario = creditScenarios[currentScenario]
    const option = scenario.options[optionIndex]
    
    setProfile(prev => {
      const newProfile = { ...prev }
      newProfile.score = Math.max(300, Math.min(850, prev.score + option.impact.score))
      newProfile.utilization = Math.max(0, Math.min(100, prev.utilization + (option.impact.utilization || 0)))
      newProfile.creditHistory = Math.max(0, Math.min(100, prev.creditHistory + (option.impact.history || 0)))
      newProfile.creditMix = Math.max(0, Math.min(100, prev.creditMix + (option.impact.mix || 0)))
      newProfile.month = prev.month + 3 // Each scenario = 3 months
      
      // Update payment history based on score changes
      if (option.impact.score > 0) {
        newProfile.paymentHistory = Math.min(100, prev.paymentHistory + 15)
      } else if (option.impact.score < 0) {
        newProfile.paymentHistory = Math.max(0, prev.paymentHistory - 5)
      }
      
      return newProfile
    })
    
    setLastChoice(option.explanation)
    setShowResult(true)
    setScenariosCompleted(prev => prev + 1)
    
    setTimeout(() => {
      if (currentScenario >= creditScenarios.length - 1) {
        setGameState('completed')
      } else {
        setCurrentScenario(prev => prev + 1)
        setShowResult(false)
        setLastChoice('')
      }
    }, 3000)
  }

  const getCreditRating = (score: number) => {
    if (score >= 800) return { text: "Excellent", color: "text-green-600", bg: "bg-green-50" }
    if (score >= 740) return { text: "Very Good", color: "text-blue-600", bg: "bg-blue-50" }
    if (score >= 670) return { text: "Good", color: "text-yellow-600", bg: "bg-yellow-50" }
    if (score >= 580) return { text: "Fair", color: "text-orange-600", bg: "bg-orange-50" }
    return { text: "Poor", color: "text-red-600", bg: "bg-red-50" }
  }

  const getXPReward = () => {
    const finalScore = profile.score
    if (finalScore >= 800) return 200
    if (finalScore >= 700) return 150
    if (finalScore >= 600) return 100
    return 50
  }

  if (gameState === 'menu') {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-8 h-8 text-blue-600" />
          </div>
          <CardTitle className="text-2xl mb-2">Credit Score Hero</CardTitle>
          <p className="text-muted-foreground">
            Build your credit score from 300 to 800+ through smart financial decisions over 24 months!
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <CreditCard className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <h3 className="font-semibold">Payment History</h3>
              <p className="text-sm text-muted-foreground">35% of your score</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Target className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <h3 className="font-semibold">Credit Utilization</h3>
              <p className="text-sm text-muted-foreground">30% of your score</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <h3 className="font-semibold">Credit History</h3>
              <p className="text-sm text-muted-foreground">15% of your score</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="font-semibold">Learn Credit Management:</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Payment history impact (35% of score)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Credit utilization optimization (keep under 30%)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Credit mix and account management
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Hard inquiry impact and timing
              </li>
            </ul>
          </div>

          <Button onClick={startGame} className="w-full" size="lg">
            <Target className="w-4 h-4 mr-2" />
            Start Credit Journey
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (gameState === 'completed') {
    const rating = getCreditRating(profile.score)
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-8 h-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl mb-2">Credit Journey Complete!</CardTitle>
          <p className="text-muted-foreground">You've navigated 24 months of credit decisions</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${rating.bg}`}>
              <div className={`text-3xl font-bold ${rating.color}`}>{profile.score}</div>
              <div className={`text-sm ${rating.color}`}>{rating.text}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Payment History:</span>
                <span className="font-semibold">{profile.paymentHistory}%</span>
              </div>
              <Progress value={profile.paymentHistory} className="h-2" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Credit Utilization:</span>
                <span className="font-semibold">{profile.utilization}%</span>
              </div>
              <Progress value={100 - profile.utilization} className="h-2" />
            </div>
          </div>

          <Alert>
            <Trophy className="w-4 h-4" />
            <AlertDescription>
              You earned <strong>{getXPReward()} XP</strong> for building your credit score to {profile.score}!
            </AlertDescription>
          </Alert>

          <div className="flex gap-3">
            <Button onClick={startGame} variant="outline" className="flex-1">
              New Journey
            </Button>
            <Button onClick={() => setGameState('menu')} className="flex-1">
              Main Menu
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  const scenario = creditScenarios[currentScenario]
  const rating = getCreditRating(profile.score)

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Credit Score Hero - Month {profile.month}
          </CardTitle>
          <div className={`flex items-center gap-2 px-3 py-1 rounded-lg ${rating.bg}`}>
            <span className={`text-lg font-bold ${rating.color}`}>{profile.score}</span>
            <span className={`text-xs ${rating.color}`}>{rating.text}</span>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Payment History:</span>
              <span>{profile.paymentHistory}%</span>
            </div>
            <Progress value={profile.paymentHistory} className="h-1.5" />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Credit Utilization:</span>
              <span>{profile.utilization}%</span>
            </div>
            <Progress value={100 - profile.utilization} className="h-1.5" />
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {showResult ? (
          <Alert>
            <CheckCircle className="w-4 h-4" />
            <AlertDescription>
              <strong>Result:</strong> {lastChoice}
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4">
            <Alert>
              <Shield className="w-4 h-4" />
              <AlertDescription>
                <strong>Scenario {currentScenario + 1}:</strong> {scenario.title}
              </AlertDescription>
            </Alert>

            <Card className="border-2">
              <CardContent className="pt-6">
                <p className="text-sm mb-4">{scenario.description}</p>
                
                <div className="space-y-3">
                  {scenario.options.map((option, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className="w-full text-left justify-start h-auto p-4"
                      onClick={() => makeChoice(index)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-sm font-semibold text-blue-600">{index + 1}</span>
                        </div>
                        <span className="text-sm">{option.text}</span>
                      </div>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </CardContent>
    </Card>
  )
}