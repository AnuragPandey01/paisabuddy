/**
 * Centralized XP Management System
 * Handles all XP operations consistently across the entire application
 */

export interface UserXPData {
  totalXP: number
  completedLessons: string[]
  achievements: string[]
  level: number
  currentStreak: number
  longestStreak: 0
  gamesPlayed: number
  perfectScores: number
  fraudsDetected: number
  lastPlayDate: string
  assessmentsTaken?: number
}

export interface XPTransaction {
  type: 'lesson' | 'game' | 'achievement' | 'assessment' | 'quiz'
  amount: number
  source: string // e.g., 'budgeting-basics', 'phishing-game', 'first_achievement'
  timestamp?: string
}

export interface LevelInfo {
  level: number
  title: string
  minXP: number
  maxXP: number
}

const STORAGE_KEY = 'paisabuddy-xp-data'
const HISTORY_KEY = 'paisabuddy-xp-history'

// Level system configuration
const LEVEL_THRESHOLDS = [
  { level: 1, title: "Beginner", minXP: 0, maxXP: 99 },
  { level: 2, title: "Learner", minXP: 100, maxXP: 299 },
  { level: 3, title: "Explorer", minXP: 300, maxXP: 599 },
  { level: 4, title: "Investor", minXP: 600, maxXP: 999 },
  { level: 5, title: "Expert", minXP: 1000, maxXP: Infinity }
]

/**
 * Get current user XP data from localStorage
 */
export function getUserXPData(): UserXPData {
  if (typeof window === 'undefined') {
    return getDefaultXPData()
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const data = JSON.parse(saved)
      // Ensure all required fields exist with defaults
      const userData = {
        totalXP: data.totalXP || 0,
        completedLessons: data.completedLessons || [],
        achievements: data.achievements || [],
        level: data.level || 1,
        currentStreak: data.currentStreak || 0,
        longestStreak: data.longestStreak || 0,
        gamesPlayed: data.gamesPlayed || 0,
        perfectScores: data.perfectScores || 0,
        fraudsDetected: data.fraudsDetected || 0,
        lastPlayDate: data.lastPlayDate || '',
        assessmentsTaken: data.assessmentsTaken || 0
      }
      console.log('📊 Retrieved XP data from localStorage:', userData)
      return userData
    }
  } catch (error) {
    console.error('❌ Error loading XP data:', error)
  }

  console.log('🆕 No XP data found, returning default')
  return getDefaultXPData()
}

/**
 * Save user XP data to localStorage
 */
export function saveUserXPData(data: UserXPData): void {
  if (typeof window === 'undefined') return

  try {
    // Update level based on current XP
    data.level = getLevelFromXP(data.totalXP).level
    console.log('💾 Saving XP data to localStorage:', data)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    console.log('✅ XP data saved successfully')
  } catch (error) {
    console.error('❌ Error saving XP data:', error)
  }
}

/**
 * Add XP to user's total and save transaction history
 */
export function addXP(transaction: XPTransaction): UserXPData {
  const currentData = getUserXPData()
  const newData = {
    ...currentData,
    totalXP: currentData.totalXP + transaction.amount
  }

  // Update level if necessary
  newData.level = getLevelFromXP(newData.totalXP).level

  // Save updated data
  saveUserXPData(newData)

  // Save transaction to history
  saveXPTransaction({
    ...transaction,
    timestamp: new Date().toISOString()
  })

  return newData
}

/**
 * Add completed lesson and XP
 */
export function completeLesson(lessonId: string, xpReward: number): UserXPData {
  console.log(`🎓 Completing lesson: ${lessonId} for ${xpReward} XP`)
  const currentData = getUserXPData()
  console.log('Current XP data:', currentData)
  
  // Prevent duplicate lesson completion
  if (currentData.completedLessons.includes(lessonId)) {
    console.log(`⚠️ Lesson ${lessonId} already completed, no XP awarded`)
    return currentData
  }

  const newData = {
    ...currentData,
    completedLessons: [...currentData.completedLessons, lessonId],
    totalXP: currentData.totalXP + xpReward
  }

  newData.level = getLevelFromXP(newData.totalXP).level
  saveUserXPData(newData)
  console.log('New XP data after lesson completion:', newData)

  saveXPTransaction({
    type: 'lesson',
    amount: xpReward,
    source: lessonId,
    timestamp: new Date().toISOString()
  })

  return newData
}

/**
 * Award achievement and XP
 */
export function unlockAchievement(achievementId: string, xpReward: number): UserXPData {
  const currentData = getUserXPData()
  
  // Prevent duplicate achievement
  if (currentData.achievements.includes(achievementId)) {
    return currentData
  }

  const newData = {
    ...currentData,
    achievements: [...currentData.achievements, achievementId],
    totalXP: currentData.totalXP + xpReward
  }

  newData.level = getLevelFromXP(newData.totalXP).level
  saveUserXPData(newData)

  saveXPTransaction({
    type: 'achievement',
    amount: xpReward,
    source: achievementId,
    timestamp: new Date().toISOString()
  })

  return newData
}

/**
 * Update game statistics and award XP
 */
export function updateGameStats(stats: Partial<UserXPData>, xpReward: number, gameSource: string): UserXPData {
  const currentData = getUserXPData()
  
  const newData = {
    ...currentData,
    ...stats,
    totalXP: currentData.totalXP + xpReward,
    gamesPlayed: (currentData.gamesPlayed || 0) + 1
  }

  newData.level = getLevelFromXP(newData.totalXP).level
  saveUserXPData(newData)

  saveXPTransaction({
    type: 'game',
    amount: xpReward,
    source: gameSource,
    timestamp: new Date().toISOString()
  })

  return newData
}

