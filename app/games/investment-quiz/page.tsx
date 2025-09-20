"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Target, Home, RotateCcw, Star, CheckCircle, XCircle } from "lucide-react"
import Link from "next/link"

interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

const quizQuestions: Question[] = [
  {
    id: "1",
    question: "What is the recommended percentage of income to save for retirement?",
    options: ["5%", "10-15%", "25%", "50%"],
    correctAnswer: 1,
    explanation: "Financial experts recommend saving 10-15% of your income for retirement to maintain your lifestyle."
  },
  {
    id: "2", 
    question: "What does 'diversification' mean in investing?",
    options: [
      "Putting all money in one stock",
      "Only investing in your home country", 
      "Spreading investments across different assets",
      "Investing only in bonds"
    ],
    correctAnswer: 2,
    explanation: "Diversification means spreading your investments across different types of assets to reduce risk."
  },
  {
    id: "3",
    question: "What is an emergency fund?",
    options: [
      "Money for vacation",
      "3-6 months of expenses saved",
      "Investment account",
      "Credit card limit"
    ],
    correctAnswer: 1,
    explanation: "An emergency fund should cover 3-6 months of living expenses for unexpected situations."
  },
  {
    id: "4",
    question: "What is compound interest?",
    options: [
      "Interest paid only on principal",
      "Interest paid on interest plus principal",
      "A type of loan",
      "A bank fee"
    ],
    correctAnswer: 1,
    explanation: "Compound interest is earning interest on both your initial investment and previously earned interest."
  },
  {
    id: "5",
    question: "What is the general relationship between risk and return in investing?",
    options: [
      "Higher risk, lower return",
      "Higher risk, higher potential return",
      "Risk doesn't affect return",
      "Lower risk, higher return"
    ],
    correctAnswer: 1,
    explanation: "Generally, investments with higher risk have the potential for higher returns, but also higher potential losses."
  }
]

