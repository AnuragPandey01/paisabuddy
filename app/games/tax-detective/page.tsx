"use client"

import { TaxDetective } from "@/components/games/tax-detective"
import { SandboxHeader } from "@/components/sandbox-header"
import PrivateRoute from "@/components/PrivateRoutes"

export default function TaxDetectivePage() {
  return (
    <PrivateRoute>
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50">
        <SandboxHeader />
        <div className="pt-20 pb-8 px-4">
          <TaxDetective />
        </div>
      </div>
    </PrivateRoute>
  )
}