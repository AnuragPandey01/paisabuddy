"use client"

import { CreditScoreHero } from "@/components/games/credit-score-hero"
import { SandboxHeader } from "@/components/sandbox-header"
import PrivateRoute from "@/components/PrivateRoutes"

export default function CreditScoreHeroPage() {
  return (
    <PrivateRoute>
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50">
        <SandboxHeader />
        <div className="pt-20 pb-8 px-4">
          <CreditScoreHero />
        </div>
      </div>
    </PrivateRoute>
  )
}