export default function InvestmentQuizPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(quizQuestions.length).fill(null))
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [score, setScore] = useState(0)

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex)
  }

  const handleNextQuestion = () => {
    if (selectedAnswer !== null) {
      const newAnswers = [...answers]
      newAnswers[currentQuestion] = selectedAnswer
      setAnswers(newAnswers)
      
      setShowResult(true)
      setTimeout(() => {
        if (currentQuestion < quizQuestions.length - 1) {
          setCurrentQuestion(currentQuestion + 1)
          setSelectedAnswer(null)
          setShowResult(false)
        } else {
          finishQuiz(newAnswers)
        }
      }, 2000)
    }
  }

  const finishQuiz = (finalAnswers: (number | null)[]) => {
    const correctAnswers = finalAnswers.reduce((count: number, answer, index) => {
      return count + (answer === quizQuestions[index].correctAnswer ? 1 : 0)
    }, 0)
    
    const finalScore = Math.round((correctAnswers / quizQuestions.length) * 100)
    setScore(finalScore)
    setQuizCompleted(true)

    // Save XP to localStorage
    const saved = localStorage.getItem("paisabuddy-learning-progress")
    const progress = saved ? JSON.parse(saved) : { totalXP: 0, completedLessons: [] }
    progress.totalXP = (progress.totalXP || 0) + Math.min(finalScore, 75)
    localStorage.setItem("paisabuddy-learning-progress", JSON.stringify(progress))
  }

  const resetQuiz = () => {
    setCurrentQuestion(0)
    setSelectedAnswer(null)
    setShowResult(false)
    setAnswers(new Array(quizQuestions.length).fill(null))
    setQuizCompleted(false)
    setScore(0)
  }

  const currentQ = quizQuestions[currentQuestion]
  const progressPercentage = ((currentQuestion + 1) / quizQuestions.length) * 100

  if (quizCompleted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link href="/learn">
              <Button variant="outline" size="sm">
                <Home className="w-4 h-4 mr-2" />
                Back to Learn
              </Button>
            </Link>
            <Button onClick={resetQuiz} variant="outline" size="sm">
              <RotateCcw className="w-4 h-4 mr-2" />
              Retake Quiz
            </Button>
          </div>

          <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Quiz Completed!</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-6">
              <div>
                <div className="text-4xl font-bold text-gray-900 mb-2">{score}%</div>
                <p className="text-gray-600">
                  You got {answers.filter((answer, index) => answer === quizQuestions[index].correctAnswer).length} out of {quizQuestions.length} questions correct!
                </p>
              </div>

              <Badge className="bg-green-500 text-white px-4 py-2">
                +{Math.min(score, 75)} XP Earned!
              </Badge>

              <div className="text-left space-y-4">
                <h3 className="font-semibold text-lg">Review Your Answers:</h3>
                {quizQuestions.map((question, index) => {
                  const userAnswer = answers[index]
                  const isCorrect = userAnswer === question.correctAnswer
                  return (
                    <div key={question.id} className="p-4 border rounded-lg">
                      <div className="flex items-start gap-2 mb-2">
                        {isCorrect ? (
                          <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <p className="font-medium">{question.question}</p>
                          <p className="text-sm text-gray-600 mt-1">
                            Your answer: {userAnswer !== null ? question.options[userAnswer] : "Not answered"}
                          </p>
                          {!isCorrect && (
                            <p className="text-sm text-green-600 mt-1">
                              Correct answer: {question.options[question.correctAnswer]}
                            </p>
                          )}
                          <p className="text-sm text-gray-500 mt-2">{question.explanation}</p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/learn">
              <Button variant="outline" size="sm">
                <Home className="w-4 h-4 mr-2" />
                Back to Learn
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Investment Quiz</h1>
              <p className="text-gray-600">Test your investment knowledge!</p>
            </div>
          </div>
          <Button onClick={resetQuiz} variant="outline" size="sm">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset Quiz
          </Button>
        </div>

        {/* Progress */}
        <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm mb-6">
          <CardContent className="pt-6">
            <div className="flex justify-between text-sm mb-2">
              <span>Question {currentQuestion + 1} of {quizQuestions.length}</span>
              <span>{Math.round(progressPercentage)}% Complete</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </CardContent>
        </Card>

        {/* Question */}
        <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-500" />
              Question {currentQuestion + 1}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <h2 className="text-xl font-medium">{currentQ.question}</h2>
              
              <div className="space-y-3">
                {currentQ.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    disabled={showResult}
                    className={`w-full p-4 text-left border-2 rounded-lg transition-all ${
                      selectedAnswer === index
                        ? showResult
                          ? index === currentQ.correctAnswer
                            ? "border-green-500 bg-green-50"
                            : "border-red-500 bg-red-50"
                          : "border-blue-500 bg-blue-50"
                        : showResult && index === currentQ.correctAnswer
                        ? "border-green-500 bg-green-50"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    } ${showResult ? "cursor-default" : "cursor-pointer"}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        selectedAnswer === index
                          ? showResult
                            ? index === currentQ.correctAnswer
                              ? "border-green-500 bg-green-500"
                              : "border-red-500 bg-red-500"
                            : "border-blue-500 bg-blue-500"
                          : showResult && index === currentQ.correctAnswer
                          ? "border-green-500 bg-green-500"
                          : "border-gray-300"
                      }`}>
                        {((selectedAnswer === index) || (showResult && index === currentQ.correctAnswer)) && (
                          showResult && index === currentQ.correctAnswer ? (
                            <CheckCircle className="w-4 h-4 text-white" />
                          ) : showResult && selectedAnswer === index && index !== currentQ.correctAnswer ? (
                            <XCircle className="w-4 h-4 text-white" />
                          ) : (
                            <div className="w-2 h-2 bg-white rounded-full" />
                          )
                        )}
                      </div>
                      <span>{option}</span>
                    </div>
                  </button>
                ))}
              </div>

              {showResult && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">{currentQ.explanation}</p>
                </div>
              )}

              <Button 
                onClick={handleNextQuestion}
                disabled={selectedAnswer === null || showResult}
                className="w-full"
              >
                {currentQuestion === quizQuestions.length - 1 ? "Finish Quiz" : "Next Question"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}