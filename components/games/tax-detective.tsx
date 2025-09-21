"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"
import { 
  Calculator, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Trophy,
  Search,
  AlertTriangle,
  PiggyBank,
  Receipt,
  Target
} from "lucide-react"

interface TaxScenario {
  id: string
  persona: string
  income: number
  hra: number
  pf: number
  insurance: number
  homeLoan: number
  correctTax: number
  deductions: {
    section80C: number
    section80D: number
    hraExemption: number
    homeLoanInterest: number
  }
}

interface TaxSlab {
  min: number
  max: number
  rate: number
}

const taxSlabs: TaxSlab[] = [
  { min: 0, max: 250000, rate: 0 },
  { min: 250000, max: 500000, rate: 5 },
  { min: 500000, max: 1000000, rate: 20 },
  { min: 1000000, max: Infinity, rate: 30 }
]

export function TaxDetective() {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'completed'>('menu')
  const [currentScenario, setCurrentScenario] = useState<TaxScenario | null>(null)
  const [userAnswer, setUserAnswer] = useState('')
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(1)
  const [casesCompleted, setCasesCompleted] = useState(0)
  const [timeLeft, setTimeLeft] = useState(180) // 3 minutes
  const [showHint, setShowHint] = useState(false)

  const generateScenario = (): TaxScenario => {
    const personas = [
      { name: 'Software Engineer', baseIncome: 800000 },
      { name: 'Teacher', baseIncome: 500000 },
      { name: 'Freelancer', baseIncome: 600000 },
      { name: 'Doctor', baseIncome: 1200000 },
      { name: 'Manager', baseIncome: 1000000 }
    ]
    
    const persona = personas[Math.floor(Math.random() * personas.length)]
    const income = persona.baseIncome + Math.floor(Math.random() * 200000)
    const hra = Math.floor(income * 0.3 * Math.random())
    const pf = Math.min(Math.floor(income * 0.12), 150000)
    const insurance = Math.floor(Math.random() * 25000) + 5000
    const homeLoan = Math.floor(Math.random() * 200000)

    // Calculate deductions
    const section80C = Math.min(pf + Math.floor(Math.random() * 50000), 150000)
    const section80D = Math.min(insurance, 25000)
    const hraExemption = Math.min(hra, income * 0.4, hra - (income * 0.1))
    const homeLoanInterest = Math.min(homeLoan, 200000)

    // Calculate tax
    const taxableIncome = income - section80C - section80D - hraExemption - homeLoanInterest
    let tax = 0
    
    for (const slab of taxSlabs) {
      if (taxableIncome > slab.min) {
        const taxableAmount = Math.min(taxableIncome - slab.min, slab.max - slab.min)
        tax += (taxableAmount * slab.rate) / 100
      }
    }

    // Add 4% cess
    tax = tax * 1.04

    return {
      id: Math.random().toString(36).substr(2, 9),
      persona: persona.name,
      income,
      hra,
      pf,
      insurance,
      homeLoan,
      correctTax: Math.round(tax),
      deductions: {
        section80C,
        section80D,
        hraExemption,
        homeLoanInterest
      }
    }
  }

  const startGame = () => {
    setGameState('playing')
    setScore(0)
    setLevel(1)
    setCasesCompleted(0)
    setTimeLeft(180)
    setCurrentScenario(generateScenario())
    setUserAnswer('')
    setShowHint(false)
  }

  const submitAnswer = () => {
    if (!currentScenario || !userAnswer) return

    const userTax = parseInt(userAnswer)
    const correctTax = currentScenario.correctTax
    const difference = Math.abs(userTax - correctTax)
    const accuracy = Math.max(0, 100 - (difference / correctTax) * 100)

    if (accuracy >= 90) {
      setScore(prev => prev + 100)
    } else if (accuracy >= 75) {
      setScore(prev => prev + 75)
    } else if (accuracy >= 50) {
      setScore(prev => prev + 50)
    } else {
      setScore(prev => prev + 10)
    }

    setCasesCompleted(prev => prev + 1)
    
    if (casesCompleted >= 4) {
      setGameState('completed')
      return
    }

    setTimeout(() => {
      setCurrentScenario(generateScenario())
      setUserAnswer('')
      setShowHint(false)
    }, 2000)
  }

  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000)
      return () => clearTimeout(timer)
    } else if (timeLeft === 0) {
      setGameState('completed')
    }
  }, [gameState, timeLeft])

  const getXPReward = () => {
    return Math.floor(score / 10) + (casesCompleted * 20)
  }

  if (gameState === 'menu') {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calculator className="w-8 h-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl mb-2">Tax Detective</CardTitle>
          <p className="text-muted-foreground">
            Help different personas calculate their income tax correctly. Find deductions and compute accurate tax amounts!
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <FileText className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <h3 className="font-semibold">Analyze Income</h3>
              <p className="text-sm text-muted-foreground">Review salary & allowances</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <PiggyBank className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <h3 className="font-semibold">Find Deductions</h3>
              <p className="text-sm text-muted-foreground">80C, 80D, HRA exemptions</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <Target className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <h3 className="font-semibold">Calculate Tax</h3>
              <p className="text-sm text-muted-foreground">Apply correct tax slabs</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="font-semibold">Tax Concepts You'll Learn:</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Income tax slabs (0%, 5%, 20%, 30%)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Section 80C deductions (₹1.5L limit)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                HRA exemption calculations
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Home loan interest benefits
              </li>
            </ul>
          </div>

          <Button onClick={startGame} className="w-full" size="lg">
            <Search className="w-4 h-4 mr-2" />
            Start Tax Investigation
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (gameState === 'completed') {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-8 h-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl mb-2">Investigation Complete!</CardTitle>
          <p className="text-muted-foreground">Excellent work solving tax cases!</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{score}</div>
              <div className="text-sm text-muted-foreground">Total Score</div>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{casesCompleted}</div>
              <div className="text-sm text-muted-foreground">Cases Solved</div>
            </div>
          </div>

          <Alert>
            <Trophy className="w-4 h-4" />
            <AlertDescription>
              You earned <strong>{getXPReward()} XP</strong> for mastering tax calculations!
            </AlertDescription>
          </Alert>

          <div className="flex gap-3">
            <Button onClick={startGame} variant="outline" className="flex-1">
              New Cases
            </Button>
            <Button onClick={() => setGameState('menu')} className="flex-1">
              Main Menu
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            Tax Detective - Case {casesCompleted + 1}
          </CardTitle>
          <Badge variant="outline">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</Badge>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-green-600">{score}</div>
            <div className="text-xs text-muted-foreground">Score</div>
          </div>
          <div>
            <div className="text-lg font-bold text-blue-600">{casesCompleted}</div>
            <div className="text-xs text-muted-foreground">Solved</div>
          </div>
          <div>
            <div className="text-lg font-bold text-purple-600">{5 - casesCompleted}</div>
            <div className="text-xs text-muted-foreground">Remaining</div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {currentScenario && (
          <div className="space-y-4">
            <Alert>
              <FileText className="w-4 h-4" />
              <AlertDescription>
                <strong>New Case:</strong> {currentScenario.persona} needs help calculating annual income tax
              </AlertDescription>
            </Alert>

            <Card className="border-2">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Income Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Annual Salary:</span>
                      <span className="font-semibold">₹{currentScenario.income.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>HRA Received:</span>
                      <span className="font-semibold">₹{currentScenario.hra.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>PF Contribution:</span>
                      <span className="font-semibold">₹{currentScenario.pf.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Health Insurance:</span>
                      <span className="font-semibold">₹{currentScenario.insurance.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {currentScenario.homeLoan > 0 && (
                  <div className="pt-2 border-t">
                    <div className="flex justify-between text-sm">
                      <span>Home Loan Interest:</span>
                      <span className="font-semibold">₹{currentScenario.homeLoan.toLocaleString()}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-semibold">Calculate Annual Tax:</label>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowHint(!showHint)}
                >
                  {showHint ? 'Hide' : 'Show'} Hint
                </Button>
              </div>
              
              {showHint && (
                <Alert>
                  <AlertTriangle className="w-4 h-4" />
                  <AlertDescription className="text-sm">
                    <strong>Hint:</strong> Calculate taxable income after deductions (80C: ₹1.5L, 80D: ₹25K, HRA exemption). 
                    Apply tax slabs: 0% (0-2.5L), 5% (2.5-5L), 20% (5-10L), 30% (10L+). Add 4% cess.
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex gap-3">
                <div className="flex-1">
                  <Input
                    type="number"
                    placeholder="Enter tax amount (₹)"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    className="text-lg"
                  />
                </div>
                <Button onClick={submitAnswer} disabled={!userAnswer}>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Submit
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}