/**
 * Get level information from XP amount
 */
export function getLevelFromXP(xp: number): LevelInfo {
  for (const level of LEVEL_THRESHOLDS) {
    if (xp >= level.minXP && xp <= level.maxXP) {
      return level
    }
  }
  return LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1] // Return max level if XP exceeds all thresholds
}

/**
 * Get progress to next level as percentage
 */
export function getProgressToNextLevel(xp: number): { percentage: number, current: number, next: number } {
  const currentLevel = getLevelFromXP(xp)
  
  if (currentLevel.level === 5) {
    return { percentage: 100, current: xp, next: currentLevel.maxXP === Infinity ? 1000 : currentLevel.maxXP }
  }

  const nextLevel = LEVEL_THRESHOLDS.find(l => l.level === currentLevel.level + 1)
  if (!nextLevel) {
    return { percentage: 100, current: xp, next: xp }
  }

  const progressInLevel = xp - currentLevel.minXP
  const levelRange = nextLevel.minXP - currentLevel.minXP
  const percentage = Math.min(100, (progressInLevel / levelRange) * 100)

  return { 
    percentage, 
    current: xp, 
    next: nextLevel.minXP 
  }
}

/**
 * Check if lesson is completed
 */
export function isLessonCompleted(lessonId: string): boolean {
  const data = getUserXPData()
  return data.completedLessons.includes(lessonId)
}

/**
 * Check if achievement is unlocked
 */
export function isAchievementUnlocked(achievementId: string): boolean {
  const data = getUserXPData()
  return data.achievements.includes(achievementId)
}

/**
 * Get XP transaction history
 */
export function getXPHistory(): XPTransaction[] {
  if (typeof window === 'undefined') return []

  try {
    const saved = localStorage.getItem(HISTORY_KEY)
    return saved ? JSON.parse(saved) : []
  } catch (error) {
    console.error('Error loading XP history:', error)
    return []
  }
}

/**
 * Reset all XP data (for testing/debugging)
 */
export function resetAllXPData(): void {
  if (typeof window === 'undefined') return

  localStorage.removeItem(STORAGE_KEY)
  localStorage.removeItem(HISTORY_KEY)
}

/**
 * Migrate old localStorage data to new system
 */
export function migrateOldXPData(): UserXPData {
  if (typeof window === 'undefined') return getDefaultXPData()

  try {
    // Check if migration has already been done
    const existingData = localStorage.getItem(STORAGE_KEY)
    if (existingData) {
      console.log('📦 Using existing XP data, skipping migration')
      return JSON.parse(existingData)
    }

    console.log('🔄 Starting XP data migration...')
    
    // Check for old learning progress data
    const oldLearningProgress = localStorage.getItem('paisabuddy-learning-progress')
    const oldFraudProgress = localStorage.getItem('paisabuddy-fraud-progress')
    
    let migratedData = getDefaultXPData()
    let migrationOccurred = false

    // Migrate learning progress
    if (oldLearningProgress) {
      const learningData = JSON.parse(oldLearningProgress)
      migratedData.totalXP += learningData.totalXP || 0
      migratedData.completedLessons = learningData.completedLessons || []
      console.log('📚 Migrated learning progress:', learningData.totalXP || 0, 'XP')
      migrationOccurred = true
    }

    // Migrate fraud progress
    if (oldFraudProgress) {
      const fraudData = JSON.parse(oldFraudProgress)
      migratedData.totalXP += fraudData.totalXP || 0
      migratedData.achievements = [...migratedData.achievements, ...(fraudData.achievements || [])]
      migratedData.currentStreak = fraudData.currentStreak || 0
      migratedData.longestStreak = fraudData.longestStreak || 0
      migratedData.gamesPlayed = (migratedData.gamesPlayed || 0) + (fraudData.gamesPlayed || 0)
      migratedData.perfectScores = fraudData.perfectScores || 0
      migratedData.fraudsDetected = fraudData.fraudsDetected || 0
      migratedData.lastPlayDate = fraudData.lastPlayDate || ''
      console.log('🛡️ Migrated fraud progress:', fraudData.totalXP || 0, 'XP')
      migrationOccurred = true
    }

    // Save migrated data if any migration occurred
    if (migrationOccurred) {
      migratedData.level = getLevelFromXP(migratedData.totalXP).level
      saveUserXPData(migratedData)
      console.log('✅ Successfully migrated XP data. Total XP:', migratedData.totalXP)
    } else {
      console.log('📊 No old data found, starting fresh')
    }

    return migratedData
  } catch (error) {
    console.error('❌ Error during XP data migration:', error)
    return getDefaultXPData()
  }
}

// Private helper functions

function getDefaultXPData(): UserXPData {
  return {
    totalXP: 0,
    completedLessons: [],
    achievements: [],
    level: 1,
    currentStreak: 0,
    longestStreak: 0,
    gamesPlayed: 0,
    perfectScores: 0,
    fraudsDetected: 0,
    lastPlayDate: '',
    assessmentsTaken: 0
  }
}

function saveXPTransaction(transaction: XPTransaction): void {
  if (typeof window === 'undefined') return

  try {
    const history = getXPHistory()
    history.push(transaction)
    
    // Keep only last 100 transactions to prevent localStorage bloat
    const recentHistory = history.slice(-100)
    
    localStorage.setItem(HISTORY_KEY, JSON.stringify(recentHistory))
  } catch (error) {
    console.error('Error saving XP transaction:', error)
  }
}