'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MessageCircle, Send, X, Minimize2, Bot, User, HelpCircle, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Message {
  id: string
  content: string
  isUser: boolean
  timestamp: Date
}

interface ChatbotProps {
  className?: string
}

interface LoadingDotsProps {
  className?: string
}

interface ChatSize {
  width: number
  height: number
}

const LoadingDots: React.FC<LoadingDotsProps> = ({ className }) => (
  <div className={cn("flex space-x-1", className)}>
    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
  </div>
)

interface MessageBubbleProps {
  message: Message
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => (
  <div className={cn(
    'flex gap-2 max-w-[85%]',
    message.isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'
  )}>
    <div className={cn(
      'flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs',
      message.isUser 
        ? 'bg-primary text-primary-foreground' 
        : 'bg-muted text-muted-foreground'
    )}>
      {message.isUser ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
    </div>
    <div className={cn(
      'p-3 rounded-2xl text-sm leading-relaxed break-words',
      message.isUser
        ? 'bg-primary text-primary-foreground rounded-br-md'
        : 'bg-muted text-muted-foreground rounded-bl-md'
    )}>
      {message.content}
    </div>
  </div>
)

export function Chatbot({ className }: ChatbotProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [currentSize, setCurrentSize] = useState<ChatSize>({ width: 480, height: 640 })
  const [isMobile, setIsMobile] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: 'Hi! I\'m your Paisabuddy AI assistant! 🎯 I can help you navigate the platform, find the right games and learning modules, solve problems, and guide you through your financial education journey. What would you like to explore today?',
      isUser: false,
      timestamp: new Date(),
    },
  ])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen, isMinimized])

  // Handle responsive behavior
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 640)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const sendMessage = useCallback(async () => {
    if (!inputValue.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      isUser: true,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    const currentInput = inputValue
    setInputValue('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          message: currentInput,
          currentPath: pathname 
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      
      if (data.error) {
        throw new Error(data.error)
      }
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.response || 'I apologize, but I couldn\'t generate a proper response. Please try again.',
        isUser: false,
        timestamp: new Date(),
      }

      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: 'I\'m sorry, but I\'m having trouble connecting right now. Please check your internet connection and try again.',
        isUser: false,
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }, [inputValue, isLoading])

  const handleKeyPress = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }, [sendMessage])

  const toggleChat = useCallback(() => {
    setIsOpen(!isOpen)
    setIsMinimized(false)
  }, [isOpen])

  const minimizeChat = useCallback(() => {
    setIsMinimized(true)
  }, [])

  const closeChat = useCallback(() => {
    setIsOpen(false)
    setIsMinimized(false)
  }, [])

  // Quick action suggestions based on current page
  const getQuickActions = useCallback(() => {
    const baseActions = [
      "What games can I play to earn XP?",
      "How do I protect myself from fraud?",
      "Guide me through the platform features"
    ]

    if (pathname.includes('/dashboard')) {
      return ["Show me my portfolio options", "What can I do from the dashboard?", ...baseActions]
    } else if (pathname.includes('/learn')) {
      return ["What learning modules are available?", "Which games should I try first?", ...baseActions]
    } else if (pathname.includes('/fraud')) {
      return ["How do I spot phishing emails?", "What fraud games can I play?", ...baseActions]
    } else if (pathname.includes('/games')) {
      return ["Which game gives the most XP?", "How do the games work?", ...baseActions]
    } else if (pathname.includes('/simulator')) {
      return ["How do I use the trading simulator?", "What stocks should I practice with?", ...baseActions]
    }
    
    return baseActions
  }, [pathname])

  const handleQuickAction = useCallback(async (action: string) => {
    // Create a user message for the quick action
    const userMessage: Message = {
      id: Date.now().toString(),
      content: action,
      isUser: true,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          message: action,
          currentPath: pathname 
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      
      if (data.error) {
        throw new Error(data.error)
      }
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.response || 'I apologize, but I couldn\'t generate a proper response. Please try again.',
        isUser: false,
        timestamp: new Date(),
      }

      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      console.error('Error with quick action:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: 'I\'m sorry, but I\'m having trouble connecting right now. Please check your internet connection and try again.',
        isUser: false,
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }, [pathname])

  return (
    <div className={cn(
      'fixed z-50 transition-all duration-300',
      // Desktop positioning
      'bottom-4 right-4',
      // Mobile positioning - above bottom navigation (which is at bottom-6)
      'max-sm:bottom-24 max-sm:right-4',
      // Tablet positioning
      'sm:bottom-4 sm:right-4',
      className
    )}>
      {/* Chat Window */}
      {isOpen && (
        <div
          ref={chatContainerRef}
          className={cn(
            'mb-4 relative',
            // Mobile override - full width on small screens
            'max-sm:!w-[calc(100vw-2rem)] max-sm:!h-[70vh]'
          )}
          style={{
            width: isMobile ? 'calc(100vw - 2rem)' : currentSize.width,
            height: isMinimized ? 48 : (isMobile ? '70vh' : currentSize.height),
          }}
        >
          <Card className={cn(
            'shadow-2xl border-0 transition-all duration-300 ease-out relative',
            'chatbot-slide-up backdrop-blur-sm bg-background/95',
            'w-full h-full',
            isMinimized && 'overflow-hidden'
          )}>
            <CardHeader className="flex flex-row items-center justify-between p-4 border-b bg-muted/30">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-purple-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <CardTitle className="text-sm font-semibold">Paisabuddy Assistant</CardTitle>
                  <div className="text-xs text-muted-foreground">Your personal finance guide</div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 hover:bg-muted"
                  onClick={minimizeChat}
                  aria-label="Minimize chat"
                >
                  <Minimize2 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 hover:bg-muted"
                  onClick={closeChat}
                  aria-label="Close chat"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
          
          {!isMinimized && (
            <CardContent className="p-0 flex flex-col" style={{ height: 'calc(100% - 73px)' }}>
              {/* Messages Container */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
                {messages.map((message) => (
                  <MessageBubble key={message.id} message={message} />
                ))}
                
                {/* Quick Actions - Show only when there are few messages */}
                {messages.length <= 2 && !isLoading && (
                  <div className="space-y-2">
                    <div className="text-xs text-muted-foreground text-center mb-3">
                      💡 Quick suggestions for this page:
                    </div>
                    <div className="grid gap-2">
                      {getQuickActions().slice(0, 3).map((action, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          size="sm"
                          className="text-left justify-start h-auto p-3 text-xs bg-muted/30 hover:bg-muted/50 border-dashed"
                          onClick={() => handleQuickAction(action)}
                        >
                          <HelpCircle className="w-3 h-3 mr-2 flex-shrink-0" />
                          <span className="truncate">{action}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
                
                {isLoading && (
                  <div className="flex gap-2 max-w-[85%] mr-auto">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-xs">
                      <Bot className="w-3 h-3" />
                    </div>
                    <div className="bg-muted p-3 rounded-2xl rounded-bl-md">
                      <LoadingDots />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="border-t bg-muted/20 p-4 flex-shrink-0">
                <div className="flex gap-2 items-end">
                  <Input
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask me anything about finance..."
                    disabled={isLoading}
                    className="flex-1 min-h-[2.5rem] max-w-full resize-none border-muted-foreground/20"
                    maxLength={500}
                  />
                  <Button
                    size="sm"
                    onClick={sendMessage}
                    disabled={isLoading || !inputValue.trim()}
                    className="h-10 w-10 rounded-lg flex-shrink-0"
                    aria-label="Send message"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground mt-2 text-center">
                  Press Enter to send • {inputValue.length}/500 • Ask about features, games, or get help!
                </div>
              </div>
            </CardContent>
          )}
        </Card>
        </div>
      )}

      {/* Floating Button */}
      <Button
        size="lg"
        className={cn(
          'rounded-full shadow-lg hover:shadow-xl transition-all duration-300',
          'bg-primary hover:bg-primary/90 text-primary-foreground',
          'relative overflow-hidden group',
          // Desktop sizing
          'w-14 h-14',
          // Mobile sizing
          'max-sm:w-12 max-sm:h-12',
          // Animation states
          isOpen ? 'scale-90' : 'scale-100 animate-pulse hover:animate-none hover:scale-110'
        )}
        onClick={toggleChat}
        aria-label={isOpen ? "Close chat" : "Open chat assistant"}
      >
        <div className={cn(
          'transition-transform duration-200',
          isOpen ? 'rotate-180' : 'rotate-0'
        )}>
          {isOpen ? (
            <X className="h-5 w-5 max-sm:h-4 max-sm:w-4" />
          ) : (
            <MessageCircle className="h-5 w-5 max-sm:h-4 max-sm:w-4" />
          )}
        </div>
        
        {/* Notification dot for new features */}
        {!isOpen && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping" />
        )}
      </Button>
    </div>
  )
}