"use client"

import { useState, useEffect, useCallback, useRef } from "react"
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
  Clock,
  Trophy,
  Home,
  RotateCcw,
  Zap,
  Target,
  Inbox
} from "lucide-react"
import Link from "next/link"

interface Email {
  id: string
  from: string
  subject: string
  body: string
  isPhishing: boolean
  urgency: "low" | "medium" | "high"
}

const emails: Email[] = [
  {
    id: "1",
    from: "security@paytm.com",
    subject: "Account Security Alert",
    body: "Your Paytm wallet has been temporarily suspended. Click here to reactivate: paytm-security.tk/verify",
    isPhishing: true,
    urgency: "high"
  },
  {
    id: "2",
    from: "noreply@zomato.com",
    subject: "Your order is on the way!",
    body: "Hi! Your order #ZOM123456 is out for delivery. Expected time: 25-30 mins. Track: zomato.com/track",
    isPhishing: false,
    urgency: "low"
  },
  {
    id: "3",
    from: "support@gpay-india.com",
    subject: "Verify Your UPI PIN - Expires Today",
    body: "Your UPI PIN will expire today. Verify now to continue using Google Pay: gpay-verify.net/pin",
    isPhishing: true,
    urgency: "high"
  },
  {
    id: "4",
    from: "alerts@axisbank.com",
    subject: "Transaction Alert",
    body: "Dear Customer, Your account XXX1234 debited ₹5,000 on 21-Sep-2025. Balance: ₹45,230. SMS STOP to opt out.",
    isPhishing: false,
    urgency: "medium"
  },
  {
    id: "5",
    from: "winner@kbc-lottery.com",
    subject: "🎉 You've Won ₹25 Lakh in KBC Lottery!",
    body: "Congratulations! You've won ₹25,00,000 in KBC Lottery. Pay processing fee of ₹5,000 to claim your prize.",
    isPhishing: true,
    urgency: "high"
  },
  {
    id: "6",
    from: "noreply@netflix.com",
    subject: "Payment Unsuccessful",
    body: "Hi, Your Netflix payment of ₹649 was unsuccessful. Please update your payment method at netflix.com/billing",
    isPhishing: false,
    urgency: "medium"
  },
  {
    id: "7",
    from: "customer-care@flipkart.com",
    subject: "Urgent: Complete KYC or Account Will Be Blocked",
    body: "Your Flipkart account KYC is pending. Complete it now or your account will be blocked: flipkart-kyc.ml/verify",
    isPhishing: true,
    urgency: "high"
  },
  {
    id: "8",
    from: "no-reply@aadhaar.gov.in",
    subject: "Aadhaar OTP",
    body: "Your OTP for Aadhaar verification is 123456. Valid for 10 minutes. Do not share this OTP with anyone.",
    isPhishing: false,
    urgency: "medium"
  }
]

