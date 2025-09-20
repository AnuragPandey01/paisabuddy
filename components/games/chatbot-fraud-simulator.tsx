"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { 
  MessageSquare, 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Clock,
  Trophy,
  Home,
  RotateCcw,
  Phone,
  Heart,
  DollarSign,
  Bot,
  Monitor,
  Gift
} from "lucide-react"
import Link from "next/link"

interface Message {
  id: string
  sender: "scammer" | "user"
  text: string
  timestamp: Date
  isTyping?: boolean
}

interface ResponseOption {
  id: string
  text: string
  type: "safe" | "risky" | "dangerous"
  points: number
  feedback: string
}

interface ChatScenario {
  id: string
  title: string
  scammerType: "romance" | "tech_support" | "lottery" | "investment" | "fake_bank"
  icon: string
  description: string
  initialMessage: string
  responses: { [key: string]: { scammerReply: string, options: ResponseOption[] } }
  riskLevel: "low" | "medium" | "high"
}

const chatScenarios: ChatScenario[] = [
  {
    id: "romance_scam",
    title: "Romance Scammer",
    scammerType: "romance",
    icon: "heart",
    description: "Someone claiming to be in love wants financial help",
    initialMessage: "Hi beautiful! I've been watching your profile and I think we could be perfect together. I'm David, a US Army soldier stationed in Afghanistan. ❤️",
    responses: {
      start: {
        scammerReply: "I know this might seem sudden, but I felt an instant connection. I'm deployed here for 6 more months. Would you like to get to know each other better? 💕",
        options: [
          { id: "curious", text: "Tell me more about yourself", type: "risky", points: 0, feedback: "Being curious is natural, but be cautious with strangers online." },
          { id: "suspicious", text: "This seems too fast. I'm not interested.", type: "safe", points: 15, feedback: "Good instinct! Romance scammers often move quickly." },
          { id: "interested", text: "I'd love to get to know you better! ❤️", type: "dangerous", points: -10, feedback: "Danger! You're encouraging a potential scammer." }
        ]
      },
      curious: {
        scammerReply: "I'm 35, originally from Texas. I lost my wife in a car accident 2 years ago. Being here is lonely, but talking to you brightens my day. Can I trust you with something personal? 😢",
        options: [
          { id: "sympathetic", text: "I'm so sorry for your loss. What do you want to share?", type: "risky", points: -5, feedback: "Scammers use sob stories to build emotional connections." },
          { id: "verify", text: "Can you video call to prove you're real?", type: "safe", points: 20, feedback: "Excellent! Always verify someone's identity before getting emotionally involved." },
          { id: "personal", text: "Of course, you can trust me with anything", type: "dangerous", points: -15, feedback: "Never promise trust to strangers online." }
        ]
      },
      verify: {
        scammerReply: "I wish I could, but military rules are strict here. No video calls allowed for security. But I have something urgent - my mother is sick and I need to send money home. Can you help? 🙏",
        options: [
          { id: "help_money", text: "How much do you need? I can help.", type: "dangerous", points: -25, feedback: "MAJOR RED FLAG! Never send money to online strangers." },
          { id: "suspicious_now", text: "This sounds like a scam. I'm blocking you.", type: "safe", points: 30, feedback: "Perfect! You recognized the money request red flag." },
          { id: "questions", text: "Why can't the military help with family emergencies?", type: "safe", points: 10, feedback: "Good questioning! Real military has support systems." }
        ]
      }
    },
    riskLevel: "high"
  },
  {
    id: "tech_support",
    title: "Fake Tech Support",
    scammerType: "tech_support",
    icon: "monitor",
    description: "Someone claiming to be from Microsoft tech support",
    initialMessage: "Hello, this is Microsoft Security Alert. We have detected suspicious activity on your computer. Your system may be compromised. Please respond immediately for assistance.",
    responses: {
      start: {
        scammerReply: "Thank you for responding. We show multiple virus infections on your Windows computer. We need to remove these immediately before they steal your banking information. Can you access your computer now?",
        options: [
          { id: "panic", text: "Oh no! Yes, I'm at my computer. Help me!", type: "dangerous", points: -20, feedback: "Never panic! Microsoft doesn't contact users directly about viruses." },
          { id: "suspicious", text: "How did you get my number? Microsoft doesn't call people.", type: "safe", points: 25, feedback: "Correct! Microsoft never makes unsolicited security calls." },
          { id: "verify", text: "Can you give me your Microsoft employee ID?", type: "safe", points: 15, feedback: "Good verification attempt, but real companies wouldn't contact you this way." }
        ]
      },
      panic: {
        scammerReply: "Good. Now we need to take remote control of your computer to remove the viruses. Please download TeamViewer from teamviewer.com and give me the access code.",
        options: [
          { id: "download", text: "Okay, I'm downloading it now", type: "dangerous", points: -30, feedback: "NEVER give remote access to strangers! This is how they steal everything." },
          { id: "hesitate", text: "I'm not comfortable with that. Can't you fix it remotely?", type: "risky", points: 5, feedback: "Good hesitation, but you should hang up immediately." },
          { id: "refuse", text: "I'm not downloading anything. This is a scam!", type: "safe", points: 30, feedback: "Excellent! You recognized the remote access trap." }
        ]
      }
    },
    riskLevel: "high"
  },
  {
    id: "lottery_scam",
    title: "Lottery Winner",
    scammerType: "lottery",
    icon: "gift",
    description: "Congratulations, you've won a lottery you never entered!",
    initialMessage: "CONGRATULATIONS! You have WON ₹50,00,000 in the Facebook International Lottery! Your winning number is FB/2025/WIN/789. Contact us immediately to claim your prize!",
    responses: {
      start: {
        scammerReply: "This is absolutely genuine! You were selected from millions of Facebook users. To process your winnings, we need a small processing fee of ₹25,000. This is refundable and standard procedure.",
        options: [
          { id: "excited", text: "Amazing! How do I pay the processing fee?", type: "dangerous", points: -25, feedback: "SCAM! Legitimate lotteries never ask for upfront fees." },
          { id: "suspicious", text: "I never entered any lottery. This seems fake.", type: "safe", points: 20, feedback: "Correct! You can't win a lottery you never entered." },
          { id: "verify", text: "Can you send me official documentation?", type: "risky", points: 5, feedback: "Scammers can create fake documents. Trust your instincts." }
        ]
      },
      excited: {
        scammerReply: "Perfect! You can pay via Google Pay to this number: +91-9876543210. Once paid, we'll transfer your ₹50 lakhs within 24 hours. Many people have already received their winnings!",
        options: [
          { id: "pay", text: "Sending ₹25,000 now via Google Pay", type: "dangerous", points: -50, feedback: "DISASTER! You just lost ₹25,000 to scammers. Never pay fees to claim prizes." },
          { id: "second_thoughts", text: "Wait, this doesn't feel right. Let me think about it.", type: "safe", points: 15, feedback: "Good! Always pause when asked for money, even if you're excited." },
          { id: "research", text: "Let me verify this with Facebook first", type: "safe", points: 25, feedback: "Smart! Always verify with the supposed source company." }
        ]
      }
    },
    riskLevel: "medium"
  }
]

