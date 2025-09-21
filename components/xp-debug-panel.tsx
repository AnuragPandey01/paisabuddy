/**
 * XP Debug Component - Add this to any page to debug XP system
 * Remove this file after debugging is complete
 */
"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  getUserXPData, 
  completeLesson, 
  addXP, 
  resetAllXPData,
  getXPHistory,
  type UserXPData 
} from "@/lib/xp-manager"

export function XPDebugPanel() {
  const [xpData, setXPData] = useState<UserXPData | null>(null)
  const [history, setHistory] = useState<any[]>([])

  const refreshData = () => {
    const data = getUserXPData()
    const hist = getXPHistory()
    setXPData(data)
    setHistory(hist)
    console.log("Debug refresh - XP Data:", data)
    console.log("Debug refresh - XP History:", hist)
  }

  useEffect(() => {
    refreshData()
  }, [])

  const testCompleteLesson = () => {
    console.log("Testing lesson completion...")
    const result = completeLesson("test-lesson-" + Date.now(), 25)
    console.log("Lesson completion result:", result)
    refreshData()
  }

  const testAddXP = () => {
    console.log("Testing direct XP addition...")
    const result = addXP({
      type: 'game',
      amount: 50,
      source: 'debug-test'
    })
    console.log("XP addition result:", result)
    refreshData()
  }

  const testReset = () => {
    if (confirm("Reset all XP data? This cannot be undone.")) {
      resetAllXPData()
      refreshData()
    }
  }

  if (!xpData) return <div>Loading debug panel...</div>

  return (
    <Card className="mt-4 border-2 border-red-200 bg-red-50">
      <CardHeader>
        <CardTitle className="text-red-800">🐛 XP Debug Panel</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <strong>Total XP:</strong> {xpData.totalXP}
          </div>
          <div>
            <strong>Level:</strong> {xpData.level}
          </div>
          <div>
            <strong>Completed Lessons:</strong> {xpData.completedLessons.length}
          </div>
          <div>
            <strong>Achievements:</strong> {xpData.achievements.length}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-sm">
            <strong>Completed Lessons:</strong>
            <div className="max-h-20 overflow-y-auto">
              {xpData.completedLessons.map(lesson => (
                <div key={lesson} className="text-xs">• {lesson}</div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          <Button onClick={refreshData} size="sm" variant="outline">
            Refresh Data
          </Button>
          <Button onClick={testCompleteLesson} size="sm" variant="outline">
            Test Complete Lesson (+25 XP)
          </Button>
          <Button onClick={testAddXP} size="sm" variant="outline">
            Test Add XP (+50 XP)
          </Button>
          <Button onClick={testReset} size="sm" variant="destructive">
            Reset All Data
          </Button>
        </div>

        <div className="text-xs">
          <strong>Recent XP History ({history.length} entries):</strong>
          <div className="max-h-32 overflow-y-auto bg-gray-100 p-2 rounded">
            {history.slice(-5).map((entry, index) => (
              <div key={index} className="text-xs">
                {entry.timestamp?.slice(11, 19)} - {entry.type}: +{entry.amount} XP from {entry.source}
              </div>
            ))}
          </div>
        </div>

        <div className="text-xs">
          <strong>localStorage Keys:</strong>
          <div className="bg-gray-100 p-2 rounded">
            {Object.keys(localStorage).filter(key => key.includes('paisabuddy')).map(key => (
              <div key={key}>• {key}: {localStorage.getItem(key)?.slice(0, 100)}...</div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}