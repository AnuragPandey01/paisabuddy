export interface User {
  name: string
  email: string
  sandboxBalance: number
}

export interface Stock {
  symbol: string
  name: string
  price: number
  change?: number
}

export interface StarterPortfolio {
  id: string
  name: string
  description: string
  allocation: {
    mf?: number
    stocks?: number
    cash?: number
  }
}

export interface Lesson {
  id: string
  title: string
  category: 'basics' | 'investing' | 'advanced'
  xp: number
  summary: string
  duration: string
  slides: string[]
  quiz: QuizQuestion[]
}

export interface QuizQuestion {
  q: string
  options: string[]
  answer: number
  explanation: string
}

export interface Mission {
  id: string
  title: string
  description: string
  tasks: string[]
  rewardXP: number
  progress: number
  total: number
}

export interface FraudScenario {
  id: string
  title: string
  prompt: string
  options: { id: string; text: string }[]
  correct: string
  explanation: string
  reward: number
  penalty: number
}

export interface SeedData {
  user: User
  simStocks: Stock[]
  starterPortfolios: StarterPortfolio[]
  lessons: Lesson[]
  missions: Mission[]
  fraudScenarios: FraudScenario[]
}

export async function getSeedData(): Promise<SeedData> {
  const response = await fetch("/seed.json")
  return response.json()
}
