// Paisabuddy Project Knowledge Base for AI Assistant

export const PAISABUDDY_FEATURES = {
  // Core Platform Info
  name: "Paisabuddy",
  tagline: "Learn Finance, Build Wealth",
  description: "Master personal finance through interactive lessons, virtual trading, and fraud awareness challenges",

  // Main Sections
  sections: {
    dashboard: {
      name: "Dashboard",
      path: "/dashboard",
      description: "Main hub with portfolio overview, quick actions, and personalized insights",
      features: ["Portfolio tracking", "Balance overview", "Quick transactions", "Performance metrics"]
    },
    
    learn: {
      name: "Learn",
      path: "/learn",
      description: "Educational content and interactive learning modules",
      features: [
        "Financial education courses",
        "Interactive learning modules", 
        "Tax planning guides",
        "Mutual funds education",
        "Insurance knowledge",
        "Retirement planning"
      ]
    },
    
    games: {
      name: "Finance Games",
      path: "/games",
      description: "Gamified learning experiences to master financial concepts",
      features: [
        "Budget Challenge - 2D budgeting game (100+ XP)",
        "Investment Quiz - Quick knowledge test (50+ XP)", 
        "Investment Simulator - 20-year wealth building (150+ XP)",
        "UPI Master - Payment security training (120+ XP)",
        "Tax Detective - Tax calculation practice (100+ XP)",
        "Credit Score Hero - Credit building simulation",
        "Wealth Builder - Long-term investment strategies"
      ]
    },
    
    fraud: {
      name: "Fraud Protection",
      path: "/fraud",
      description: "Comprehensive fraud awareness and prevention training",
      features: [
        "Email Detective - Spot phishing emails",
        "Chatbot Fraud Simulator - Practice with scammers",
        "Risk Assessment - Personal security evaluation", 
        "Phishing Challenge - Interactive threat detection",
        "Gamification Center - Track progress and achievements",
        "Interactive fraud scenarios",
        "Real-world case studies"
      ],
      games: [
        {
          name: "Email Detective",
          path: "/fraud/email-detective",
          description: "Analyze suspicious emails and learn to spot phishing attempts"
        },
        {
          name: "Chatbot Fraud Simulator", 
          path: "/fraud/chatbot-simulator",
          description: "Practice conversations with different types of scammers",
          scenarios: ["Romance scams", "Tech support fraud", "Investment schemes"]
        },
        {
          name: "Risk Assessment",
          path: "/fraud/risk-assessment", 
          description: "Evaluate your personal fraud risk level and get recommendations"
        }
      ]
    },
    
    simulator: {
      name: "Trading Simulator",
      path: "/simulator",
      description: "Virtual stock trading with real market data",
      features: [
        "Real-time stock prices",
        "Virtual portfolio management",
        "SIP calculator",
        "Stock analysis tools",
        "Risk-free trading practice"
      ]
    },
    
    expense: {
      name: "Expense Tracker",
      path: "/expense", 
      description: "Personal expense management and budgeting tools",
      features: [
        "Expense categorization",
        "Budget planning",
        "Spending analysis",
        "Financial goal tracking"
      ]
    },
    
    profile: {
      name: "Profile",
      path: "/profile",
      description: "User account management and progress tracking",
      features: [
        "Learning progress tracking",
        "XP and achievement system",
        "Personal financial goals",
        "Account settings"
      ]
    }
  },

  // Gamification System
  gamification: {
    xpSystem: {
      description: "Earn XP by completing games and learning modules",
      activities: [
        "Budget Challenge: 100+ XP",
        "Investment Quiz: 50+ XP", 
        "Investment Simulator: 150+ XP",
        "UPI Master: 120+ XP",
        "Tax Detective: 100+ XP",
        "Fraud games: 50-150 XP each"
      ]
    },
    
    achievements: [
      "Getting Started - Complete first game (50 XP)",
      "Detective Novice - Detect 5 frauds (100 XP)",
      "Security Aware - Score 80%+ in any game (75 XP)",
      "Perfect Player - Get perfect score (200 XP)",
      "Streak Master - 7-day learning streak (150 XP)",
      "Fraud Hunter - Complete all fraud games (300 XP)"
    ]
  },

  // Common User Problems & Solutions
  troubleshooting: {
    "cant-find-games": {
      solution: "Navigate to the Learn section and click on the 'Games' tab, or go directly to /games",
      relatedFeatures: ["Learn section", "Finance Games"]
    },
    
    "how-to-earn-xp": {
      solution: "Complete interactive games and learning modules. Each activity shows XP rewards",
      relatedFeatures: ["All games", "Learning modules", "Achievements"]
    },
    
    "fraud-protection-help": {
      solution: "Visit the Fraud section for comprehensive training including Email Detective, Chatbot Simulator, and Risk Assessment",
      relatedFeatures: ["Fraud Protection", "Email Detective", "Risk Assessment"]
    },
    
    "investment-learning": {
      solution: "Try the Investment Simulator for hands-on experience, or take the Investment Quiz for quick learning",
      relatedFeatures: ["Investment Simulator", "Investment Quiz", "Learn section"]
    },
    
    "budget-help": {
      solution: "Use the Budget Challenge game for interactive practice, or check the Expense Tracker for real budgeting",
      relatedFeatures: ["Budget Challenge", "Expense Tracker"]
    },
    
    "trading-practice": {
      solution: "Use the Trading Simulator for risk-free practice with real market data",
      relatedFeatures: ["Trading Simulator", "Stock analysis"]
    }
  },

  // Navigation Help
  navigation: {
    "bottom-nav": [
      "Dashboard - Home hub",
      "Fraud - Protection training", 
      "Learn - Education content",
      "Expense - Budget tracking",
      "Simulator - Trading practice",
      "Profile - Account & progress"
    ]
  }
}

// Helper function to get contextual suggestions based on current path
export function getContextualSuggestions(currentPath: string): string[] {
  const suggestions: string[] = []
  
  if (currentPath.includes('/dashboard')) {
    suggestions.push(
      "Check out the Investment Simulator to practice building wealth",
      "Try the Budget Challenge game to improve your budgeting skills",
      "Visit Fraud Protection to learn about financial security"
    )
  } else if (currentPath.includes('/learn')) {
    suggestions.push(
      "Play interactive finance games to reinforce your learning",
      "Try the Investment Quiz to test your knowledge", 
      "Explore fraud protection training for complete financial security"
    )
  } else if (currentPath.includes('/fraud')) {
    suggestions.push(
      "Try the Email Detective game to spot phishing attempts",
      "Practice with the Chatbot Fraud Simulator",
      "Take the Risk Assessment to evaluate your security level"
    )
  } else if (currentPath.includes('/games')) {
    suggestions.push(
      "Each game offers XP rewards and learning outcomes",
      "Try different games to build comprehensive financial knowledge",
      "Check your progress in the Profile section"
    )
  }
  
  return suggestions
}

// Feature search function
export function searchFeatures(query: string): any[] {
  const results: any[] = []
  const searchTerm = query.toLowerCase()
  
  // Search through all sections and features
  Object.entries(PAISABUDDY_FEATURES.sections).forEach(([key, section]) => {
    if (section.name.toLowerCase().includes(searchTerm) || 
        section.description.toLowerCase().includes(searchTerm) ||
        section.features.some(f => f.toLowerCase().includes(searchTerm))) {
      results.push({
        type: 'section',
        name: section.name,
        path: section.path,
        description: section.description,
        relevance: 'high'
      })
    }
  })
  
  return results
}