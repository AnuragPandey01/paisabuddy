import { MobileStatusBar } from "@/components/mobile-status-bar"
import { AppHeader } from "@/components/app-header"
import { TabNavigation } from "@/components/tab-navigation"
import { BottomNavigation } from "@/components/bottom-navigation"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Plus, Pause, Play } from "lucide-react"

export default function SIPsPage() {
  const activeSIPs = [
    {
      name: "Reliance Growth SIP",
      amount: "₹5,000",
      frequency: "Monthly",
      nextDate: "25 Sep",
      returns: "+12.4%",
      status: "active",
    },
    {
      name: "Tech Sector SIP",
      amount: "₹3,000",
      frequency: "Monthly",
      nextDate: "28 Sep",
      returns: "+8.7%",
      status: "active",
    },
    {
      name: "Banking Index SIP",
      amount: "₹2,500",
      frequency: "Weekly",
      nextDate: "22 Sep",
      returns: "+15.2%",
      status: "paused",
    },
  ]

  const sipSuggestions = [
    { name: "Diversified Equity", risk: "Moderate", minAmount: "₹500", expectedReturn: "12-15%" },
    { name: "Large Cap Stable", risk: "Low", minAmount: "₹1,000", expectedReturn: "10-12%" },
    { name: "Small Cap Growth", risk: "High", minAmount: "₹2,000", expectedReturn: "15-20%" },
  ]

  return (
    <div className="min-h-screen bg-background">
      <MobileStatusBar />
      <AppHeader />
      <TabNavigation activeTab="sips" />

      <main className="p-4 space-y-6">
        {/* SIP Overview */}
        <Card className="p-6 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-foreground mb-2">₹10,500</h2>
            <p className="text-muted-foreground mb-4">Monthly SIP Investment</p>
            <div className="flex justify-center gap-6">
              <div className="text-center">
                <p className="text-lg font-semibold text-emerald-500">+11.8%</p>
                <p className="text-xs text-muted-foreground">Avg Returns</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-foreground">3</p>
                <p className="text-xs text-muted-foreground">Active SIPs</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Active SIPs */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Your SIPs</h2>
            <button className="p-2 bg-primary rounded-lg">
              <Plus className="w-4 h-4 text-white" />
            </button>
          </div>
          <div className="space-y-3">
            {activeSIPs.map((sip, index) => (
              <Card key={index} className="p-4 bg-gradient-to-r from-card to-card/80 border-border/50">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-medium text-foreground">{sip.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {sip.amount} • {sip.frequency}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={sip.status === "active" ? "default" : "secondary"} className="text-xs">
                      {sip.status === "active" ? "Active" : "Paused"}
                    </Badge>
                    <button className="p-1">
                      {sip.status === "active" ? (
                        <Pause className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <Play className="w-4 h-4 text-emerald-500" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    Next: {sip.nextDate}
                  </div>
                  <p className="text-sm font-medium text-emerald-500">{sip.returns}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* SIP Suggestions */}
        <div>
          <h2 className="text-lg font-semibold mb-4 text-foreground">Recommended SIPs</h2>
          <div className="space-y-3">
            {sipSuggestions.map((suggestion, index) => (
              <Card key={index} className="p-4 bg-gradient-to-r from-card to-card/50 border-border/50">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-foreground">{suggestion.name}</h3>
                    <div className="flex items-center gap-4 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {suggestion.risk} Risk
                      </Badge>
                      <span className="text-sm text-muted-foreground">Min: {suggestion.minAmount}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-emerald-500">{suggestion.expectedReturn}</p>
                    <p className="text-xs text-muted-foreground">Expected</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </main>

      <BottomNavigation />
    </div>
  )
}
