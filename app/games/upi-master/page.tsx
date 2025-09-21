"use client"

import { UPIMaster } from "@/components/games/upi-master"
import { SandboxHeader } from "@/components/sandbox-header"
import PrivateRoute from "@/components/PrivateRoutes"

export default function UPIMasterPage() {
  return (
    <PrivateRoute>
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50">
        <SandboxHeader />
        <div className="pt-20 pb-8 px-4">
          <UPIMaster />
        </div>
      </div>
    </PrivateRoute>
  )
}