export function PhishingChallenge() {
  const [gameStarted, setGameStarted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(120) // 2 minutes
  const [currentEmails, setCurrentEmails] = useState<Email[]>([])
  const [sortedEmails, setSortedEmails] = useState<{safe: Email[], phishing: Email[]}>({safe: [], phishing: []})
  const [score, setScore] = useState(0)
  const [gameCompleted, setGameCompleted] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [emailQueue, setEmailQueue] = useState<Email[]>([])
  const [nextEmailTimer, setNextEmailTimer] = useState(0)
  const addingEmailRef = useRef(false)

  useEffect(() => {
    if (gameStarted && timeLeft > 0 && !gameCompleted) {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1)
        setNextEmailTimer(prev => {
          if (prev <= 0) {
            addNewEmail()
            return Math.random() * 8 + 3 // 3-11 seconds between emails
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(timer)
    } else if (timeLeft === 0) {
      finishGame()
    }
  }, [gameStarted, timeLeft, gameCompleted])

  const startGame = () => {
    const shuffledEmails = [...emails].sort(() => Math.random() - 0.5)
    setEmailQueue(shuffledEmails)
    setCurrentEmails([])
    setSortedEmails({safe: [], phishing: []})
    setScore(0)
    setGameCompleted(false)
    setShowResults(false)
    setTimeLeft(120)
    setNextEmailTimer(2)
    setGameStarted(true)
    addingEmailRef.current = false // Reset the ref
  }

  const addNewEmail = useCallback(() => {
    // Prevent concurrent email additions
    if (addingEmailRef.current) return
    addingEmailRef.current = true
    
    // Use functional updates to ensure we have the latest state
    setCurrentEmails(currentEmails => {
      setEmailQueue(emailQueue => {
        // Check if we can add more emails
        if (emailQueue.length === 0 || currentEmails.length >= 3) {
          addingEmailRef.current = false
          return emailQueue
        }
        
        // Find the first email that's not already in currentEmails
        let emailToAdd = null
        let newQueue = [...emailQueue]
        
        for (let i = 0; i < newQueue.length; i++) {
          const candidateEmail = newQueue[i]
          const emailAlreadyExists = currentEmails.some(email => email.id === candidateEmail.id)
          
          if (!emailAlreadyExists) {
            emailToAdd = candidateEmail
            newQueue.splice(i, 1) // Remove the selected email from queue
            break
          }
        }
        
        if (emailToAdd) {
          // Add email to current emails
          setCurrentEmails(prev => {
            addingEmailRef.current = false
            return [...prev, emailToAdd]
          })
        } else {
          addingEmailRef.current = false
        }
        
        return newQueue
      })
      
      return currentEmails
    })
  }, [])

  const sortEmail = (email: Email, category: "safe" | "phishing") => {
    // Remove from current emails
    setCurrentEmails(prev => prev.filter(e => e.id !== email.id))
    
    // Add to sorted category
    setSortedEmails(prev => ({
      ...prev,
      [category]: [...prev[category], email]
    }))

    // Calculate score
    const isCorrect = (category === "phishing" && email.isPhishing) || (category === "safe" && !email.isPhishing)
    if (isCorrect) {
      const urgencyMultiplier = email.urgency === "high" ? 3 : email.urgency === "medium" ? 2 : 1
      setScore(prev => prev + (10 * urgencyMultiplier))
    } else {
      setScore(prev => Math.max(0, prev - 5))
    }
  }

  const finishGame = () => {
    setGameCompleted(true)
    setShowResults(true)
    setGameStarted(false)

    // Save XP to localStorage
    const saved = localStorage.getItem("paisabuddy-learning-progress")
    const progress = saved ? JSON.parse(saved) : { totalXP: 0, completedLessons: [] }
    progress.totalXP = (progress.totalXP || 0) + Math.min(score, 200)
    localStorage.setItem("paisabuddy-learning-progress", JSON.stringify(progress))
  }

  const resetGame = () => {
    setGameStarted(false)
    setTimeLeft(120)
    setCurrentEmails([])
    setSortedEmails({safe: [], phishing: []})
    setScore(0)
    setGameCompleted(false)
    setShowResults(false)
    setEmailQueue([])
    setNextEmailTimer(0)
    addingEmailRef.current = false // Reset the ref
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  const getTotalSorted = () => sortedEmails.safe.length + sortedEmails.phishing.length
  const getCorrectlySorted = () => {
    const correctSafe = sortedEmails.safe.filter(email => !email.isPhishing).length
    const correctPhishing = sortedEmails.phishing.filter(email => email.isPhishing).length
    return correctSafe + correctPhishing
  }

  if (!gameStarted && !showResults) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 p-4">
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
              <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Phishing Challenge</CardTitle>
              <p className="text-gray-600">Sort incoming emails as fast as you can!</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4 text-center">
                <div className="p-4 bg-green-50 rounded-lg">
                  <h3 className="font-bold text-green-800 flex items-center justify-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Safe Emails
                  </h3>
                  <p className="text-sm text-green-600">Drag legitimate emails here</p>
                </div>
                <div className="p-4 bg-red-50 rounded-lg">
                  <h3 className="font-bold text-red-800 flex items-center justify-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    Phishing Emails
                  </h3>
                  <p className="text-sm text-red-600">Drag suspicious emails here</p>
                </div>
              </div>

              <div className="text-center">
                <h3 className="font-bold text-lg mb-4">Game Rules:</h3>
                <ul className="text-left max-w-md mx-auto space-y-2 text-sm text-gray-600">
                  <li>• You have 2 minutes to sort as many emails as possible</li>
                  <li>• New emails arrive every 3-11 seconds</li>
                  <li>• Click emails to sort them into Safe or Phishing</li>
                  <li>• Higher urgency emails give more points</li>
                  <li>• Wrong classifications lose points</li>
                  <li>• Work fast but stay accurate!</li>
                </ul>
              </div>

              <div className="text-center">
                <Button onClick={startGame} className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3">
                  <Zap className="w-5 h-5 mr-2" />
                  Start Challenge
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (showResults) {
    const accuracy = getTotalSorted() > 0 ? Math.round((getCorrectlySorted() / getTotalSorted()) * 100) : 0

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
              <CardTitle className="text-2xl">Challenge Complete!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900 mb-2">{score} Points</div>
                <Badge className="bg-green-500 text-white px-4 py-2">
                  +{Math.min(score, 200)} XP Earned!
                </Badge>
              </div>

              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-800">{getTotalSorted()}</div>
                  <div className="text-sm text-blue-600">Emails Sorted</div>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-800">{accuracy}%</div>
                  <div className="text-sm text-green-600">Accuracy</div>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-800">{getCorrectlySorted()}</div>
                  <div className="text-sm text-purple-600">Correct Sorts</div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-bold text-lg mb-3 text-green-800 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Safe Emails ({sortedEmails.safe.length})
                  </h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {sortedEmails.safe.map(email => (
                      <div key={email.id} className={`p-2 rounded text-sm border ${
                        !email.isPhishing ? "bg-green-50 border-green-300" : "bg-red-50 border-red-300"
                      }`}>
                        <div className="flex items-center gap-2">
                          {!email.isPhishing ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-600" />
                          )}
                          <span className="font-medium">{email.from}</span>
                        </div>
                        <div className="text-xs text-gray-600">{email.subject}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-3 text-red-800 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    Phishing Emails ({sortedEmails.phishing.length})
                  </h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {sortedEmails.phishing.map(email => (
                      <div key={email.id} className={`p-2 rounded text-sm border ${
                        email.isPhishing ? "bg-red-50 border-red-300" : "bg-green-50 border-green-300"
                      }`}>
                        <div className="flex items-center gap-2">
                          {email.isPhishing ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-600" />
                          )}
                          <span className="font-medium">{email.from}</span>
                        </div>
                        <div className="text-xs text-gray-600">{email.subject}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="text-center">
                <h3 className="font-bold text-lg mb-2">Performance Rating</h3>
                <Badge className={`px-4 py-2 text-lg flex items-center gap-2 ${
                  accuracy >= 90 ? "bg-green-500" :
                  accuracy >= 75 ? "bg-blue-500" :
                  accuracy >= 60 ? "bg-yellow-500" : "bg-red-500"
                }`}>
                  {accuracy >= 90 ? (
                    <>
                      <Trophy className="w-4 h-4" />
                      Expert Detective
                    </>
                  ) : accuracy >= 75 ? (
                    <>
                      <Target className="w-4 h-4" />
                      Sharp Eye
                    </>
                  ) : accuracy >= 60 ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Good Job
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      Keep Learning
                    </>
                  )}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 p-4">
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
              <h1 className="text-2xl font-bold text-gray-900">Phishing Challenge</h1>
              <p className="text-gray-600">Sort emails quickly and accurately!</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-500" />
              <span className="font-bold text-lg">{formatTime(timeLeft)}</span>
            </div>
            <div className="text-xl font-bold">Score: {score}</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Incoming Emails */}
          <div className="lg:col-span-1">
            <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-blue-500" />
                  Incoming Emails
                </CardTitle>
                <div className="text-sm text-gray-600">
                  Next email in: {Math.ceil(nextEmailTimer)}s
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {currentEmails.map(email => (
                    <div key={email.id} className="p-3 border-2 border-gray-200 rounded-lg hover:border-gray-300 transition-all">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-gray-500">{email.from}</span>
                        <Badge variant={
                          email.urgency === "high" ? "destructive" :
                          email.urgency === "medium" ? "secondary" : "default"
                        }>
                          {email.urgency}
                        </Badge>
                      </div>
                      <div className="font-medium text-sm mb-2">{email.subject}</div>
                      <div className="text-xs text-gray-600 mb-3 line-clamp-2">{email.body}</div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => sortEmail(email, "safe")}
                          size="sm"
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                        >
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Safe
                        </Button>
                        <Button
                          onClick={() => sortEmail(email, "phishing")}
                          size="sm"
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                        >
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Phishing
                        </Button>
                      </div>
                    </div>
                  ))}
                  {currentEmails.length === 0 && (
                    <div className="text-center text-gray-500 py-8">
                      <Inbox className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>Waiting for emails...</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sorting Areas */}
          <div className="lg:col-span-2 grid md:grid-cols-2 gap-6">
            {/* Safe Emails */}
            <Card className="rounded-xl shadow-lg border-0 bg-green-50/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-800">
                  <CheckCircle className="w-5 h-5" />
                  Safe Emails ({sortedEmails.safe.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {sortedEmails.safe.map(email => (
                    <div key={email.id} className={`p-2 rounded text-sm border ${
                      !email.isPhishing ? "bg-green-100 border-green-300" : "bg-red-100 border-red-300"
                    }`}>
                      <div className="flex items-center gap-2">
                        {!email.isPhishing ? (
                          <CheckCircle className="w-3 h-3 text-green-600" />
                        ) : (
                          <XCircle className="w-3 h-3 text-red-600" />
                        )}
                        <span className="font-medium text-xs">{email.from}</span>
                      </div>
                      <div className="text-xs text-gray-600">{email.subject}</div>
                    </div>
                  ))}
                  {sortedEmails.safe.length === 0 && (
                    <div className="text-center text-green-600 py-8">
                      <Shield className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Drop safe emails here</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Phishing Emails */}
            <Card className="rounded-xl shadow-lg border-0 bg-red-50/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-800">
                  <AlertTriangle className="w-5 h-5" />
                  Phishing Emails ({sortedEmails.phishing.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {sortedEmails.phishing.map(email => (
                    <div key={email.id} className={`p-2 rounded text-sm border ${
                      email.isPhishing ? "bg-red-100 border-red-300" : "bg-green-100 border-green-300"
                    }`}>
                      <div className="flex items-center gap-2">
                        {email.isPhishing ? (
                          <CheckCircle className="w-3 h-3 text-green-600" />
                        ) : (
                          <XCircle className="w-3 h-3 text-red-600" />
                        )}
                        <span className="font-medium text-xs">{email.from}</span>
                      </div>
                      <div className="text-xs text-gray-600">{email.subject}</div>
                    </div>
                  ))}
                  {sortedEmails.phishing.length === 0 && (
                    <div className="text-center text-red-600 py-8">
                      <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Drop phishing emails here</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Progress Bar */}
        <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm mt-6">
          <CardContent className="p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-gray-600">
                {getTotalSorted()} emails sorted • {getCorrectlySorted()} correct
              </span>
            </div>
            <Progress value={(timeLeft / 120) * 100} className="h-2" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}