export function ChatbotFraudSimulator() {
  const [selectedScenario, setSelectedScenario] = useState<ChatScenario | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [currentStage, setCurrentStage] = useState("start")
  const [score, setScore] = useState(0)
  const [gameCompleted, setGameCompleted] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [riskLevel, setRiskLevel] = useState(0)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const startScenario = (scenario: ChatScenario) => {
    setSelectedScenario(scenario)
    setMessages([{
      id: "1",
      sender: "scammer",
      text: scenario.initialMessage,
      timestamp: new Date()
    }])
    setCurrentStage("start")
    setScore(0)
    setGameCompleted(false)
    setShowResults(false)
    setRiskLevel(0)
  }

  const sendResponse = (option: ResponseOption) => {
    if (!selectedScenario || gameCompleted) return

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: option.text,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setScore(prev => prev + option.points)

    // Update risk level based on response type
    if (option.type === "dangerous") {
      setRiskLevel(prev => prev + 30)
    } else if (option.type === "risky") {
      setRiskLevel(prev => prev + 10)
    } else {
      setRiskLevel(prev => Math.max(0, prev - 5))
    }

    // Show typing indicator
    setIsTyping(true)

    setTimeout(() => {
      setIsTyping(false)
      
      const nextStage = selectedScenario.responses[option.id]
      
      if (nextStage) {
        // Add scammer reply
        const scammerMessage: Message = {
          id: (Date.now() + 1).toString(),
          sender: "scammer", 
          text: nextStage.scammerReply,
          timestamp: new Date()
        }
        
        setMessages(prev => [...prev, scammerMessage])
        setCurrentStage(option.id)
      } else {
        // End conversation
        finishGame(option.feedback)
      }
    }, 1500 + Math.random() * 1000) // Random typing delay
  }

  const finishGame = (finalFeedback: string) => {
    setGameCompleted(true)
    
    // Add final feedback message
    const feedbackMessage: Message = {
      id: (Date.now() + 2).toString(),
      sender: "scammer",
      text: `[GAME OVER] ${finalFeedback}`,
      timestamp: new Date()
    }
    
    setMessages(prev => [...prev, feedbackMessage])
    
    setTimeout(() => {
      setShowResults(true)
      
      // Save XP to localStorage
      const saved = localStorage.getItem("paisabuddy-learning-progress")
      const progress = saved ? JSON.parse(saved) : { totalXP: 0, completedLessons: [] }
      progress.totalXP = (progress.totalXP || 0) + Math.max(0, Math.min(score + 50, 150))
      localStorage.setItem("paisabuddy-learning-progress", JSON.stringify(progress))
    }, 2000)
  }

  const resetGame = () => {
    setSelectedScenario(null)
    setMessages([])
    setCurrentStage("start")
    setScore(0)
    setGameCompleted(false)
    setShowResults(false)
    setRiskLevel(0)
  }

  const getRiskLevelColor = () => {
    if (riskLevel <= 20) return "bg-green-500"
    if (riskLevel <= 50) return "bg-yellow-500"
    return "bg-red-500"
  }

  const getRiskLevelText = () => {
    if (riskLevel <= 20) return "Low Risk"
    if (riskLevel <= 50) return "Medium Risk"
    return "High Risk"
  }

  if (!selectedScenario) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link href="/fraud">
              <Button variant="outline" size="sm">
                <Home className="w-4 h-4 mr-2" />
                Back to Fraud Training
              </Button>
            </Link>
          </div>

          <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm mb-6">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Chatbot Fraud Simulator</CardTitle>
              <p className="text-gray-600">Practice spotting scammers in realistic chat conversations</p>
            </CardHeader>
          </Card>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {chatScenarios.map(scenario => (
              <Card key={scenario.id} className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm hover:shadow-xl transition-all cursor-pointer">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
                      {scenario.icon === "heart" && <Heart className="w-6 h-6 text-white" />}
                      {scenario.icon === "monitor" && <Monitor className="w-6 h-6 text-white" />}
                      {scenario.icon === "gift" && <Gift className="w-6 h-6 text-white" />}
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">{scenario.title}</CardTitle>
                      <Badge variant={
                        scenario.riskLevel === "high" ? "destructive" :
                        scenario.riskLevel === "medium" ? "secondary" : "default"
                      }>
                        {scenario.riskLevel} risk
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">{scenario.description}</p>
                  <div className="text-xs text-gray-500 mb-4 italic">
                    "{scenario.initialMessage.substring(0, 100)}..."
                  </div>
                  <Button 
                    onClick={() => startScenario(scenario)}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Start Chat
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm mt-6">
            <CardContent className="p-6">
              <h3 className="font-bold text-lg mb-4 text-center">How to Play</h3>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div className="text-center">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                  <h4 className="font-medium mb-1">Chat with Scammers</h4>
                  <p className="text-gray-600">Engage in realistic conversations with different types of scammers</p>
                </div>
                <div className="text-center">
                  <Shield className="w-8 h-8 mx-auto mb-2 text-green-500" />
                  <h4 className="font-medium mb-1">Make Safe Choices</h4>
                  <p className="text-gray-600">Choose responses that protect you from fraud attempts</p>
                </div>
                <div className="text-center">
                  <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
                  <h4 className="font-medium mb-1">Learn & Earn</h4>
                  <p className="text-gray-600">Get feedback and earn XP for smart security decisions</p>
                </div>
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
              Try Another Scenario
            </Button>
          </div>

          <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Conversation Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900 mb-2">{Math.max(0, score + 50)} Points</div>
                <Badge className="bg-green-500 text-white px-4 py-2">
                  +{Math.max(0, Math.min(score + 50, 150))} XP Earned!
                </Badge>
              </div>

              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-800">{selectedScenario.title}</div>
                  <div className="text-sm text-blue-600">Scenario Completed</div>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-800">{messages.filter(m => m.sender === "user").length}</div>
                  <div className="text-sm text-purple-600">Responses Sent</div>
                </div>
                <div className={`p-4 rounded-lg ${getRiskLevelColor().replace('bg-', 'bg-').replace('-500', '-50')}`}>
                  <div className="text-2xl font-bold text-gray-800">{getRiskLevelText()}</div>
                  <div className="text-sm text-gray-600">Final Risk Level</div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-bold text-lg">Conversation Highlights</h3>
                <div className="max-h-64 overflow-y-auto bg-gray-50 rounded-lg p-4 space-y-2">
                  {messages.map(message => (
                    <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-xs p-3 rounded-lg ${
                        message.sender === "user" 
                          ? "bg-blue-500 text-white" 
                          : message.text.startsWith("[GAME OVER]")
                            ? "bg-gray-200 text-gray-800 italic"
                            : "bg-white border border-gray-200"
                      }`}>
                        <div className="text-sm">{message.text}</div>
                        <div className="text-xs opacity-70 mt-1">
                          {message.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-center">
                <h3 className="font-bold text-lg mb-2">Security Rating</h3>
                <Badge className={`px-4 py-2 text-lg flex items-center gap-2 ${
                  score >= 20 ? "bg-green-500" :
                  score >= 0 ? "bg-yellow-500" : "bg-red-500"
                }`}>
                  {score >= 20 ? (
                    <>
                      <Shield className="w-4 h-4" />
                      Security Expert
                    </>
                  ) : score >= 0 ? (
                    <>
                      <AlertTriangle className="w-4 h-4" />
                      Needs Improvement
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      High Risk Behavior
                    </>
                  )}
                </Badge>
                <p className="text-sm text-gray-600 mt-2">
                  {score >= 20 ? "Excellent job identifying and avoiding the scam!" :
                   score >= 0 ? "Good awareness, but be more cautious next time." : 
                   "Be very careful! Review the warning signs of fraud."}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const currentResponse = selectedScenario.responses[currentStage]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 p-4">
      <div className="max-w-4xl mx-auto">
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
              <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                {selectedScenario.icon === "heart" && <Heart className="w-5 h-5 text-purple-500" />}
                {selectedScenario.icon === "monitor" && <Monitor className="w-5 h-5 text-purple-500" />}
                {selectedScenario.icon === "gift" && <Gift className="w-5 h-5 text-purple-500" />}
                {selectedScenario.title}
              </h1>
              <p className="text-gray-600 text-sm">{selectedScenario.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-lg font-bold">Score: {score}</div>
            <Badge className={`${getRiskLevelColor()} text-white`}>
              {getRiskLevelText()}
            </Badge>
          </div>
        </div>

        {/* Chat Interface */}
        <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="border-b">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                <Bot className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <div className="font-medium">Unknown Contact</div>
                <div className="text-sm text-gray-500">Online now</div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {/* Messages */}
            <div className="h-96 overflow-y-auto p-4 space-y-4">
              {messages.map(message => (
                <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-xs p-3 rounded-lg ${
                    message.sender === "user" 
                      ? "bg-blue-500 text-white" 
                      : message.text.startsWith("[GAME OVER]")
                        ? "bg-red-100 text-red-800 border border-red-300"
                        : "bg-gray-100"
                  }`}>
                    <div className="text-sm">{message.text}</div>
                    <div className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 p-3 rounded-lg">
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: "0.1s"}}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: "0.2s"}}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Response Options */}
            {currentResponse && !gameCompleted && (
              <div className="border-t p-4 space-y-3">
                <div className="text-sm font-medium text-gray-700">How do you respond?</div>
                {currentResponse.options.map(option => (
                  <Button
                    key={option.id}
                    onClick={() => sendResponse(option)}
                    variant="outline"
                    className={`w-full text-left justify-start h-auto p-3 ${
                      option.type === "safe" ? "border-green-300 hover:bg-green-50" :
                      option.type === "risky" ? "border-yellow-300 hover:bg-yellow-50" :
                      "border-red-300 hover:bg-red-50"
                    }`}
                    disabled={isTyping}
                  >
                    <div className="flex items-center gap-2">
                      {option.type === "safe" && <Shield className="w-4 h-4 text-green-600" />}
                      {option.type === "risky" && <AlertTriangle className="w-4 h-4 text-yellow-600" />}
                      {option.type === "dangerous" && <XCircle className="w-4 h-4 text-red-600" />}
                      <span>{option.text}</span>
                    </div>
                  </Button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tips */}
        <Card className="rounded-xl shadow-lg border-0 bg-white/90 backdrop-blur-sm mt-6">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-blue-500" />
              <span className="font-medium text-sm">Security Tips</span>
            </div>
            <div className="text-xs text-gray-600 space-y-1">
              <div>• Never send money to people you've only met online</div>
              <div>• Be suspicious of urgent requests or sob stories</div>
              <div>• Always verify identity through video calls or other means</div>
              <div>• Trust your instincts - if something feels wrong, it probably is</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}