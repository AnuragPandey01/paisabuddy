"use client"

import { useState, useEffect } from "react"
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

export default function LessonPageClient() {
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
  const [xp, setXp] = useState()

  useEffect(() => {
    getSeedData().then((data) => {
      setSeedData(data)
      const foundLesson = data.lessons.find((l) => l.id === params.id)
      setLesson(foundLesson || null)
    })
    async function getData() {
      try {
        const records = await pb.collection('user_xp').getFullList({requestKey: null});
        console.log('Fetched XP records:', records);
      } catch (error) {
        console.error('Error fetching XP records:', error);
      }
    } getData()
  }, [params.id])

  const handleContinue = async () => {
    const data = {
    "data": {earned_xp: lesson?.xp || 0, completed: completed},
    "user_id": pb.authStore.model?.id,
};
const record = await pb.collection('user_xp').create(data);

    router.push(`/learn/${params.id}`);
  } 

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

  const submitQuiz = () => {
    if (!lesson || selectedAnswer === null) return

    const correct = selectedAnswer === lesson.quiz[0].answer
    setIsCorrect(correct)
    setShowResult(true)
    if (correct) {
      setCompleted(true)
    }
  }

  const resetQuiz = () => {
    setSelectedAnswer(null)
    setShowResult(false)
    setIsCorrect(false)
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-white">
        <SandboxHeader />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-gray-600">Loading lesson...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <SandboxHeader />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <Link href="/learn" className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Lessons
          </Link>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{lesson.title}</h1>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <Award className="w-4 h-4" />
                  {lesson.xp} XP
                </span>
                <span>{lesson.duration}</span>
              </div>
            </div>
            <Badge variant="outline" className="w-fit">
              {showQuiz ? "Quiz" : `${currentSlide + 1}/${lesson.slides.length}`}
            </Badge>
          </div>
        </div>

        <div className="space-y-8">
          {!showQuiz && (
            <Progress 
              value={(currentSlide + 1) / lesson.slides.length * 100} 
              className="h-2" 
            />
          )}

          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
              <CardTitle className="text-xl">
                {showQuiz ? "Test Your Knowledge" : lesson.slides[currentSlide]}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              {!showQuiz ? (
                <div className="prose max-w-none">
                  <div className="text-gray-700 leading-relaxed text-lg">
                    {currentSlide === 0 && (
                      <div>
                        <p className="mb-4">{lesson.summary}</p>
                        <p className="text-base text-gray-600">
                          This lesson will teach you the fundamentals you need to build a strong financial foundation.
                        </p>
                      </div>
                    )}
                    {currentSlide === 1 && lesson.id === "budgeting" && (
                      <div>
                        <h3 className="text-xl font-semibold mb-4">The 50/30/20 Rule</h3>
                        <p className="mb-4">A simple budgeting framework that allocates your after-tax income:</p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li><strong>50% for Needs:</strong> Essential expenses like rent, groceries, utilities</li>
                          <li><strong>30% for Wants:</strong> Entertainment, dining out, hobbies</li>
                          <li><strong>20% for Savings & Debt:</strong> Emergency fund, investments, loan payments</li>
                        </ul>
                      </div>
                    )}
                    {currentSlide === 1 && lesson.id === "investing" && (
                      <div>
                        <h3 className="text-xl font-semibold mb-4">What is Investing?</h3>
                        <p className="mb-4">Investing means putting your money to work to generate returns over time.</p>
                        <p>Unlike saving money in a bank account, investing involves some risk but offers the potential for higher returns.</p>
                      </div>
                    )}
                    {currentSlide === 1 && lesson.id === "compound" && (
                      <div>
                        <h3 className="text-xl font-semibold mb-4">What is Compounding?</h3>
                        <p className="mb-4">Compounding is when you earn returns not just on your original investment, but also on the returns you've already earned.</p>
                        <p>It's like a snowball effect - your money grows faster as time goes on.</p>
                      </div>
                    )}
                    {currentSlide === 2 && (
                      <div>
                        <h3 className="text-xl font-semibold mb-4">Key Takeaways</h3>
                        <p className="mb-4">Remember these important points as you continue your financial journey:</p>
                        <ul className="list-disc pl-6 space-y-2">
                          <li>Start with small, manageable steps</li>
                          <li>Consistency is more important than perfection</li>
                          <li>Knowledge is your most powerful tool</li>
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="text-lg font-medium text-gray-900">
                    {lesson.quiz[0].q}
                  </div>
                  <div className="space-y-3">
                    {lesson.quiz[0].options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => !showResult && setSelectedAnswer(index)}
                        disabled={showResult}
                        className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                          showResult
                            ? index === lesson.quiz[0].answer
                              ? "border-green-500 bg-green-50 text-green-800"
                              : index === selectedAnswer && index !== lesson.quiz[0].answer
                              ? "border-red-500 bg-red-50 text-red-800"
                              : "border-gray-200 bg-gray-50 text-gray-600"
                            : selectedAnswer === index
                            ? "border-blue-500 bg-blue-50 text-blue-800"
                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            showResult && index === lesson.quiz[0].answer
                              ? "border-green-500 bg-green-500"
                              : showResult && index === selectedAnswer && index !== lesson.quiz[0].answer
                              ? "border-red-500 bg-red-500"
                              : selectedAnswer === index
                              ? "border-blue-500 bg-blue-500"
                              : "border-gray-300"
                          }`}>
                            {((showResult && index === lesson.quiz[0].answer) || 
                              (selectedAnswer === index && (!showResult || index === lesson.quiz[0].answer))) && (
                              <div className="w-2 h-2 rounded-full bg-white"></div>
                            )}
                            {showResult && index === selectedAnswer && index !== lesson.quiz[0].answer && (
                              <XCircle className="w-3 h-3 text-white" />
                            )}
                          </div>
                          <span>{option}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                  {showResult && (
                    <div className={`p-4 rounded-lg ${
                      isCorrect ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
                    }`}>
                      <div className="flex items-center space-x-2 mb-2">
                        {isCorrect ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-600" />
                        )}
                        <span className={`font-medium ${
                          isCorrect ? "text-green-800" : "text-red-800"
                        }`}>
                          {isCorrect ? "Correct!" : "Incorrect"}
                        </span>
                      </div>
                      <p className={`text-sm ${
                        isCorrect ? "text-green-700" : "text-red-700"
                      }`}>
                        {lesson.quiz[0].explanation}
                      </p>
                      {isCorrect && (
                        <div className="mt-3 flex items-center space-x-2 text-green-700">
                          <Award className="w-4 h-4" />
                          <span className="text-sm font-medium">+{lesson.xp} XP earned!</span>
                        </div>
                      )}
                    </div>
                  )}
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
                    <Button onClick={() => handleContinue()} >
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