import { NextRequest, NextResponse } from 'next/server'
import { PAISABUDDY_FEATURES, getContextualSuggestions, searchFeatures } from '@/lib/paisabuddy-knowledge'

interface ChatRequest {
  message: string
  currentPath?: string
}

export async function POST(request: NextRequest) {
  try {
    const { message, currentPath }: ChatRequest = await request.json()

    if (!message || message.trim() === '') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    const apiKey = process.env.GEMINI_API_KEY
    
    if (!apiKey) {
      console.error('Gemini API key not found in environment variables')
      return NextResponse.json(
        { error: 'API configuration error' },
        { status: 500 }
      )
    }

    console.log('Making request to Gemini API...')

    // Get contextual suggestions based on current path
    const contextualSuggestions = currentPath ? getContextualSuggestions(currentPath) : []
    
    // Search for relevant features
    const relevantFeatures = searchFeatures(message)
    
    // Check for common patterns and provide quick responses
    const lowerMessage = message.toLowerCase()
    
    // Quick response for games list request
    if (lowerMessage.includes('games list') || lowerMessage.includes('list of games') || (lowerMessage.includes('games') && lowerMessage.includes('available'))) {
      const gamesResponse = `Here are the finance games you can play:

1. Budget Challenge - Practice budgeting skills (100+ XP)
2. Investment Quiz - Test investment knowledge (50+ XP)  
3. Investment Simulator - Build wealth over 20 years (150+ XP)
4. UPI Master - Learn payment security (120+ XP)
5. Tax Detective - Master tax calculations (100+ XP)
6. Credit Score Hero - Build credit score
7. Wealth Builder - Long-term investment strategies

Visit /games to start playing and earning XP!`

      return NextResponse.json({ response: gamesResponse })
    }
    
    // Quick response for simple investing question
    if (lowerMessage === 'what is investing' || lowerMessage === 'what is investment') {
      const investingResponse = `Investing is putting your money into assets like stocks, bonds, or mutual funds to grow your wealth over time. 

Try our Investment Simulator to practice building a portfolio over 20 years, or take the Investment Quiz to test your knowledge. Both are in the /games section!`

      return NextResponse.json({ response: investingResponse })
    }
    
    // Build comprehensive project context
    const projectContext = `
PAISABUDDY PLATFORM OVERVIEW:
${PAISABUDDY_FEATURES.description}

MAIN SECTIONS:
${Object.entries(PAISABUDDY_FEATURES.sections).map(([key, section]) => 
  `• ${section.name} (${section.path}): ${section.description}`
).join('\n')}

AVAILABLE GAMES & XP REWARDS:
${PAISABUDDY_FEATURES.sections.games.features.join('\n• ')}

FRAUD PROTECTION TRAINING:
${PAISABUDDY_FEATURES.sections.fraud.features.join('\n• ')}

GAMIFICATION SYSTEM:
${PAISABUDDY_FEATURES.gamification.xpSystem.description}
Available activities: ${PAISABUDDY_FEATURES.gamification.xpSystem.activities.join(', ')}

ACHIEVEMENTS:
${PAISABUDDY_FEATURES.gamification.achievements.join('\n• ')}

${contextualSuggestions.length > 0 ? `
CONTEXTUAL SUGGESTIONS FOR CURRENT PAGE:
${contextualSuggestions.join('\n• ')}
` : ''}

${relevantFeatures.length > 0 ? `
RELEVANT FEATURES FOR YOUR QUERY:
${relevantFeatures.map(f => `• ${f.name}: ${f.description}`).join('\n')}
` : ''}
`

    // Call Gemini API with enhanced project-aware prompt
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are the official AI assistant for Paisabuddy, a comprehensive financial education platform. Your role is to guide users through the platform's features, help solve problems, and provide financial education.

IMPORTANT GUIDELINES:
1. Keep responses concise and conversational (2-3 sentences max for simple questions)
2. Use natural language, avoid markdown formatting and excessive bullet points
3. When listing games, provide a simple numbered list without excessive detail
4. Focus on direct answers to user questions
5. Only provide detailed guidance when specifically asked for help navigating
6. Be friendly and encouraging but brief
7. Use simple text formatting, avoid complex markdown
8. For feature suggestions, mention 1-2 relevant options max
9. Don't repeat XP information unless specifically asked
10. Answer financial questions directly with basic explanations

PLATFORM CONTEXT:
${projectContext}

USER MESSAGE: ${message}

Provide a helpful, concise response. Keep it conversational and avoid overwhelming the user with information.`
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH", 
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        }),
      }
    )

    console.log('Gemini API response status:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Gemini API error:', response.status, response.statusText, errorText)
      return NextResponse.json(
        { error: `Failed to get AI response: ${response.status} ${response.statusText}` },
        { status: 500 }
      )
    }

    const data = await response.json()
    console.log('Gemini API response data:', JSON.stringify(data, null, 2))
    
    // Extract the response text from Gemini's response format
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response. Please try again.'

    return NextResponse.json({ response: aiResponse })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}