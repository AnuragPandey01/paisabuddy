import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SandboxHeader } from "@/components/sandbox-header";
import Link from "next/link";
import {
  TrendingUp,
  BookOpen,
  Shield,
  BarChart3,
  Users,
  Award,
  Wallet,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50 pb-24">
      <SandboxHeader />

      {/* Hero Section */}
      <section className="pt-20  px-4">
        <div className="max-w-6xl mx-auto text-center">
          <Badge
            variant="secondary"
            className="mb-6 bg-white/80 text-paisabuddy-primary border-paisabuddy-primary/20"
          >
            India's #1 Financial Learning Platform
          </Badge>

          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 text-balance">
            Master Money,{" "}
            <span className="gradient-paisabuddy-text">Build Wealth</span>
          </h1>

          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto text-pretty">
            Learn personal finance through interactive lessons, practice with
            virtual trading, and protect yourself from fraud. All in one
            comprehensive platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/dashboard">
              <Button
                size="lg"
                className="gradient-paisabuddy text-white px-8 py-4 text-lg rounded-2xl shadow-paisabuddy hover:shadow-lg transition-all"
              >
                Try Sandbox Free
              </Button>
            </Link>
            <Link href="/learn">
              <Button
                variant="outline"
                size="lg"
                className="px-8 py-4 text-lg rounded-2xl border-paisabuddy-primary text-paisabuddy-primary hover:bg-paisabuddy-lavender bg-transparent"
              >
                Start Learning
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap justify-center gap-8 text-sm text-paisabuddy-muted">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>10,000+ Active Learners</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4" />
              <span>Trusted by Educators</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>100% Safe Sandbox</span>
            </div>
          </div>

          <Link href="/login" className="hover:cursor-pointer">
            <Button
              size="lg"
              variant="outline"
              className="w-80 mt-6 rounded-2xl border-2 border-paisabuddy-primary 
                         text-paisabuddy-primary font-semibold px-8 py-4 text-lg
                         hover:bg-paisabuddy-primary hover:text-white
                         transition-all duration-300 ease-in-out shadow-paisabuddy 
                         hover:shadow-lg bg-transparent"
            >
              Login to Continue
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Master Finance
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              From basic budgeting to advanced investing, we've got you covered
              with hands-on learning
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Virtual Trading Simulator */}
            <Card className="rounded-2xl shadow-paisabuddy hover:shadow-lg transition-all border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="w-12 h-12 gradient-paisabuddy rounded-xl flex items-center justify-center mb-6">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  Virtual Trading Simulator
                </h3>
                <p className="text-gray-600 mb-4">
                  Practice buying and selling stocks with virtual money. Learn
                  market dynamics without any real risk.
                </p>
                <ul className="text-sm text-gray-500 space-y-2">
                  <li>• Real-time stock prices</li>
                  <li>• Portfolio tracking</li>
                  <li>• Risk-free environment</li>
                  <li>• Performance analytics</li>
                </ul>
                <Link href="/simulator">
                  <Button
                    variant="ghost"
                    className="mt-4 text-paisabuddy-primary hover:bg-paisabuddy-lavender"
                  >
                    Try Simulator →
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Interactive Lessons */}
            <Card className="rounded-2xl shadow-paisabuddy hover:shadow-lg transition-all border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-paisabuddy-mint rounded-xl flex items-center justify-center mb-6">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  Interactive Lessons
                </h3>
                <p className="text-gray-600 mb-4">
                  Learn through engaging content, quizzes, and real-world
                  examples. Build knowledge step by step.
                </p>
                <ul className="text-sm text-gray-500 space-y-2">
                  <li>• Beginner to advanced topics</li>
                  <li>• Interactive quizzes</li>
                  <li>• Progress tracking</li>
                  <li>• Earn XP and badges</li>
                </ul>
                <Link href="/learn">
                  <Button
                    variant="ghost"
                    className="mt-4 text-paisabuddy-mint hover:bg-green-50"
                  >
                    Start Learning →
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Expense Tracking */}
            <Card className="rounded-2xl shadow-paisabuddy hover:shadow-lg transition-all border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center mb-6">
                  <Wallet className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  Expense Tracking
                </h3>
                <p className="text-gray-600 mb-4">
                  Track your spending, set budgets, and achieve your financial goals with our smart expense tracker.
                </p>
                <ul className="text-sm text-gray-500 space-y-2">
                  <li>• 50/30/20 budget rule</li>
                  <li>• Category tracking</li>
                  <li>• Visual analytics</li>
                  <li>• XP rewards</li>
                </ul>
                <Link href="/expense">
                  <Button
                    variant="ghost"
                    className="mt-4 text-orange-600 hover:bg-orange-50"
                  >
                    Track Expenses →
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Fraud Protection */}
            <Card className="rounded-2xl shadow-paisabuddy hover:shadow-lg transition-all border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-paisabuddy-rose rounded-xl flex items-center justify-center mb-6">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  Fraud Protection Training
                </h3>
                <p className="text-gray-600 mb-4">
                  Learn to identify and avoid financial scams. Practice with
                  real-world scenarios in a safe environment.
                </p>
                <ul className="text-sm text-gray-500 space-y-2">
                  <li>• Real fraud scenarios</li>
                  <li>• Decision-based learning</li>
                  <li>• Safety best practices</li>
                  <li>• Instant feedback</li>
                </ul>
                <Link href="/fraud">
                  <Button
                    variant="ghost"
                    className="mt-4 text-paisabuddy-rose hover:bg-red-50"
                  >
                    Learn Protection →
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-white/50">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-paisabuddy-primary mb-2">
                10K+
              </div>
              <div className="text-sm text-gray-600">Active Users</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-paisabuddy-primary mb-2">
                50+
              </div>
              <div className="text-sm text-gray-600">Lessons</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-paisabuddy-primary mb-2">
                100+
              </div>
              <div className="text-sm text-gray-600">Fraud Scenarios</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-paisabuddy-primary mb-2">
                ₹1Cr+
              </div>
              <div className="text-sm text-gray-600">
                Virtual Trading Volume
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Card className="rounded-2xl shadow-paisabuddy border-0 gradient-paisabuddy text-white">
            <CardContent className="p-12">
              <h2 className="text-3xl font-bold mb-4">
                Ready to Start Your Financial Journey?
              </h2>
              <p className="text-lg mb-8 text-white/90">
                Join thousands of Indians who are already building their
                financial future with Paisabuddy
              </p>
              <Link href="/dashboard">
                <Button
                  size="lg"
                  variant="secondary"
                  className="px-8 py-4 text-lg rounded-2xl bg-white text-paisabuddy-primary hover:bg-gray-100"
                >
                  Get Started Free
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-gray-200 mb-24">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-paisabuddy-primary" />
            <span className="font-semibold text-paisabuddy-primary">
              Paisabuddy
            </span>
          </div>
          <div className="flex gap-6 text-sm text-gray-600">
            <Link href="/learn" className="hover:text-paisabuddy-primary">
              Learn
            </Link>
            <Link href="/simulator" className="hover:text-paisabuddy-primary">
              Simulator
            </Link>
            <Link href="/expense" className="hover:text-paisabuddy-primary">
              Expenses
            </Link>
            <Link href="/fraud" className="hover:text-paisabuddy-primary">
              Fraud Protection
            </Link>
            <Link
              href="/admin-preview"
              className="hover:text-paisabuddy-primary"
            >
              Admin
            </Link>
          </div>
          <div className="text-sm text-gray-500">
            © 2024 Paisabuddy. Educational purposes only.
          </div>
        </div>
      </footer>
    </div>
  );
}
