"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"
import { 
  Smartphone, 
  Shield, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Trophy,
  Zap,
  QrCode,
  CreditCard,
  Eye,
  EyeOff
} from "lucide-react"

interface Transaction {
  id: string
  merchantName: string
  displayAmount: number
  correctAmount: number
  qrCode: string
  isValidMerchant: boolean
  isSecureQR: boolean
}

type GameStep = 'qr-scan' | 'amount-entry' | 'pin-entry' | 'result'

export function UPIMaster() {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'completed'>('menu')
  const [currentStep, setCurrentStep] = useState<GameStep>('qr-scan')
  const [currentTransaction, setCurrentTransaction] = useState<Transaction | null>(null)
  const [enteredAmount, setEnteredAmount] = useState('')
  const [enteredPin, setEnteredPin] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(1)
  const [transactionsCompleted, setTransactionsCompleted] = useState(0)
  const [lives, setLives] = useState(3)
  const [feedback, setFeedback] = useState('')
  const [timeLeft, setTimeLeft] = useState(60)

  const merchants = [
    "Cafe Coffee Day", "McDonald's", "Big Bazaar", "Reliance Digital", 
    "BookMyShow", "Swiggy", "Zomato", "Uber", "Ola", "Amazon Pay",
    "Fake Store 123", "Suspicious Shop", "Invalid Merchant", "Scam Store"
  ]

  const generateQRCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  }

  const generateTransaction = (): Transaction => {
    const isValid = Math.random() > 0.3
    const merchantIndex = isValid 
      ? Math.floor(Math.random() * 10) 
      : 10 + Math.floor(Math.random() * 4)
    
    const baseAmount = [50, 100, 250, 500, 1000, 2000][Math.floor(Math.random() * 6)]
    const displayAmount = isValid ? baseAmount : baseAmount + Math.floor(Math.random() * 50) + 1

    return {
      id: Math.random().toString(36).substr(2, 9),
      merchantName: merchants[merchantIndex],
      displayAmount,
      correctAmount: baseAmount,
      qrCode: generateQRCode(),
      isValidMerchant: isValid,
      isSecureQR: Math.random() > 0.2
    }
  }

  const startGame = () => {
    setGameState('playing')
    setCurrentStep('qr-scan')
    setScore(0)
    setLevel(1)
    setTransactionsCompleted(0)
    setLives(3)
    setTimeLeft(60)
    setCurrentTransaction(generateTransaction())
    setEnteredAmount('')
    setEnteredPin('')
    setFeedback('')
  }

  const scanQR = () => {
    if (!currentTransaction) return
    setCurrentStep('amount-entry')
  }

  const submitAmount = () => {
    if (!currentTransaction || !enteredAmount) return
    setCurrentStep('pin-entry')
  }

  const submitPayment = () => {
    if (!currentTransaction || !enteredPin) return
    
    const enteredAmountNum = parseFloat(enteredAmount)
    const correctPin = "1234" // In real game, this would be user's set PIN
    
    let points = 0
    let isSuccess = false
    
    // Check if transaction should be processed
    if (!currentTransaction.isValidMerchant) {
      if (enteredPin !== correctPin) {
        // Good - user sensed something wrong and entered wrong PIN
        points = 20
        isSuccess = true
        setFeedback("Good catch! You sensed something suspicious and didn't complete the payment.")
      } else {
        // Bad - completed payment to invalid merchant
        points = 0
        isSuccess = false
        setFeedback("Oops! You paid an invalid merchant. Always verify before paying.")
        setLives(prev => prev - 1)
      }
    } else if (Math.abs(enteredAmountNum - currentTransaction.displayAmount) > 1) {
      // Amount mismatch
      points = 0
      isSuccess = false
      setFeedback("Amount mismatch! Always verify the amount shown in QR with your entry.")
      setLives(prev => prev - 1)
    } else if (enteredPin === correctPin) {
      // Valid transaction completed successfully
      points = 15 + (currentTransaction.displayAmount > 1000 ? 5 : 0)
      isSuccess = true
      setFeedback("Payment successful! Transaction processed securely.")
    } else {
      // Wrong PIN
      points = 0
      isSuccess = false
      setFeedback("Wrong PIN entered. Transaction failed.")
      setLives(prev => prev - 1)
    }
    
    setScore(prev => prev + points)
    setTransactionsCompleted(prev => prev + 1)
    setCurrentStep('result')
    
    setTimeout(() => {
      if (lives <= 1 && !isSuccess) {
        setGameState('completed')
      } else if (transactionsCompleted >= 8) {
        setGameState('completed')
      } else {
        nextTransaction()
      }
    }, 3000)
  }

  const nextTransaction = () => {
    setCurrentTransaction(generateTransaction())
    setCurrentStep('qr-scan')
    setEnteredAmount('')
    setEnteredPin('')
    setFeedback('')
  }

  const handleNumPadClick = (num: string, isPin = false) => {
    if (isPin) {
      if (enteredPin.length < 4) {
        setEnteredPin(prev => prev + num)
      }
    } else {
      if (enteredAmount.length < 6) {
        setEnteredAmount(prev => prev + num)
      }
    }
  }

  const clearInput = (isPin = false) => {
    if (isPin) {
      setEnteredPin('')
    } else {
      setEnteredAmount('')
    }
  }

  const deleteLastDigit = (isPin = false) => {
    if (isPin) {
      setEnteredPin(prev => prev.slice(0, -1))
    } else {
      setEnteredAmount(prev => prev.slice(0, -1))
    }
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
    return Math.floor(score / 5) + (transactionsCompleted * 10)
  }

  const NumPad = ({ onNumberClick, onClear, onDelete, isPin = false }: {
    onNumberClick: (num: string) => void
    onClear: () => void
    onDelete: () => void
    isPin?: boolean
  }) => (
    <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
        <Button
          key={num}
          variant="outline"
          className="h-12 text-lg font-semibold"
          onClick={() => onNumberClick(num.toString())}
        >
          {num}
        </Button>
      ))}
      <Button variant="outline" className="h-12" onClick={onClear}>
        Clear
      </Button>
      <Button
        variant="outline"
        className="h-12 text-lg font-semibold"
        onClick={() => onNumberClick('0')}
      >
        0
      </Button>
      <Button variant="outline" className="h-12" onClick={onDelete}>
        ⌫
      </Button>
    </div>
  )

  if (gameState === 'menu') {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Smartphone className="w-8 h-8 text-blue-600" />
          </div>
          <CardTitle className="text-2xl mb-2">UPI Master</CardTitle>
          <p className="text-muted-foreground">
            Experience real UPI payment flow! Scan QR codes, enter amounts, and complete secure payments.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <QrCode className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <h3 className="font-semibold">Scan QR Codes</h3>
              <p className="text-sm text-muted-foreground">Identify valid merchants</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <CreditCard className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <h3 className="font-semibold">Enter Amount</h3>
              <p className="text-sm text-muted-foreground">Verify payment amounts</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <Shield className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <h3 className="font-semibold">Secure PIN</h3>
              <p className="text-sm text-muted-foreground">Complete with 4-digit PIN</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="font-semibold">How to Play:</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Scan QR codes and check merchant validity
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Enter exact payment amount using numpad
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Use PIN 1234 for valid payments only
              </li>
              <li className="flex items-center gap-2">
                <XCircle className="w-4 h-4 text-red-600" />
                Avoid suspicious merchants and wrong amounts
              </li>
            </ul>
          </div>

          <Button onClick={startGame} className="w-full" size="lg">
            <Zap className="w-4 h-4 mr-2" />
            Start UPI Experience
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
          <CardTitle className="text-2xl mb-2">UPI Master Complete!</CardTitle>
          <p className="text-muted-foreground">Excellent UPI payment handling!</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{score}</div>
              <div className="text-sm text-muted-foreground">Final Score</div>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{transactionsCompleted}</div>
              <div className="text-sm text-muted-foreground">Payments</div>
            </div>
          </div>

          <Alert>
            <Trophy className="w-4 h-4" />
            <AlertDescription>
              You earned <strong>{getXPReward()} XP</strong> for mastering UPI payments!
            </AlertDescription>
          </Alert>

          <div className="flex gap-3">
            <Button onClick={startGame} variant="outline" className="flex-1">
              Play Again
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
    <div className="max-w-md mx-auto">
      {/* Phone Header */}
      <div className="bg-slate-900 text-white p-4 rounded-t-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5" />
            <span className="font-semibold">UPI Pay</span>
          </div>
          <Badge variant="secondary">{timeLeft}s</Badge>
        </div>
        <div className="grid grid-cols-4 gap-2 mt-3 text-center text-xs">
          <div>
            <div className="font-bold text-blue-400">{score}</div>
            <div>Score</div>
          </div>
          <div>
            <div className="font-bold text-red-400">{lives}</div>
            <div>Lives</div>
          </div>
          <div>
            <div className="font-bold text-green-400">{transactionsCompleted}</div>
            <div>Done</div>
          </div>
          <div>
            <div className="font-bold text-purple-400">{level}</div>
            <div>Level</div>
          </div>
        </div>
      </div>

      {/* Phone Content */}
      <Card className="rounded-none rounded-b-2xl border-t-0">
        <CardContent className="p-6">
          {currentStep === 'qr-scan' && currentTransaction && (
            <div className="space-y-6 text-center">
              <div className="space-y-2">
                <h2 className="text-xl font-bold">Scan QR Code</h2>
                <p className="text-muted-foreground">Point your camera at the QR code below</p>
              </div>
              
              {/* QR Code Display */}
              <div className="border-2 border-dashed border-gray-300 p-8 rounded-lg">
                <div className="w-32 h-32 mx-auto bg-gray-900 flex items-center justify-center rounded-lg">
                  <QrCode className="w-20 h-20 text-white" />
                </div>
                <div className="mt-4 text-xs text-muted-foreground font-mono">
                  {currentTransaction.qrCode}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-lg font-semibold">{currentTransaction.merchantName}</div>
                <div className="text-2xl font-bold text-green-600">₹{currentTransaction.displayAmount}</div>
                {!currentTransaction.isValidMerchant && (
                  <div className="text-xs text-orange-600">⚠️ Verify merchant carefully</div>
                )}
              </div>

              <Button onClick={scanQR} className="w-full" size="lg">
                <QrCode className="w-4 h-4 mr-2" />
                Scan with Phone
              </Button>
            </div>
          )}

          {currentStep === 'amount-entry' && currentTransaction && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-xl font-bold">Enter Amount</h2>
                <p className="text-muted-foreground">Paying to {currentTransaction.merchantName}</p>
              </div>

              <div className="text-center">
                <div className="text-3xl font-bold mb-2">₹{enteredAmount || '0'}</div>
                <div className="text-sm text-muted-foreground">
                  QR Amount: ₹{currentTransaction.displayAmount}
                </div>
              </div>

              <NumPad
                onNumberClick={(num) => handleNumPadClick(num, false)}
                onClear={() => clearInput(false)}
                onDelete={() => deleteLastDigit(false)}
              />

              <Button 
                onClick={submitAmount} 
                className="w-full" 
                size="lg"
                disabled={!enteredAmount}
              >
                Continue to Payment
              </Button>
            </div>
          )}

          {currentStep === 'pin-entry' && currentTransaction && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-xl font-bold">Enter UPI PIN</h2>
                <p className="text-muted-foreground">
                  Paying ₹{enteredAmount} to {currentTransaction.merchantName}
                </p>
              </div>

              <div className="text-center">
                <div className="flex justify-center gap-2 mb-4">
                  {[0, 1, 2, 3].map(index => (
                    <div
                      key={index}
                      className="w-12 h-12 border-2 rounded-lg flex items-center justify-center text-xl font-bold"
                    >
                      {showPin ? (enteredPin[index] || '') : (enteredPin[index] ? '•' : '')}
                    </div>
                  ))}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPin(!showPin)}
                  className="text-xs"
                >
                  {showPin ? <EyeOff className="w-3 h-3 mr-1" /> : <Eye className="w-3 h-3 mr-1" />}
                  {showPin ? 'Hide' : 'Show'} PIN
                </Button>
              </div>

              <NumPad
                onNumberClick={(num) => handleNumPadClick(num, true)}
                onClear={() => clearInput(true)}
                onDelete={() => deleteLastDigit(true)}
                isPin={true}
              />

              <Button 
                onClick={submitPayment} 
                className="w-full" 
                size="lg"
                disabled={enteredPin.length !== 4}
              >
                <Shield className="w-4 h-4 mr-2" />
                Pay Now
              </Button>
            </div>
          )}

          {currentStep === 'result' && (
            <div className="space-y-6 text-center">
              <div className="space-y-4">
                {feedback.includes('successful') || feedback.includes('Good catch') ? (
                  <CheckCircle className="w-16 h-16 text-green-600 mx-auto" />
                ) : (
                  <XCircle className="w-16 h-16 text-red-600 mx-auto" />
                )}
                
                <div>
                  <h2 className="text-xl font-bold mb-2">Transaction Result</h2>
                  <p className="text-muted-foreground">{feedback}</p>
                </div>

                {currentTransaction && (
                  <div className="text-sm space-y-1">
                    <div>Merchant: {currentTransaction.merchantName}</div>
                    <div>Amount: ₹{enteredAmount}</div>
                    <div>Status: {feedback.includes('successful') || feedback.includes('Good catch') ? 'Success' : 'Failed'}</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}