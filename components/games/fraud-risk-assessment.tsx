"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { 
  Shield, 
  AlertTriangle, 
  XCircle, 
  CheckCircle, 
  TrendingUp,
  TrendingDown,
  Target,
  Lightbulb,
  Home,
  RotateCcw,
  User,
  Phone,
  Mail,
  Globe,
  CreditCard,
  Lock
} from "lucide-react"
import Link from "next/link"

interface Question {
  id: string
  category: "personal" | "digital" | "financial" | "social" | "awareness"
  question: string
  options: {
    text: string
    risk: number // 0-3 (0 = lowest risk, 3 = highest risk)
    points: number
  }[]
}

interface RiskCategory {
  name: string
  score: number
  maxScore: number
  level: "low" | "medium" | "high"
  recommendations: string[]
}

interface AssessmentResult {
  totalScore: number
  maxScore: number
  riskLevel: "low" | "medium" | "high"
  percentage: number
  categories: { [key: string]: RiskCategory }
  personalizedRecommendations: string[]
}

const questions: Question[] = [
  // Personal Information questions
  {
    id: "personal_1",
    category: "personal",
    question: "How often do you share personal information on social media?",
    options: [
      { text: "Never - my profiles are completely private", risk: 0, points: 3 },
      { text: "Rarely - only with close friends", risk: 1, points: 2 },
      { text: "Sometimes - with friends and some public posts", risk: 2, points: 1 },
      { text: "Frequently - I share openly with everyone", risk: 3, points: 0 }
    ]
  },
  {
    id: "personal_2", 
    category: "personal",
    question: "Do you use your real birthdate and location on social platforms?",
    options: [
      { text: "No, I use fake dates and locations", risk: 0, points: 3 },
      { text: "Only partial information (year but not full date)", risk: 1, points: 2 },
      { text: "Yes, but only on private accounts", risk: 2, points: 1 },
      { text: "Yes, on all my public accounts", risk: 3, points: 0 }
    ]
  },

  // Digital Security questions
  {
    id: "digital_1",
    category: "digital",
    question: "How do you manage your passwords?",
    options: [
      { text: "I use a password manager with unique passwords", risk: 0, points: 3 },
      { text: "I use different passwords for important accounts", risk: 1, points: 2 },
      { text: "I reuse a few different passwords", risk: 2, points: 1 },
      { text: "I use the same password for everything", risk: 3, points: 0 }
    ]
  },
  {
    id: "digital_2",
    category: "digital", 
    question: "Do you enable two-factor authentication (2FA)?",
    options: [
      { text: "Yes, on all important accounts", risk: 0, points: 3 },
      { text: "Yes, on banking and email only", risk: 1, points: 2 },
      { text: "Yes, but only on one or two accounts", risk: 2, points: 1 },
      { text: "No, I don't use 2FA", risk: 3, points: 0 }
    ]
  },
  {
    id: "digital_3",
    category: "digital",
    question: "How do you connect to Wi-Fi networks?",
    options: [
      { text: "Only secure, password-protected networks I trust", risk: 0, points: 3 },
      { text: "Public Wi-Fi sometimes, but I use a VPN", risk: 1, points: 2 },
      { text: "I use public Wi-Fi but avoid sensitive activities", risk: 2, points: 1 },
      { text: "I connect to any available free Wi-Fi", risk: 3, points: 0 }
    ]
  },

  // Financial Security questions
  {
    id: "financial_1",
    category: "financial",
    question: "How do you handle suspicious financial messages?",
    options: [
      { text: "I verify directly with my bank through official channels", risk: 0, points: 3 },
      { text: "I'm usually suspicious and delete them", risk: 1, points: 2 },
      { text: "I sometimes click links if they look official", risk: 2, points: 1 },
      { text: "I often respond to urgent financial messages", risk: 3, points: 0 }
    ]
  },
  {
    id: "financial_2",
    category: "financial",
    question: "How often do you check your bank statements?",
    options: [
      { text: "Weekly or more frequently", risk: 0, points: 3 },
      { text: "Monthly when statements arrive", risk: 1, points: 2 },
      { text: "Every few months", risk: 2, points: 1 },
      { text: "Rarely or never", risk: 3, points: 0 }
    ]
  },
  {
    id: "financial_3",
    category: "financial", 
    question: "Do you use mobile banking apps and digital payments?",
    options: [
      { text: "Yes, with strong security settings and monitoring", risk: 0, points: 3 },
      { text: "Yes, with basic security precautions", risk: 1, points: 2 },
      { text: "Yes, but I don't think much about security", risk: 2, points: 1 },
      { text: "Yes, and I save my passwords in the app", risk: 3, points: 0 }
    ]
  },

  // Social Engineering questions
  {
    id: "social_1",
    category: "social",
    question: "If someone calls claiming to be from your bank, what do you do?",
    options: [
      { text: "Hang up and call the bank's official number", risk: 0, points: 3 },
      { text: "Ask for verification before sharing any information", risk: 1, points: 2 },
      { text: "Share basic information if they seem legitimate", risk: 2, points: 1 },
      { text: "Answer their questions to resolve the issue quickly", risk: 3, points: 0 }
    ]
  },
  {
    id: "social_2",
    category: "social",
    question: "How do you respond to urgent requests for help from online friends?",
    options: [
      { text: "Verify through a different communication method first", risk: 0, points: 3 },
      { text: "Ask detailed questions to confirm it's really them", risk: 1, points: 2 },
      { text: "Help if it's someone I know well", risk: 2, points: 1 },
      { text: "Help immediately if someone needs money", risk: 3, points: 0 }
    ]
  },

  // Awareness questions
  {
    id: "awareness_1",
    category: "awareness",
    question: "How familiar are you with current fraud trends?",
    options: [
      { text: "Very familiar - I regularly read about new scams", risk: 0, points: 3 },
      { text: "Somewhat familiar - I know the common ones", risk: 1, points: 2 },
      { text: "Basic knowledge - I know obvious scams", risk: 2, points: 1 },
      { text: "Not familiar - I don't keep up with scam trends", risk: 3, points: 0 }
    ]
  },
  {
    id: "awareness_2",
    category: "awareness",
    question: "Do you educate family members about fraud prevention?",
    options: [
      { text: "Yes, I regularly discuss scams with family", risk: 0, points: 3 },
      { text: "Sometimes, when I learn about new scams", risk: 1, points: 2 },
      { text: "Rarely, only if they ask", risk: 2, points: 1 },
      { text: "No, I assume they know enough", risk: 3, points: 0 }
    ]
  }
]

