"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Mail, 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Clock,
  Trophy,
  Home,
  RotateCcw
} from "lucide-react"
import Link from "next/link"

interface EmailEvidence {
  id: string
  type: "red_flag" | "safe_indicator"
  text: string
  points: number
}

interface FraudEmail {
  id: string
  from: string
  subject: string
  body: string
  isFraud: boolean
  evidence: EmailEvidence[]
  difficulty: "easy" | "medium" | "hard"
}

const fraudEmails: FraudEmail[] = [
  {
    id: "1",
    from: "security@sbi-bank.com",
    subject: "URGENT: Your Account Will Be Closed in 24 Hours",
    body: `Dear Customer,

Your SBI account has been temporarily suspended due to suspicious activity. To avoid permanent closure, please verify your details immediately.

Click here to verify: www.sbi-verify-account.netlify.app/login

Username: _______
Password: _______
OTP: _______

If you don't verify within 24 hours, your account will be permanently closed.

Thank you,
SBI Security Team`,
    isFraud: true,
    evidence: [
      { id: "1", type: "red_flag", text: "Suspicious domain (netlify.app instead of onlinesbi.com)", points: 20 },
      { id: "2", type: "red_flag", text: "Asks for password and OTP in email", points: 25 },
      { id: "3", type: "red_flag", text: "Creates urgency with 24-hour deadline", points: 15 },
      { id: "4", type: "red_flag", text: "Generic greeting 'Dear Customer'", points: 10 }
    ],
    difficulty: "easy"
  },
  {
    id: "2", 
    from: "noreply@amazon.in",
    subject: "Order Confirmation - ₹89,999 iPhone Purchase",
    body: `Hello,

Your order for iPhone 15 Pro Max (₹89,999) has been confirmed.

Order ID: AMZ789456123
Delivery: Tomorrow

If you didn't place this order, click here to cancel:
amazon-security.tk/cancel-order

Your Amazon Team`,
    isFraud: true,
    evidence: [
      { id: "1", type: "red_flag", text: "Suspicious domain (.tk is often used for fraud)", points: 25 },
      { id: "2", type: "red_flag", text: "High-value unexpected purchase", points: 20 },
      { id: "3", type: "red_flag", text: "Creates panic to make quick decisions", points: 15 }
    ],
    difficulty: "medium"
  },
  {
    id: "3",
    from: "alerts@hdfcbank.com",
    subject: "Transaction Alert - Account Debited",
    body: `Dear Mr. Sharma,

Your HDFC Bank Account XXXX1234 has been debited with ₹2,500.

Date: 21 Sep 2025, 2:45 PM
Transaction: UPI/Google Pay
Reference: HDF123456789

Available Balance: ₹15,430

For any queries, call 1800-425-4332 or visit www.hdfcbank.com

This is an automated message. Please do not reply.

HDFC Bank`,
    isFraud: false,
    evidence: [
      { id: "1", type: "safe_indicator", text: "Official HDFC domain", points: 15 },
      { id: "2", type: "safe_indicator", text: "Proper transaction details", points: 10 },
      { id: "3", type: "safe_indicator", text: "Official customer service number", points: 10 },
      { id: "4", type: "safe_indicator", text: "Doesn't ask for any information", points: 15 }
    ],
    difficulty: "easy"
  }
]

