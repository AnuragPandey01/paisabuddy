"use client"

import { useState, useEffect, use } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { SandboxHeader } from "@/components/sandbox-header"
import { getSeedData, type SeedData, type Lesson } from "@/lib/data"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ChevronLeft, ChevronRight, Award, CheckCircle, XCircle, Home } from "lucide-react"
import pb from "@/lib/pb"
import { completeLesson, getUserXPData, isLessonCompleted } from "@/lib/xp-manager"

export default function LessonPage() {
  const params = useParams()
  const router = useRouter()
  const [seedData, setSeedData] = useState<SeedData | null>(null)
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [currentSlide, setCurrentSlide] = useState(0)
  const [showQuiz, setShowQuiz] = useState(false)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [completed, setCompleted] = useState(false)


  useEffect(() => {
    getSeedData().then((data) => {
      setSeedData(data)
      const foundLesson = data.lessons.find((l) => l.id === params.id)
      setLesson(foundLesson || null)
      
      // Check if lesson is already completed
      if (foundLesson) {
        const alreadyCompleted = isLessonCompleted(foundLesson.id)
        setCompleted(alreadyCompleted)
      }
    })
  }, [params.id])

  const nextSlide = () => {
    if (!lesson) return
    if (currentSlide < lesson.slides.length - 1) {
      setCurrentSlide(currentSlide + 1)
    } else {
      setShowQuiz(true)
    }
  }

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1)
    }
  }

  useEffect(() => {
    // Keep the PocketBase XP tracking for now
    async function getData() {
      try {
        const records = await pb.collection('user_xp').getFullList();
        console.log("User XP records:", records);
      } catch (error) {
        console.log("Error fetching user XP records:", error);
      }
    }
    getData()
  }, [])

  const handleContinue = async () => {
    router.push(`/learn`);
  }

  const submitQuiz = () => {
    if (!lesson || selectedAnswer === null) return

    const question = lesson.quiz[0]
    const correct = selectedAnswer === question.answer
    setIsCorrect(correct)
    setShowResult(true)

    console.log('Quiz submission:', { correct, lessonId: lesson.id, xp: lesson.xp })
    console.log('Is lesson already completed?', isLessonCompleted(lesson.id))

    if (correct && !isLessonCompleted(lesson.id)) {
      console.log('Awarding XP for lesson completion...')
      // Award XP and mark lesson as completed
      const updatedData = completeLesson(lesson.id, lesson.xp)
      console.log('Lesson completion result:', updatedData)
      setCompleted(true)
    } else if (correct && isLessonCompleted(lesson.id)) {
      console.log('Lesson already completed, no XP awarded')
      setCompleted(true)
    }
  }

  const resetQuiz = () => {
    setSelectedAnswer(null)
    setShowResult(false)
  }

  if (!seedData || !lesson) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-paisabuddy-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-paisabuddy-muted">Loading lesson...</p>
        </div>
      </div>
    )
  }

  const question = lesson.quiz[0]
  const progress = showQuiz ? 100 : ((currentSlide + 1) / lesson.slides.length) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50">
      <SandboxHeader />

      <div className="pt-20 pb-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Link href="/learn">
                <Button variant="outline" size="sm" className="rounded-xl bg-transparent">
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Back
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{lesson.title}</h1>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>{lesson.duration}</span>
                  <Badge variant="secondary">{lesson.xp} XP</Badge>
                </div>
              </div>
            </div>
            <Link href="/dashboard">
              <Button variant="outline" size="sm" className="rounded-xl bg-transparent">
                <Home className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>{showQuiz ? "Quiz" : `Slide ${currentSlide + 1} of ${lesson.slides.length}`}</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Content */}
          <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-8">
              {!showQuiz ? (
                /* Slide Content */
                <div className="text-center space-y-6">
                  <div className="w-16 h-16 gradient-paisabuddy rounded-full flex items-center justify-center mx-auto">
                    <span className="text-2xl font-bold text-white">{currentSlide + 1}</span>
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900">{lesson.slides[currentSlide]}</h2>
                  <div className="max-w-2xl mx-auto text-gray-600 leading-relaxed">
                    {currentSlide === 0 && lesson.id === "budgeting" && (
                      <div className="space-y-4">
                        <p>
                          Budgeting is the foundation of financial success. It helps you understand where your money
                          goes and ensures you're spending within your means.
                        </p>
                        <p>
                          A good budget gives you control over your finances and helps you achieve your financial goals
                          faster.
                        </p>
                      </div>
                    )}
                    {currentSlide === 1 && lesson.id === "budgeting" && (
                      <div className="space-y-4">
                        <p>The 50/30/20 rule is a simple budgeting framework:</p>
                        <div className="grid md:grid-cols-3 gap-4 mt-6">
                          <div className="p-4 bg-paisabuddy-lavender/30 rounded-xl">
                            <div className="text-2xl font-bold text-paisabuddy-primary mb-2">50%</div>
                            <div className="font-medium">Needs</div>
                            <div className="text-sm text-gray-600">Rent, groceries, utilities</div>
                          </div>
                          <div className="p-4 bg-paisabuddy-mint/10 rounded-xl">
                            <div className="text-2xl font-bold text-paisabuddy-mint mb-2">30%</div>
                            <div className="font-medium">Wants</div>
                            <div className="text-sm text-gray-600">Entertainment, dining out</div>
                          </div>
                          <div className="p-4 bg-paisabuddy-rose/10 rounded-xl">
                            <div className="text-2xl font-bold text-paisabuddy-rose mb-2">20%</div>
                            <div className="font-medium">Savings</div>
                            <div className="text-sm text-gray-600">Emergency fund, investments</div>
                          </div>
                        </div>
                      </div>
                    )}
                    {currentSlide === 2 && lesson.id === "budgeting" && (
                      <div className="space-y-4">
                        <p>Track your expenses to understand your spending patterns:</p>
                        <ul className="text-left space-y-2 max-w-md mx-auto">
                          <li className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-paisabuddy-primary rounded-full"></div>
                            Use apps or spreadsheets to record expenses
                          </li>
                          <li className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-paisabuddy-primary rounded-full"></div>
                            Categorize your spending (needs vs wants)
                          </li>
                          <li className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-paisabuddy-primary rounded-full"></div>
                            Review monthly to identify areas for improvement
                          </li>
                          <li className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-paisabuddy-primary rounded-full"></div>
                            Set realistic spending limits for each category
                          </li>
                        </ul>
                      </div>
                    )}
                    {/* Add similar content for other lessons */}
                    {lesson.id !== "budgeting" && (
                      <p>
                        This is the content for slide "{lesson.slides[currentSlide]}" of the {lesson.title} lesson.
                        Interactive content and detailed explanations would go here.
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                /* Quiz Content */
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-paisabuddy-mint rounded-full flex items-center justify-center mx-auto mb-4">
                      <Award className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Knowledge Check</h2>
                    <p className="text-gray-600">Test what you've learned!</p>
                  </div>

                  <div className="max-w-2xl mx-auto">
                    <Card className="border-2 border-paisabuddy-primary/20">
                      <CardHeader>
                        <CardTitle className="text-lg">{question.q}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {question.options.map((option, index) => (
                          <button
                            key={index}
                            onClick={() => !showResult && setSelectedAnswer(index)}
                            disabled={showResult}
                            className={`w-full p-4 text-left rounded-xl border-2 transition-all ${
                              showResult
                                ? index === question.answer
                                  ? "border-paisabuddy-mint bg-green-50 text-green-800"
                                  : index === selectedAnswer && index !== question.answer
                                    ? "border-paisabuddy-rose bg-red-50 text-red-800"
                                    : "border-gray-200 bg-gray-50 text-gray-500"
                                : selectedAnswer === index
                                  ? "border-paisabuddy-primary bg-paisabuddy-lavender"
                                  : "border-gray-200 hover:border-paisabuddy-primary/50 hover:bg-gray-50"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                                  showResult
                                    ? index === question.answer
                                      ? "border-paisabuddy-mint bg-paisabuddy-mint"
                                      : index === selectedAnswer && index !== question.answer
                                        ? "border-paisabuddy-rose bg-paisabuddy-rose"
                                        : "border-gray-300"
                                    : selectedAnswer === index
                                      ? "border-paisabuddy-primary bg-paisabuddy-primary"
                                      : "border-gray-300"
                                }`}
                              >
                                {showResult && index === question.answer && (
                                  <CheckCircle className="w-4 h-4 text-white" />
                                )}
                                {showResult && index === selectedAnswer && index !== question.answer && (
                                  <XCircle className="w-4 h-4 text-white" />
                                )}
                                {!showResult && selectedAnswer === index && (
                                  <div className="w-2 h-2 bg-white rounded-full" />
                                )}
                              </div>
                              <span>{option}</span>
                            </div>
                          </button>
                        ))}

                        {showResult && (
                          <div
                            className={`p-4 rounded-xl ${
                              isCorrect ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              {isCorrect ? (
                                <CheckCircle className="w-5 h-5 text-green-600" />
                              ) : (
                                <XCircle className="w-5 h-5 text-red-600" />
                              )}
                              <span className={`font-medium ${isCorrect ? "text-green-800" : "text-red-800"}`}>
                                {isCorrect ? "Correct!" : "Incorrect"}
                              </span>
                            </div>
                            <p className={`text-sm ${isCorrect ? "text-green-700" : "text-red-700"}`}>
                              {question.explanation}
                            </p>
                            {isCorrect && completed && (
                              <div className="mt-3 p-3 bg-paisabuddy-lavender rounded-lg">
                                <div className="flex items-center gap-2 text-paisabuddy-primary">
                                  <Award className="w-4 h-4" />
                                  <span className="font-medium">+{lesson.xp} XP earned!</span>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            {!showQuiz ? (
              <>
                <Button
                  variant="outline"
                  onClick={prevSlide}
                  disabled={currentSlide === 0}
                  className="rounded-xl bg-transparent"
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>
                <Button onClick={nextSlide} className="gradient-paisabuddy text-white rounded-xl">
                  {currentSlide === lesson.slides.length - 1 ? "Take Quiz" : "Next"}
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </>
            ) : (
              <div className="flex gap-4 ml-auto">
                {showResult ? (
                  <>
                    {!isCorrect && (
                      <Button variant="outline" onClick={resetQuiz} className="rounded-xl bg-transparent">
                        Try Again
                      </Button>
                    )}
                    <Button onClick={handleContinue}>
                      <Button className="gradient-paisabuddy text-white rounded-xl">
                        {isCorrect ? "Continue Learning" : "Back to Lessons"}
                      </Button>
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={submitQuiz}
                    disabled={selectedAnswer === null}
                    className="gradient-paisabuddy text-white rounded-xl"
                  >
                    Submit Answer
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
