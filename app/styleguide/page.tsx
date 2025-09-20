"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { SandboxHeader } from "@/components/sandbox-header"
import Link from "next/link"
import {
  Home,
  TrendingUp,
  BookOpen,
  Shield,
  Award,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Star,
  Heart,
} from "lucide-react"

export default function StyleguidePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50">
      <SandboxHeader />

      <div className="pt-20 pb-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Design System</h1>
              <p className="text-gray-600">Paisabuddy's visual components and design tokens</p>
            </div>
            <Link href="/admin-preview">
              <Button variant="outline" className="rounded-xl bg-transparent">
                <Home className="w-4 h-4 mr-2" />
                Admin Preview
              </Button>
            </Link>
          </div>

          <div className="space-y-8">
            {/* Colors */}
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Color Palette</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <h3 className="font-medium mb-3">Primary Colors</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-paisabuddy-primary rounded-xl shadow-sm"></div>
                        <div>
                          <div className="font-medium">Primary</div>
                          <div className="text-sm text-gray-600">#6C4EEB</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-paisabuddy-primary-light rounded-xl shadow-sm"></div>
                        <div>
                          <div className="font-medium">Primary Light</div>
                          <div className="text-sm text-gray-600">#8B5CF6</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-paisabuddy-lavender rounded-xl shadow-sm"></div>
                        <div>
                          <div className="font-medium">Lavender</div>
                          <div className="text-sm text-gray-600">#EDE7FF</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium mb-3">Semantic Colors</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-paisabuddy-mint rounded-xl shadow-sm"></div>
                        <div>
                          <div className="font-medium">Success/Mint</div>
                          <div className="text-sm text-gray-600">#00C48C</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-paisabuddy-rose rounded-xl shadow-sm"></div>
                        <div>
                          <div className="font-medium">Error/Rose</div>
                          <div className="text-sm text-gray-600">#FF6B6B</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-paisabuddy-muted rounded-xl shadow-sm"></div>
                        <div>
                          <div className="font-medium">Muted</div>
                          <div className="text-sm text-gray-600">#9CA3AF</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium mb-3">Gradients</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 gradient-paisabuddy rounded-xl shadow-sm"></div>
                        <div>
                          <div className="font-medium">Primary Gradient</div>
                          <div className="text-sm text-gray-600">135deg</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Typography */}
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Typography</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium mb-3">Font Families</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <div className="font-sans text-lg mb-2">Poppins (Primary)</div>
                        <div className="text-sm text-gray-600 font-sans">
                          Used for headings, buttons, and primary text. Supports weights 300-700.
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-lg mb-2">Inter (Secondary)</div>
                        <div className="text-sm text-gray-600 font-mono">
                          Used for body text and secondary elements. Clean and readable.
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium mb-3">Text Sizes</h3>
                    <div className="space-y-3">
                      <div className="text-4xl font-bold text-gray-900">Heading 1 - 36px</div>
                      <div className="text-3xl font-bold text-gray-900">Heading 2 - 30px</div>
                      <div className="text-2xl font-bold text-gray-900">Heading 3 - 24px</div>
                      <div className="text-xl font-semibold text-gray-900">Heading 4 - 20px</div>
                      <div className="text-lg font-medium text-gray-900">Heading 5 - 18px</div>
                      <div className="text-base text-gray-700">Body Text - 16px</div>
                      <div className="text-sm text-gray-600">Small Text - 14px</div>
                      <div className="text-xs text-gray-500">Caption - 12px</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Buttons */}
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Buttons</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium mb-3">Primary Buttons</h3>
                    <div className="flex flex-wrap gap-3">
                      <Button className="gradient-paisabuddy text-white rounded-xl">Primary Button</Button>
                      <Button size="sm" className="gradient-paisabuddy text-white rounded-xl">
                        Small Primary
                      </Button>
                      <Button size="lg" className="gradient-paisabuddy text-white rounded-xl">
                        Large Primary
                      </Button>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium mb-3">Secondary Buttons</h3>
                    <div className="flex flex-wrap gap-3">
                      <Button
                        variant="outline"
                        className="rounded-xl border-paisabuddy-primary text-paisabuddy-primary bg-transparent"
                      >
                        Secondary Button
                      </Button>
                      <Button variant="ghost" className="rounded-xl text-paisabuddy-primary">
                        Ghost Button
                      </Button>
                      <Button variant="secondary" className="rounded-xl">
                        Secondary Variant
                      </Button>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium mb-3">Semantic Buttons</h3>
                    <div className="flex flex-wrap gap-3">
                      <Button className="bg-paisabuddy-mint text-white hover:bg-paisabuddy-mint/90 rounded-xl">
                        Success Button
                      </Button>
                      <Button className="bg-paisabuddy-rose text-white hover:bg-paisabuddy-rose/90 rounded-xl">
                        Error Button
                      </Button>
                      <Button disabled className="rounded-xl">
                        Disabled Button
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cards */}
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Cards & Components</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-lg">Basic Card</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600">Standard card with rounded corners and shadow.</p>
                    </CardContent>
                  </Card>

                  <Card className="rounded-2xl shadow-paisabuddy border-0 gradient-paisabuddy text-white">
                    <CardHeader>
                      <CardTitle className="text-lg">Gradient Card</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-white/90">Card with primary gradient background.</p>
                    </CardContent>
                  </Card>

                  <Card className="rounded-2xl shadow-paisabuddy border-0 bg-paisabuddy-lavender/30">
                    <CardHeader>
                      <CardTitle className="text-lg">Accent Card</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700">Card with lavender accent background.</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            {/* Badges & Progress */}
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Badges & Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium mb-3">Badges</h3>
                    <div className="flex flex-wrap gap-3">
                      <Badge>Default Badge</Badge>
                      <Badge variant="secondary">Secondary Badge</Badge>
                      <Badge variant="outline">Outline Badge</Badge>
                      <Badge className="bg-paisabuddy-mint text-white">Success Badge</Badge>
                      <Badge className="bg-paisabuddy-rose text-white">Error Badge</Badge>
                      <Badge className="bg-paisabuddy-primary text-white">Primary Badge</Badge>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium mb-3">Progress Bars</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="text-sm text-gray-600 mb-1">25% Progress</div>
                        <Progress value={25} className="h-2" />
                      </div>
                      <div>
                        <div className="text-sm text-gray-600 mb-1">50% Progress</div>
                        <Progress value={50} className="h-2" />
                      </div>
                      <div>
                        <div className="text-sm text-gray-600 mb-1">75% Progress</div>
                        <Progress value={75} className="h-2" />
                      </div>
                      <div>
                        <div className="text-sm text-gray-600 mb-1">100% Progress</div>
                        <Progress value={100} className="h-2" />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Icons */}
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Icons</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium mb-3">Feature Icons</h3>
                    <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
                      <div className="text-center">
                        <TrendingUp className="w-8 h-8 text-paisabuddy-primary mx-auto mb-2" />
                        <div className="text-xs">Trading</div>
                      </div>
                      <div className="text-center">
                        <BookOpen className="w-8 h-8 text-paisabuddy-mint mx-auto mb-2" />
                        <div className="text-xs">Learning</div>
                      </div>
                      <div className="text-center">
                        <Shield className="w-8 h-8 text-paisabuddy-rose mx-auto mb-2" />
                        <div className="text-xs">Protection</div>
                      </div>
                      <div className="text-center">
                        <Award className="w-8 h-8 text-paisabuddy-primary mx-auto mb-2" />
                        <div className="text-xs">Achievement</div>
                      </div>
                      <div className="text-center">
                        <AlertTriangle className="w-8 h-8 text-paisabuddy-rose mx-auto mb-2" />
                        <div className="text-xs">Warning</div>
                      </div>
                      <div className="text-center">
                        <CheckCircle className="w-8 h-8 text-paisabuddy-mint mx-auto mb-2" />
                        <div className="text-xs">Success</div>
                      </div>
                      <div className="text-center">
                        <XCircle className="w-8 h-8 text-paisabuddy-rose mx-auto mb-2" />
                        <div className="text-xs">Error</div>
                      </div>
                      <div className="text-center">
                        <Star className="w-8 h-8 text-paisabuddy-primary mx-auto mb-2" />
                        <div className="text-xs">Favorite</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Form Elements */}
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Form Elements</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium mb-3">Input Fields</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <Input placeholder="Default input" className="rounded-xl" />
                      <Input placeholder="Disabled input" disabled className="rounded-xl" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Design Principles */}
            <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Design Principles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="w-12 h-12 gradient-paisabuddy rounded-xl flex items-center justify-center mx-auto mb-3">
                      <Heart className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-medium mb-2">User-Friendly</h3>
                    <p className="text-sm text-gray-600">
                      Clean, intuitive interfaces that make financial learning accessible to everyone.
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-paisabuddy-mint rounded-xl flex items-center justify-center mx-auto mb-3">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-medium mb-2">Trustworthy</h3>
                    <p className="text-sm text-gray-600">
                      Professional design that builds confidence in financial education and safety.
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-paisabuddy-rose rounded-xl flex items-center justify-center mx-auto mb-3">
                      <Star className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-medium mb-2">Engaging</h3>
                    <p className="text-sm text-gray-600">
                      Interactive elements and gamification that make learning finance fun and rewarding.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