const categoryNames = {
  personal: "Personal Information",
  digital: "Digital Security", 
  financial: "Financial Security",
  social: "Social Engineering",
  awareness: "Fraud Awareness"
}

const categoryIcons = {
  personal: User,
  digital: Lock,
  financial: CreditCard,
  social: Phone,
  awareness: Lightbulb
}

export function FraudRiskAssessment() {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<{ [key: string]: number }>({})
  const [showResults, setShowResults] = useState(false)
  const [result, setResult] = useState<AssessmentResult | null>(null)

  const handleAnswer = (optionIndex: number) => {
    const question = questions[currentQuestion]
    setAnswers(prev => ({
      ...prev,
      [question.id]: optionIndex
    }))

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1)
    } else {
      calculateResults()
    }
  }

  const calculateResults = () => {
    let totalScore = 0
    const maxScore = questions.length * 3
    const categories: { [key: string]: RiskCategory } = {}

    // Initialize categories
    Object.keys(categoryNames).forEach(cat => {
      categories[cat] = {
        name: categoryNames[cat as keyof typeof categoryNames],
        score: 0,
        maxScore: 0,
        level: "low",
        recommendations: []
      }
    })

    // Calculate scores
    questions.forEach((question, index) => {
      const answerIndex = answers[question.id] || 0
      const points = question.options[answerIndex].points
      const risk = question.options[answerIndex].risk

      totalScore += points
      categories[question.category].score += points
      categories[question.category].maxScore += 3
    })

    // Determine risk levels for each category
    Object.keys(categories).forEach(cat => {
      const category = categories[cat]
      const percentage = (category.score / category.maxScore) * 100
      
      if (percentage >= 70) {
        category.level = "low"
      } else if (percentage >= 40) {
        category.level = "medium"
      } else {
        category.level = "high"
      }

      // Add specific recommendations based on category and level
      category.recommendations = getRecommendations(cat, category.level)
    })

    const overallPercentage = (totalScore / maxScore) * 100
    let overallRisk: "low" | "medium" | "high" = "low"
    
    if (overallPercentage < 40) {
      overallRisk = "high"
    } else if (overallPercentage < 70) {
      overallRisk = "medium"
    }

    const assessmentResult: AssessmentResult = {
      totalScore,
      maxScore,
      riskLevel: overallRisk,
      percentage: overallPercentage,
      categories,
      personalizedRecommendations: getPersonalizedRecommendations(answers, overallRisk)
    }

    setResult(assessmentResult)
    setShowResults(true)

    // Save assessment to localStorage
    const saved = localStorage.getItem("paisabuddy-fraud-progress")
    const progress = saved ? JSON.parse(saved) : { totalXP: 0, assessmentsTaken: 0 }
    progress.assessmentsTaken = (progress.assessmentsTaken || 0) + 1
    progress.lastAssessment = new Date().toISOString()
    progress.lastAssessmentScore = overallPercentage
    localStorage.setItem("paisabuddy-fraud-progress", JSON.stringify(progress))
  }

  const getRecommendations = (category: string, level: "low" | "medium" | "high"): string[] => {
    const recommendations: { [key: string]: { [key: string]: string[] } } = {
      personal: {
        high: [
          "Review your social media privacy settings immediately",
          "Remove personal information like birthdate and location from public profiles",
          "Consider what information strangers could gather about you"
        ],
        medium: [
          "Tighten your social media privacy settings",
          "Be more selective about what personal information you share",
          "Regularly review your online presence"
        ],
        low: [
          "Continue maintaining good privacy practices",
          "Stay vigilant about new privacy threats"
        ]
      },
      digital: {
        high: [
          "Start using a password manager immediately",
          "Enable two-factor authentication on all important accounts", 
          "Never connect to unsecured public Wi-Fi for sensitive activities"
        ],
        medium: [
          "Improve your password strategy with unique passwords",
          "Enable 2FA on more accounts beyond just banking",
          "Use a VPN when connecting to public Wi-Fi"
        ],
        low: [
          "Keep your security tools updated",
          "Stay informed about new digital threats"
        ]
      },
      financial: {
        high: [
          "Set up account alerts for all transactions",
          "Check your bank statements weekly",
          "Never respond to unsolicited financial messages"
        ],
        medium: [
          "Increase monitoring of your financial accounts",
          "Learn to identify phishing attempts",
          "Verify any suspicious financial communications"
        ],
        low: [
          "Maintain your current vigilance",
          "Stay updated on financial fraud trends"
        ]
      },
      social: {
        high: [
          "Never provide personal information to unsolicited callers",
          "Always verify requests through official channels",
          "Be extremely skeptical of urgent requests"
        ],
        medium: [
          "Develop better verification habits for suspicious requests",
          "Learn more about social engineering tactics",
          "Trust your instincts when something feels wrong"
        ],
        low: [
          "Continue your cautious approach",
          "Help others recognize social engineering"
        ]
      },
      awareness: {
        high: [
          "Subscribe to fraud alerts from your bank and government",
          "Regularly read about current scam trends",
          "Educate family members about fraud prevention"
        ],
        medium: [
          "Stay more informed about emerging fraud trends",
          "Share fraud knowledge with family and friends",
          "Practice identifying suspicious messages"
        ],
        low: [
          "Keep sharing your knowledge with others",
          "Stay updated on the latest fraud developments"
        ]
      }
    }

    return recommendations[category]?.[level] || []
  }

  const getPersonalizedRecommendations = (userAnswers: { [key: string]: number }, riskLevel: "low" | "medium" | "high"): string[] => {
    const recommendations: string[] = []

    // Analyze specific weak points based on answers
    questions.forEach(question => {
      const answerIndex = userAnswers[question.id] || 0
      const risk = question.options[answerIndex].risk

      if (risk >= 2) {
        switch (question.id) {
          case "personal_1":
            recommendations.push("🔒 Limit personal information sharing on social media")
            break
          case "digital_1":
            recommendations.push("🔑 Implement a password manager solution")
            break
          case "digital_2":
            recommendations.push("🛡️ Enable two-factor authentication on all accounts")
            break
          case "financial_1":
            recommendations.push("🏦 Never respond to unsolicited financial messages")
            break
          case "social_1":
            recommendations.push("📞 Always verify caller identity through official channels")
            break
        }
      }
    })

    // Add general recommendations based on overall risk
    if (riskLevel === "high") {
      recommendations.push("🚨 Take immediate action to secure your digital presence")
      recommendations.push("📚 Complete fraud protection training games regularly")
    } else if (riskLevel === "medium") {
      recommendations.push("⚠️ Focus on improving your weakest security areas")
      recommendations.push("🎯 Practice with fraud detection simulators")
    } else {
      recommendations.push("✅ Maintain your excellent security practices")
      recommendations.push("👥 Help educate others about fraud prevention")
    }

    return recommendations.slice(0, 6) // Limit to 6 recommendations
  }

  const resetAssessment = () => {
    setCurrentQuestion(0)
    setAnswers({})
    setShowResults(false)
    setResult(null)
  }

  if (showResults && result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link href="/fraud">
              <Button variant="outline" size="sm">
                <Home className="w-4 h-4 mr-2" />
                Back to Fraud Training
              </Button>
            </Link>
            <Button onClick={resetAssessment} variant="outline" size="sm">
              <RotateCcw className="w-4 h-4 mr-2" />
              Retake Assessment
            </Button>
          </div>

          {/* Overall Results */}
          <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm mb-6">
            <CardHeader className="text-center">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                result.riskLevel === "low" ? "bg-green-500" :
                result.riskLevel === "medium" ? "bg-yellow-500" : "bg-red-500"
              }`}>
                {result.riskLevel === "low" ? <Shield className="w-8 h-8 text-white" /> :
                 result.riskLevel === "medium" ? <AlertTriangle className="w-8 h-8 text-white" /> :
                 <XCircle className="w-8 h-8 text-white" />}
              </div>
              <CardTitle className="text-2xl">Your Fraud Risk Assessment</CardTitle>
              <div className="text-4xl font-bold mt-4 mb-2">
                {Math.round(result.percentage)}%
              </div>
              <Badge className={`text-lg px-4 py-2 ${
                result.riskLevel === "low" ? "bg-green-500" :
                result.riskLevel === "medium" ? "bg-yellow-500" : "bg-red-500"
              }`}>
                {result.riskLevel === "low" ? "🛡️ Low Risk" :
                 result.riskLevel === "medium" ? "⚠️ Medium Risk" : "🚨 High Risk"}
              </Badge>
            </CardHeader>
            <CardContent>
              <Progress value={result.percentage} className="h-4 mb-4" />
              <p className="text-center text-gray-600">
                {result.riskLevel === "low" ? "Excellent! You have strong fraud protection habits." :
                 result.riskLevel === "medium" ? "Good foundation, but there's room for improvement." :
                 "Your current practices put you at risk. Immediate action recommended."}
              </p>
            </CardContent>
          </Card>

          {/* Category Breakdown */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            {Object.entries(result.categories).map(([key, category]) => {
              const IconComponent = categoryIcons[key as keyof typeof categoryIcons]
              return (
                <Card key={key} className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                      <IconComponent className="w-5 h-5" />
                      {category.name}
                      <Badge className={`ml-auto ${
                        category.level === "low" ? "bg-green-500" :
                        category.level === "medium" ? "bg-yellow-500" : "bg-red-500"
                      }`}>
                        {category.level}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span>Score</span>
                        <span>{category.score}/{category.maxScore}</span>
                      </div>
                      <Progress value={(category.score / category.maxScore) * 100} className="h-2" />
                    </div>
                    <div className="space-y-2">
                      {category.recommendations.slice(0, 2).map((rec, index) => (
                        <div key={index} className="text-sm text-gray-600 flex items-start gap-2">
                          <Target className="w-3 h-3 mt-1 text-blue-500 flex-shrink-0" />
                          {rec}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Personalized Recommendations */}
          <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-yellow-500" />
                Your Personalized Action Plan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {result.personalizedRecommendations.map((rec, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{rec}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card className="rounded-xl shadow-lg border-0 bg-gradient-to-r from-blue-500 to-green-500 text-white">
            <CardContent className="p-6 text-center">
              <TrendingUp className="w-12 h-12 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Ready to Improve Your Security?</h3>
              <p className="text-blue-100 mb-4">
                Take action on your recommendations and practice with our interactive fraud games!
              </p>
              <div className="flex gap-4 justify-center">
                <Link href="/fraud">
                  <Button variant="secondary" className="bg-white text-blue-600 hover:bg-gray-100">
                    Start Training
                  </Button>
                </Link>
                <Button onClick={resetAssessment} variant="outline" className="border-white text-white hover:bg-white hover:text-blue-600">
                  Retake Assessment
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const progress = ((currentQuestion + 1) / questions.length) * 100
  const question = questions[currentQuestion]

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
          <div className="text-sm text-gray-600">
            Question {currentQuestion + 1} of {questions.length}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Assessment Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-3" />
        </div>

        {/* Question Card */}
        <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-blue-500 text-white`}>
                {React.createElement(categoryIcons[question.category], { className: "w-5 h-5" })}
              </div>
              <div>
                <Badge variant="outline" className="mb-2">
                  {categoryNames[question.category]}
                </Badge>
                <CardTitle className="text-xl">{question.question}</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <RadioGroup className="space-y-4">
              {question.options.map((option, index) => (
                <div
                  key={index}
                  className={`flex items-center space-x-3 p-4 rounded-lg border-2 cursor-pointer transition-all hover:bg-blue-50 hover:border-blue-300`}
                  onClick={() => handleAnswer(index)}
                >
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                    {option.text}
                  </Label>
                  <div className="flex items-center gap-2">
                    {option.risk === 0 && <Shield className="w-4 h-4 text-green-500" />}
                    {option.risk === 1 && <CheckCircle className="w-4 h-4 text-blue-500" />}
                    {option.risk === 2 && <AlertTriangle className="w-4 h-4 text-yellow-500" />}
                    {option.risk === 3 && <XCircle className="w-4 h-4 text-red-500" />}
                  </div>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Info Box */}
        <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm mt-6">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-blue-500" />
              <span className="font-medium text-sm">Assessment Information</span>
            </div>
            <p className="text-xs text-gray-600">
              This assessment evaluates your current fraud protection practices. Be honest in your responses 
              to get the most accurate recommendations for improving your security.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}