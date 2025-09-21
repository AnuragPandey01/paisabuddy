"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { SandboxHeader } from "@/components/sandbox-header"
import { getSeedData, type SeedData, type FraudScenario } from "@/lib/data"
import Link from "next/link"
import { Shield, AlertTriangle, CheckCircle, XCircle, Home, Trophy, Target, GamepadIcon, Award, User, BarChart3, Search, Mail, MessageSquare, FileBarChart } from "lucide-react"

export default function FraudPage() {
  const [seedData, setSeedData] = useState<SeedData | null>(null)
  const [currentScenario, setCurrentScenario] = useState<FraudScenario | null>(null)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [balance, setBalance] = useState(100000)
  const [completedScenarios, setCompletedScenarios] = useState<string[]>([])
  const [score, setScore] = useState(0)
  const [currentTipIndex, setCurrentTipIndex] = useState(0)

  const safetyTips = [
    {
      icon: Shield,
      color: "text-paisabuddy-primary",
      bg: "bg-paisabuddy-lavender/30",
      title: "Never share OTPs",
      description: "Banks never ask for OTPs over phone or SMS"
    },
    {
      icon: Target,
      color: "text-paisabuddy-mint",
      bg: "bg-green-50",
      title: "Verify before investing",
      description: "Check SEBI registration for all investment platforms"
    },
    {
      icon: AlertTriangle,
      color: "text-paisabuddy-rose",
      bg: "bg-red-50",
      title: "Too good to be true?",
      description: "High returns with zero risk are always scams"
    },
    {
      icon: CheckCircle,
      color: "text-blue-600",
      bg: "bg-blue-50",
      title: "Verify caller identity",
      description: "Always hang up and call back on official numbers"
    },
    {
      icon: XCircle,
      color: "text-purple-600",
      bg: "bg-purple-50",
      title: "Avoid public WiFi",
      description: "Never do banking on unsecured public networks"
    },
    {
      icon: Trophy,
      color: "text-orange-600",
      bg: "bg-orange-50",
      title: "Keep software updated",
      description: "Regular updates protect against security vulnerabilities"
    }
  ]

  useEffect(() => {
    getSeedData().then(setSeedData)
    // Load progress from localStorage
    const savedBalance = localStorage.getItem("paisabuddy-balance")
    const savedProgress = localStorage.getItem("paisabuddy-fraud-progress")
    if (savedBalance) setBalance(Number.parseFloat(savedBalance))
    if (savedProgress) {
      const progress = JSON.parse(savedProgress)
      setCompletedScenarios(progress.completedScenarios || [])
      setScore(progress.score || 0)
    }

    // Rotate tips every 4 seconds
    const tipInterval = setInterval(() => {
      setCurrentTipIndex((prevIndex) => (prevIndex + 1) % safetyTips.length)
    }, 4000)

    return () => clearInterval(tipInterval)
  }, [])

  const startScenario = (scenario: FraudScenario) => {
    setCurrentScenario(scenario)
    setSelectedOption(null)
    setShowResult(false)
  }

  const submitAnswer = () => {
    if (!currentScenario || !selectedOption) return

    const correct = selectedOption === currentScenario.correct
    setIsCorrect(correct)
    setShowResult(true)

    // Update balance and progress
    const balanceChange = correct ? currentScenario.reward : currentScenario.penalty
    const newBalance = Math.max(0, balance + balanceChange)
    setBalance(newBalance)
    localStorage.setItem("paisabuddy-balance", newBalance.toString())

    // Update fraud progress
    if (!completedScenarios.includes(currentScenario.id)) {
      const newCompleted = [...completedScenarios, currentScenario.id]
      const newScore = correct ? score + 1 : score
      setCompletedScenarios(newCompleted)
      setScore(newScore)
      localStorage.setItem(
        "paisabuddy-fraud-progress",
        JSON.stringify({ completedScenarios: newCompleted, score: newScore }),
      )
    }
  }

  const resetScenario = () => {
    setCurrentScenario(null)
    setSelectedOption(null)
    setShowResult(false)
  }

  if (!seedData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-paisabuddy-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-paisabuddy-muted">Loading fraud challenges...</p>
        </div>
      </div>
    )
  }

  if (currentScenario) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50">
        <SandboxHeader />

        <div className="pt-20 pb-8 px-4">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{currentScenario.title}</h1>
                <p className="text-gray-600">Make the right choice to protect your money</p>
              </div>
              <Button variant="outline" onClick={resetScenario} className="rounded-xl bg-transparent">
                <Home className="w-4 h-4 mr-2" />
                Back to Challenges
              </Button>
            </div>

            {/* Balance Display */}
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm mb-6">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Shield className="w-6 h-6 text-paisabuddy-primary" />
                    <span className="text-lg font-medium">Sandbox Balance</span>
                  </div>
                  <div className="text-2xl font-bold text-gray-900">₹{balance.toLocaleString("en-IN")}</div>
                </div>
              </CardContent>
            </Card>

            {/* Scenario */}
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-paisabuddy-rose rounded-xl flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Fraud Alert!</CardTitle>
                    <p className="text-gray-600">What would you do in this situation?</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Scenario Description */}
                <div className="p-6 bg-red-50 border border-red-200 rounded-xl">
                  <p className="text-gray-800 leading-relaxed">{currentScenario.prompt}</p>
                </div>

                {/* Options */}
                <div className="space-y-3">
                  <h3 className="font-medium text-gray-900">Choose your response:</h3>
                  {currentScenario.options.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => !showResult && setSelectedOption(option.id)}
                      disabled={showResult}
                      className={`w-full p-4 text-left rounded-xl border-2 transition-all ${
                        showResult
                          ? option.id === currentScenario.correct
                            ? "border-paisabuddy-mint bg-green-50 text-green-800"
                            : option.id === selectedOption && option.id !== currentScenario.correct
                              ? "border-paisabuddy-rose bg-red-50 text-red-800"
                              : "border-gray-200 bg-gray-50 text-gray-500"
                          : selectedOption === option.id
                            ? "border-paisabuddy-primary bg-paisabuddy-lavender"
                            : "border-gray-200 hover:border-paisabuddy-primary/50 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                            showResult
                              ? option.id === currentScenario.correct
                                ? "border-paisabuddy-mint bg-paisabuddy-mint"
                                : option.id === selectedOption && option.id !== currentScenario.correct
                                  ? "border-paisabuddy-rose bg-paisabuddy-rose"
                                  : "border-gray-300"
                              : selectedOption === option.id
                                ? "border-paisabuddy-primary bg-paisabuddy-primary"
                                : "border-gray-300"
                          }`}
                        >
                          {showResult && option.id === currentScenario.correct && (
                            <CheckCircle className="w-4 h-4 text-white" />
                          )}
                          {showResult && option.id === selectedOption && option.id !== currentScenario.correct && (
                            <XCircle className="w-4 h-4 text-white" />
                          )}
                          {!showResult && selectedOption === option.id && (
                            <div className="w-2 h-2 bg-white rounded-full" />
                          )}
                        </div>
                        <span>{option.text}</span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Result */}
                {showResult && (
                  <div
                    className={`p-6 rounded-xl ${
                      isCorrect ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      {isCorrect ? (
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-600" />
                      )}
                      <div>
                        <h4 className={`font-bold text-lg ${isCorrect ? "text-green-800" : "text-red-800"}`}>
                          {isCorrect ? "Correct Choice!" : "Wrong Choice!"}
                        </h4>
                        <p className={`text-sm ${isCorrect ? "text-green-700" : "text-red-700"}`}>
                          Balance {isCorrect ? "increased" : "decreased"} by ₹
                          {Math.abs(isCorrect ? currentScenario.reward : currentScenario.penalty).toLocaleString(
                            "en-IN",
                          )}
                        </p>
                      </div>
                    </div>
                    <p className={`${isCorrect ? "text-green-800" : "text-red-800"} mb-4`}>
                      {currentScenario.explanation}
                    </p>
                    <div className="flex gap-3">
                      <Button onClick={resetScenario} className="gradient-paisabuddy text-white rounded-xl">
                        Continue Training
                      </Button>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                {!showResult && (
                  <Button
                    onClick={submitAnswer}
                    disabled={!selectedOption}
                    className="w-full gradient-paisabuddy text-white rounded-xl"
                  >
                    Submit Answer
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50">
      <SandboxHeader />

      <div className="pt-8 pb-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Fraud Protection Training</h1>
              <p className="text-gray-600">Learn to identify and avoid financial scams</p>
            </div>
            
          </div>

          <div className="grid lg:grid-cols-4 gap-6">
            {/* Stats Sidebar */}
            <div className="lg:col-span-1">
              <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm mb-6">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-paisabuddy-rose rounded-full flex items-center justify-center mx-auto mb-3">
                    <Shield className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-lg">Protection Score</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-paisabuddy-rose mb-1">
                        {completedScenarios.length > 0 ? Math.round((score / completedScenarios.length) * 100) : 0}%
                      </div>
                      <div className="text-sm text-gray-600">Success Rate</div>
                    </div>
                    <Progress
                      value={completedScenarios.length > 0 ? (score / completedScenarios.length) * 100 : 0}
                      className="h-2"
                    />
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-paisabuddy-mint">{score}</div>
                        <div className="text-xs text-gray-600">Correct</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-paisabuddy-rose">
                          {completedScenarios.length - score}
                        </div>
                        <div className="text-xs text-gray-600">Incorrect</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tips */}
              <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Target className="w-5 h-5 text-paisabuddy-primary" />
                    Safety Tips
                    <div className="ml-auto flex gap-1">
                      {safetyTips.map((_, index) => (
                        <div
                          key={index}
                          className={`w-2 h-2 rounded-full transition-all duration-300 ${
                            index === currentTipIndex ? 'bg-paisabuddy-primary' : 'bg-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative h-24 overflow-hidden">
                    {safetyTips.map((tip, index) => {
                      const IconComponent = tip.icon
                      return (
                        <div
                          key={index}
                          className={`absolute inset-0 transition-all duration-500 ease-in-out transform ${
                            index === currentTipIndex 
                              ? 'translate-y-0 opacity-100' 
                              : index < currentTipIndex 
                                ? '-translate-y-full opacity-0' 
                                : 'translate-y-full opacity-0'
                          }`}
                        >
                          <div className={`p-4 ${tip.bg} rounded-lg h-full flex items-center`}>
                            <div className="flex items-start gap-3">
                              <div className={`${tip.color} flex-shrink-0 mt-0.5`}>
                                <IconComponent className="w-5 h-5" />
                              </div>
                              <div>
                                <div className={`font-medium ${tip.color} mb-1`}>{tip.title}</div>
                                <div className="text-gray-600 text-sm">{tip.description}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <div className="mt-3 flex justify-center gap-2">
                    {safetyTips.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentTipIndex(index)}
                        className={`w-3 h-3 rounded-full transition-all duration-300 hover:scale-125 ${
                          index === currentTipIndex 
                            ? 'bg-paisabuddy-primary shadow-md' 
                            : 'bg-gray-300 hover:bg-gray-400'
                        }`}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Scenarios Grid */}
            <div className="lg:col-span-3">
              <div className="grid md:grid-cols-2 gap-6">
                {seedData.fraudScenarios.map((scenario) => {
                  const isCompleted = completedScenarios.includes(scenario.id)
                  return (
                    <Card
                      key={scenario.id}
                      className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all"
                    >
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg mb-2 flex items-center gap-2">
                              <AlertTriangle className="w-5 h-5 text-paisabuddy-rose" />
                              {scenario.title}
                            </CardTitle>
                            <p className="text-sm text-gray-600 line-clamp-3">{scenario.prompt}</p>
                          </div>
                          {isCompleted && (
                            <Badge className="bg-paisabuddy-mint text-white">
                              <Trophy className="w-3 h-3 mr-1" />
                              Done
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-4">
                              <div className="text-paisabuddy-mint">
                                Reward: +₹{scenario.reward.toLocaleString("en-IN")}
                              </div>
                              <div className="text-paisabuddy-rose">
                                Risk: ₹{Math.abs(scenario.penalty).toLocaleString("en-IN")}
                              </div>
                            </div>
                          </div>
                          <Button
                            onClick={() => startScenario(scenario)}
                            className={`w-full rounded-xl transition-all duration-200 font-medium py-3 px-4 ${
                              isCompleted
                                ? "bg-gray-100 text-black hover:bg-gray-200 border border-gray-200 hover:border-gray-300"
                                : "bg-paisabuddy-rose text-black hover:bg-paisabuddy-rose/90 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] shadow-md border border-paisabuddy-rose/20"
                            }`}
                          >
                            <Shield className="w-4 h-4 mr-2 flex-shrink-0" />
                            <span className="font-medium">
                              {isCompleted ? "Retry Challenge" : "Start Challenge"}
                            </span>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>

              {/* Interactive Games Section */}
              <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm mt-6">
                <CardHeader>
                  <div className="w-16 h-16 bg-paisabuddy-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <GamepadIcon className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-xl text-center">Interactive Fraud Training Games</CardTitle>
                  <p className="text-gray-600 text-center">Learn through engaging simulations and challenges</p>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Link href="/fraud/email-detective">
                      <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 hover:bg-purple-100 transition-all cursor-pointer">
                        <div className="w-8 h-8 text-purple-600 mb-2">
                          <Search className="w-8 h-8" />
                        </div>
                        <h4 className="font-medium mb-1 text-gray-900">Email Detective</h4>
                        <p className="text-sm text-gray-600">Investigate suspicious emails</p>
                      </div>
                    </Link>
                    <Link href="/fraud/phishing-challenge">
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 hover:bg-blue-100 transition-all cursor-pointer">
                        <div className="w-8 h-8 text-blue-600 mb-2">
                          <Shield className="w-8 h-8" />
                        </div>
                        <h4 className="font-medium mb-1 text-gray-900">Phishing Challenge</h4>
                        <p className="text-sm text-gray-600">Sort emails in real-time</p>
                      </div>
                    </Link>
                    <Link href="/fraud/chatbot-simulator">
                      <div className="bg-green-50 border border-green-200 rounded-xl p-4 hover:bg-green-100 transition-all cursor-pointer">
                        <div className="w-8 h-8 text-green-600 mb-2">
                          <MessageSquare className="w-8 h-8" />
                        </div>
                        <h4 className="font-medium mb-1 text-gray-900">Chatbot Simulator</h4>
                        <p className="text-sm text-gray-600">Chat with scammers safely</p>
                      </div>
                    </Link>
                    <Link href="/fraud/risk-assessment">
                      <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 hover:bg-orange-100 transition-all cursor-pointer">
                        <div className="w-8 h-8 text-orange-600 mb-2">
                          <BarChart3 className="w-8 h-8" />
                        </div>
                        <h4 className="font-medium mb-1 text-gray-900">Risk Assessment</h4>
                        <p className="text-sm text-gray-600">Check your security level</p>
                      </div>
                    </Link>
                  </div>
                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Link href="/fraud/achievements">
                          <Button variant="outline" className="border-paisabuddy-primary text-paisabuddy-primary hover:bg-paisabuddy-primary hover:text-white">
                            <Award className="w-4 h-4 mr-2" />
                            View Achievements
                          </Button>
                        </Link>
                        <Link href="/fraud/gamification">
                          <Button variant="outline" className="border-paisabuddy-primary text-paisabuddy-primary hover:bg-paisabuddy-primary hover:text-white">
                            <Trophy className="w-4 h-4 mr-2" />
                            Progress & Stats
                          </Button>
                        </Link>
                      </div>
                      <Badge className="bg-paisabuddy-mint text-white">
                        All games include XP rewards!
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Educational Content */}
              <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm mt-6">
                <CardContent className="p-8">
                  <div className="text-center mb-6">
                    <Shield className="w-12 h-12 text-paisabuddy-primary mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Why Fraud Protection Matters</h3>
                    <p className="text-gray-600">
                      Financial fraud costs Indians over ₹1,000 crores annually. Learn to protect yourself.
                    </p>
                  </div>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-paisabuddy-rose/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                        <AlertTriangle className="w-6 h-6 text-paisabuddy-rose" />
                      </div>
                      <h4 className="font-medium mb-2">Identify Threats</h4>
                      <p className="text-sm text-gray-600">Learn to spot common fraud patterns and red flags</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 bg-paisabuddy-mint/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                        <Shield className="w-6 h-6 text-paisabuddy-mint" />
                      </div>
                      <h4 className="font-medium mb-2">Stay Protected</h4>
                      <p className="text-sm text-gray-600">Practice safe financial habits and verification methods</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 bg-paisabuddy-primary/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                        <Trophy className="w-6 h-6 text-paisabuddy-primary" />
                      </div>
                      <h4 className="font-medium mb-2">Build Confidence</h4>
                      <p className="text-sm text-gray-600">Make informed decisions with real-world scenarios</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}