export function EmailDetectiveGame() {
  const [currentEmail, setCurrentEmail] = useState<FraudEmail | null>(null)
  const [foundEvidence, setFoundEvidence] = useState<string[]>([])
  const [gameCompleted, setGameCompleted] = useState(false)
  const [verdict, setVerdict] = useState<"fraud" | "safe" | null>(null)
  const [showResults, setShowResults] = useState(false)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes
  const [gameStarted, setGameStarted] = useState(false)

  useEffect(() => {
    if (gameStarted && timeLeft > 0 && !gameCompleted) {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1)
      }, 1000)
      return () => clearInterval(timer)
    } else if (timeLeft === 0) {
      finishGame()
    }
  }, [gameStarted, timeLeft, gameCompleted])

  const startGame = () => {
    const randomEmail = fraudEmails[Math.floor(Math.random() * fraudEmails.length)]
    setCurrentEmail(randomEmail)
    setFoundEvidence([])
    setGameCompleted(false)
    setVerdict(null)
    setShowResults(false)
    setScore(0)
    setTimeLeft(300)
    setGameStarted(true)
  }

  const resetGame = () => {
    setCurrentEmail(null)
    setFoundEvidence([])
    setGameCompleted(false)
    setVerdict(null)
    setShowResults(false)
    setScore(0)
    setTimeLeft(300)
    setGameStarted(false)
  }

  const toggleEvidence = (evidenceId: string) => {
    if (foundEvidence.includes(evidenceId)) {
      setFoundEvidence(prev => prev.filter(id => id !== evidenceId))
    } else {
      setFoundEvidence(prev => [...prev, evidenceId])
    }
  }

  const submitVerdict = (userVerdict: "fraud" | "safe") => {
    setVerdict(userVerdict)
    finishGame()
  }

  const finishGame = () => {
    if (!currentEmail) return

    let finalScore = 0
    
    // Points for correct evidence
    foundEvidence.forEach(evidenceId => {
      const evidence = currentEmail.evidence.find(e => e.id === evidenceId)
      if (evidence) {
        finalScore += evidence.points
      }
    })

    // Bonus for correct verdict
    if (verdict) {
      const correctVerdict = currentEmail.isFraud ? "fraud" : "safe"
      if (verdict === correctVerdict) {
        finalScore += 50
      } else {
        finalScore = Math.max(0, finalScore - 25)
      }
    }

    // Time bonus
    if (timeLeft > 0) {
      finalScore += Math.floor(timeLeft / 10)
    }

    setScore(finalScore)
    setGameCompleted(true)
    setShowResults(true)

    // Save to localStorage
    const saved = localStorage.getItem("paisabuddy-learning-progress")
    const progress = saved ? JSON.parse(saved) : { totalXP: 0, completedLessons: [] }
    progress.totalXP = (progress.totalXP || 0) + Math.min(finalScore, 150)
    localStorage.setItem("paisabuddy-learning-progress", JSON.stringify(progress))
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  if (!currentEmail) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link href="/fraud">
              <Button variant="outline" size="sm">
                <Home className="w-4 h-4 mr-2" />
                Back to Fraud Training
              </Button>
            </Link>
          </div>

          <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Email Detective Game</CardTitle>
              <p className="text-gray-600">Investigate suspicious emails and find evidence of fraud</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-bold text-blue-800">🕵️ Investigate</h3>
                  <p className="text-sm text-blue-600">Examine emails for fraud indicators</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <h3 className="font-bold text-purple-800">🔍 Find Evidence</h3>
                  <p className="text-sm text-purple-600">Click on suspicious elements</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <h3 className="font-bold text-green-800">⚖️ Make Verdict</h3>
                  <p className="text-sm text-green-600">Decide if email is fraud or safe</p>
                </div>
              </div>

              <div className="text-center">
                <h3 className="font-bold text-lg mb-4">How to Play:</h3>
                <ul className="text-left max-w-md mx-auto space-y-2 text-sm text-gray-600">
                  <li>• You have 5 minutes to investigate an email</li>
                  <li>• Click on suspicious elements to collect evidence</li>
                  <li>• Find red flags for fraud emails</li>
                  <li>• Look for safe indicators in legitimate emails</li>
                  <li>• Make your final verdict: Fraud or Safe</li>
                  <li>• Earn points based on accuracy and speed</li>
                </ul>
              </div>

              <div className="text-center">
                <Button onClick={startGame} className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3">
                  <Eye className="w-5 h-5 mr-2" />
                  Start Investigation
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (showResults) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link href="/fraud">
              <Button variant="outline" size="sm">
                <Home className="w-4 h-4 mr-2" />
                Back to Fraud Training
              </Button>
            </Link>
            <Button onClick={resetGame} variant="outline" size="sm">
              <RotateCcw className="w-4 h-4 mr-2" />
              Play Again
            </Button>
          </div>

          <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Investigation Complete!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900 mb-2">{score} Points</div>
                <Badge className="bg-green-500 text-white px-4 py-2">
                  +{Math.min(score, 150)} XP Earned!
                </Badge>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-bold text-lg">Your Analysis:</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Email Verdict:</span>
                      <Badge variant={verdict === (currentEmail.isFraud ? "fraud" : "safe") ? "default" : "destructive"}>
                        {verdict === (currentEmail.isFraud ? "fraud" : "safe") ? "✓ Correct" : "✗ Wrong"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Evidence Found:</span>
                      <span>{foundEvidence.length}/{currentEmail.evidence.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Time Remaining:</span>
                      <span>{formatTime(timeLeft)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-bold text-lg">All Evidence:</h3>
                  <div className="space-y-2">
                    {currentEmail.evidence.map(evidence => (
                      <div key={evidence.id} className={`p-2 rounded-lg border ${
                        foundEvidence.includes(evidence.id) 
                          ? "bg-green-50 border-green-300" 
                          : "bg-gray-50 border-gray-300"
                      }`}>
                        <div className="flex items-center gap-2">
                          {foundEvidence.includes(evidence.id) ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <XCircle className="w-4 h-4 text-gray-400" />
                          )}
                          <span className="text-sm">{evidence.text}</span>
                          <Badge variant="secondary" className="text-xs">
                            {evidence.points}pts
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="text-center">
                <h3 className="font-bold text-lg mb-2">
                  This email was {currentEmail.isFraud ? "FRAUD" : "LEGITIMATE"}
                </h3>
                <p className="text-gray-600">
                  {currentEmail.isFraud 
                    ? "Always verify suspicious emails by contacting the organization directly."
                    : "Legitimate emails from trusted sources are safe to act upon."
                  }
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/fraud">
              <Button variant="outline" size="sm">
                <Home className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Email Detective</h1>
              <p className="text-gray-600">Investigate this email for fraud indicators</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-500" />
              <span className="font-bold">{formatTime(timeLeft)}</span>
            </div>
            <div className="text-lg font-bold">Score: {score}</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Email Content */}
          <div className="lg:col-span-2">
            <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Mail className="w-6 h-6 text-blue-500" />
                  <div className="flex-1">
                    <div className="text-sm text-gray-500">From: {currentEmail.from}</div>
                    <div className="font-bold">{currentEmail.subject}</div>
                  </div>
                  <Badge variant={currentEmail.difficulty === "easy" ? "default" : 
                                 currentEmail.difficulty === "medium" ? "secondary" : "destructive"}>
                    {currentEmail.difficulty}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-50 p-4 rounded-lg font-mono text-sm whitespace-pre-line">
                  {currentEmail.body}
                </div>
                
                <div className="mt-6 space-y-4">
                  <h3 className="font-bold">Click on evidence you find:</h3>
                  <div className="grid gap-2">
                    {currentEmail.evidence.map(evidence => (
                      <button
                        key={evidence.id}
                        onClick={() => toggleEvidence(evidence.id)}
                        className={`p-3 text-left rounded-lg border-2 transition-all ${
                          foundEvidence.includes(evidence.id)
                            ? evidence.type === "red_flag"
                              ? "border-red-500 bg-red-50"
                              : "border-green-500 bg-green-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                            foundEvidence.includes(evidence.id)
                              ? evidence.type === "red_flag"
                                ? "border-red-500 bg-red-500"
                                : "border-green-500 bg-green-500"
                              : "border-gray-300"
                          }`}>
                            {foundEvidence.includes(evidence.id) && (
                              <CheckCircle className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <span>{evidence.text}</span>
                          <Badge variant="outline" className="ml-auto">
                            {evidence.points} pts
                          </Badge>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Investigation Panel */}
          <div className="lg:col-span-1">
            <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-500" />
                  Investigation Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Evidence Found</span>
                    <span>{foundEvidence.length}/{currentEmail.evidence.length}</span>
                  </div>
                  <Progress value={(foundEvidence.length / currentEmail.evidence.length) * 100} className="h-2" />
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Evidence Collected:</h4>
                  {foundEvidence.length === 0 ? (
                    <p className="text-sm text-gray-500">No evidence found yet...</p>
                  ) : (
                    foundEvidence.map(evidenceId => {
                      const evidence = currentEmail.evidence.find(e => e.id === evidenceId)
                      return evidence ? (
                        <div key={evidenceId} className={`p-2 rounded text-xs ${
                          evidence.type === "red_flag" ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"
                        }`}>
                          <span className="flex items-center gap-2">
                            {evidence.type === "red_flag" ? (
                              <AlertTriangle className="w-3 h-3" />
                            ) : (
                              <CheckCircle className="w-3 h-3" />
                            )}
                            {evidence.text}
                          </span>
                        </div>
                      ) : null
                    })
                  )}
                </div>

                <div className="space-y-3 pt-4 border-t">
                  <h4 className="font-medium">Your Verdict:</h4>
                  <div className="space-y-2">
                    <Button
                      onClick={() => submitVerdict("fraud")}
                      className="w-full bg-red-600 hover:bg-red-700 text-white"
                      disabled={gameCompleted}
                    >
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      This is FRAUD
                    </Button>
                    <Button
                      onClick={() => submitVerdict("safe")}
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                      disabled={gameCompleted}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      This is SAFE
                    </Button>
                  </div>
                </div>

                <div className="text-xs text-gray-500 pt-2 border-t">
                  💡 Tip: Look for suspicious domains, urgent language, requests for sensitive information, and poor grammar.
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}