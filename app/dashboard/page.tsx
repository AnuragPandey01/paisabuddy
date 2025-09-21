"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { SandboxHeader } from "@/components/sandbox-header";
import { getSeedData, type SeedData } from "@/lib/data";
import Link from "next/link";
import {
  TrendingUp,
  BookOpen,
  Shield,
  BarChart3,
  Wallet,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Play,
  Award,
} from "lucide-react";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis } from "recharts";
import PrivateRoute from "@/components/PrivateRoutes";
import pb from "@/lib/pb";

export default function DashboardPage() {
  const [seedData, setSeedData] = useState<SeedData | null>(null);
  const [portfolioValue, setPortfolioValue] = useState(100000);
  const [portfolioChange, setPortfolioChange] = useState(2.5);

  // Portfolio performance data for chart
  const portfolioData = [
    { day: "Mon", value: 95000 },
    { day: "Tue", value: 87000 },
    { day: "Wed", value: 102000 },
    { day: "Thu", value: 94000 },
    { day: "Fri", value: 108000 },
    { day: "Sat", value: 101000 },
    { day: "Sun", value: 105000 },
  ];

  const chartConfig = {
    value: {
      label: "Portfolio Value",
      color: "var(--paisabuddy-primary)",
    },
  } satisfies ChartConfig;

  useEffect(() => {
    getSeedData().then(setSeedData);
  }, []);

  if (!seedData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-paisabuddy-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-paisabuddy-muted">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <PrivateRoute>
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50">
        <SandboxHeader />

        <div className="pb-8 pt-8 px-4 lg:px-6 xl:px-8">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8 lg:mb-12">
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                Welcome Back,{" "}
                {pb.authStore.model?.name
                  ?.toLowerCase()
                  .replace(/\b\w/g, (l: string) => l.toUpperCase())}
                !
              </h1>
              <p className="text-gray-600 lg:text-lg">
                Here's your financial learning progress
              </p>
            </div>

            {/* Main Grid */}
            <div className="grid lg:grid-cols-4 xl:grid-cols-3 gap-6 lg:gap-8">
              {/* Left Column - Portfolio & Balance */}
              <div className="lg:col-span-3 xl:col-span-2 space-y-6 lg:space-y-8">
                {/* Sandbox Balance Card */}
                <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="pb-4 lg:pb-6">
                    <CardTitle className="flex items-center gap-3 text-lg lg:text-xl">
                      <Wallet className="w-6 h-6 text-paisabuddy-primary" />
                      Sandbox Balance
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 lg:space-y-6">
                    <div className="flex items-end gap-4 lg:gap-6 mb-4">
                      <div className="text-3xl lg:text-4xl font-bold text-gray-900">
                        ₹{seedData.user.sandboxBalance.toLocaleString("en-IN")}
                      </div>
                      <div
                        className={`flex items-center gap-1 text-sm lg:text-base ${
                          portfolioChange >= 0
                            ? "text-paisabuddy-mint"
                            : "text-paisabuddy-rose"
                        }`}
                      >
                        {portfolioChange >= 0 ? (
                          <ArrowUpRight className="w-4 h-4 lg:w-5 lg:h-5" />
                        ) : (
                          <ArrowDownRight className="w-4 h-4 lg:w-5 lg:h-5" />
                        )}
                        {Math.abs(portfolioChange)}%
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 lg:gap-4">
                      <Link href="/simulator" className="flex-1">
                        <Button className="w-full gradient-paisabuddy text-white rounded-xl lg:text-base lg:py-6">
                          Start Trading
                        </Button>
                      </Link>
                      <Link href="/learn" className="flex-1">
                        <Button
                          variant="outline"
                          className="w-full rounded-xl border-paisabuddy-primary text-paisabuddy-primary bg-transparent lg:text-base lg:py-6"
                        >
                          Learn More
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>

                {/* Portfolio Overview */}
                <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="pb-4 lg:pb-6">
                    <CardTitle className="flex items-center gap-3 text-lg lg:text-xl">
                      <BarChart3 className="w-6 h-6 text-paisabuddy-primary" />
                      Portfolio Overview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 lg:space-y-6">
                    <div className="grid grid-cols-3 gap-4 lg:gap-6 mb-6">
                      <div className="text-center">
                        <div className="text-2xl lg:text-3xl font-bold text-gray-900">
                          ₹{portfolioValue.toLocaleString("en-IN")}
                        </div>
                        <div className="text-sm text-gray-500">Total Value</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl lg:text-3xl font-bold text-paisabuddy-mint">
                          +₹2,500
                        </div>
                        <div className="text-sm text-gray-500">Today's P&L</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl lg:text-3xl font-bold text-paisabuddy-primary">
                          5
                        </div>
                        <div className="text-sm text-gray-500">Holdings</div>
                      </div>
                    </div>

                    {/* Portfolio Performance Chart */}
                    <div className="bg-gradient-to-r from-paisabuddy-lavender/20 to-paisabuddy-primary/5 rounded-xl p-4">
                      <ChartContainer
                        config={chartConfig}
                        className="h-40 w-full"
                      >
                        <BarChart
                          accessibilityLayer
                          data={portfolioData}
                          margin={{
                            top: 30,
                            left: 20,
                            right: 20,
                            bottom: 20,
                          }}
                        >
                          <CartesianGrid
                            vertical={false}
                            strokeDasharray="3 3"
                            opacity={0.2}
                          />
                          <XAxis
                            dataKey="day"
                            tickLine={false}
                            tickMargin={12}
                            axisLine={false}
                            tick={{ fontSize: 11, fill: "#6B7280" }}
                          />
                          <ChartTooltip
                            cursor={{ fill: "rgba(139, 92, 246, 0.1)" }}
                            content={
                              <ChartTooltipContent
                                hideLabel
                                formatter={(value) => [
                                  `₹${Number(value).toLocaleString()}`,
                                  "Portfolio Value",
                                ]}
                              />
                            }
                          />
                          <Bar
                            dataKey="value"
                            fill="var(--color-value)"
                            radius={6}
                            opacity={0.9}
                          >
                            <LabelList
                              position="top"
                              offset={10}
                              className="fill-gray-600"
                              fontSize={10}
                              formatter={(value: number) =>
                                `₹${(value / 1000).toFixed(0)}k`
                              }
                            />
                          </Bar>
                        </BarChart>
                      </ChartContainer>
                    </div>
                    <div className="text-center mt-2 text-sm text-gray-500">
                      Last 7 days performance
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="pb-4 lg:pb-6">
                    <CardTitle className="text-lg lg:text-xl">
                      Quick Actions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
                      <Link href="/simulator" className="w-full">
                        <Button
                          variant="outline"
                          className="w-full h-20 lg:h-24 flex flex-col items-center justify-center gap-2 lg:gap-3 rounded-xl border-paisabuddy-primary/20 hover:bg-paisabuddy-lavender/30 bg-transparent transition-all duration-200"
                        >
                          <TrendingUp className="w-5 h-5 lg:w-6 lg:h-6 text-paisabuddy-primary" />
                          <span className="text-sm lg:text-base text-center">
                            Trade Stocks
                          </span>
                        </Button>
                      </Link>
                      <Link href="/learn" className="w-full">
                        <Button
                          variant="outline"
                          className="w-full h-20 lg:h-24 flex flex-col items-center justify-center gap-2 lg:gap-3 rounded-xl border-paisabuddy-mint/20 hover:bg-green-50 bg-transparent transition-all duration-200"
                        >
                          <BookOpen className="w-5 h-5 lg:w-6 lg:h-6 text-paisabuddy-mint" />
                          <span className="text-sm lg:text-base text-center">Learn</span>
                        </Button>
                      </Link>
                      <Link href="/expense" className="w-full">
                        <Button
                          variant="outline"
                          className="w-full h-20 lg:h-24 flex flex-col items-center justify-center gap-2 lg:gap-3 rounded-xl border-orange-200 hover:bg-orange-50 bg-transparent transition-all duration-200"
                        >
                          <Wallet className="w-5 h-5 lg:w-6 lg:h-6 text-orange-600" />
                          <span className="text-sm lg:text-base text-center">Track Expenses</span>
                        </Button>
                      </Link>
                      <Link href="/fraud" className="w-full">
                        <Button
                          variant="outline"
                          className="w-full h-20 lg:h-24 flex flex-col items-center justify-center gap-2 lg:gap-3 rounded-xl border-paisabuddy-rose/20 hover:bg-red-50 bg-transparent transition-all duration-200"
                        >
                          <Shield className="w-5 h-5 lg:w-6 lg:h-6 text-paisabuddy-rose" />
                          <span className="text-sm lg:text-base text-center">
                            Fraud Test
                          </span>
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Missions & Progress */}
              <div className="space-y-6">
                {/* Active Missions */}
                <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Target className="w-5 h-5 text-paisabuddy-primary" />
                      Active Missions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {seedData.missions.slice(0, 3).map((mission) => (
                      <div key={mission.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-sm">
                            {mission.title}
                          </h4>
                          <Badge variant="secondary" className="text-xs">
                            {mission.rewardXP} XP
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600">
                          {mission.description}
                        </p>
                        <Progress
                          value={(mission.progress / mission.total) * 100}
                          className="h-2"
                        />
                        <div className="text-xs text-gray-500">
                          {mission.progress}/{mission.total} completed
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Learning Progress */}
                <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Award className="w-5 h-5 text-paisabuddy-mint" />
                      Learning Progress
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-paisabuddy-mint mb-1">
                        Level 3
                      </div>
                      <div className="text-sm text-gray-600 mb-3">
                        Financial Explorer
                      </div>
                      <Progress value={65} className="h-2 mb-2" />
                      <div className="text-xs text-gray-500">
                        650/1000 XP to next level
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-medium text-sm">Recent Lessons</h4>
                      {seedData.lessons.slice(0, 2).map((lesson) => (
                        <div
                          key={lesson.id}
                          className="flex items-center justify-between p-3 bg-paisabuddy-lavender/30 rounded-xl"
                        >
                          <div>
                            <div className="font-medium text-sm">
                              {lesson.title}
                            </div>
                            <div className="text-xs text-gray-600">
                              {lesson.duration}
                            </div>
                          </div>
                          <Link href={`/learn/${lesson.id}`}>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-paisabuddy-primary"
                            >
                              <Play className="w-4 h-4" />
                            </Button>
                          </Link>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Market Highlights */}
                <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Market Highlights</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {seedData.simStocks.slice(0, 3).map((stock) => (
                      <div
                        key={stock.symbol}
                        className="flex items-center justify-between"
                      >
                        <div>
                          <div className="font-medium text-sm">
                            {stock.symbol}
                          </div>
                          <div className="text-xs text-gray-600">
                            {stock.name}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-sm">
                            ₹{stock.price}
                          </div>
                          <div
                            className={`text-xs flex items-center gap-1 ${
                              (stock.change || 0) >= 0
                                ? "text-paisabuddy-mint"
                                : "text-paisabuddy-rose"
                            }`}
                          >
                            {(stock.change || 0) >= 0 ? (
                              <ArrowUpRight className="w-3 h-3" />
                            ) : (
                              <ArrowDownRight className="w-3 h-3" />
                            )}
                            {Math.abs(stock.change || 0)}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PrivateRoute>
  );
}
