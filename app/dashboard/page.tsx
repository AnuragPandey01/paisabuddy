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
  const [userStockHoldings, setUserStockHoldings] = useState<any[]>([]);
  const [isLoadingStocks, setIsLoadingStocks] = useState(false);
  const [companies, setCompanies] = useState<{[key: string]: any}>({});
  const [currentStockPrices, setCurrentStockPrices] = useState<{[key: string]: number}>({});
  const [totalInvested, setTotalInvested] = useState(0);
  const [currentPortfolioValue, setCurrentPortfolioValue] = useState(0);
  const [availableBalance, setAvailableBalance] = useState(100000);

  // Generate dynamic portfolio performance data for chart
  const generatePortfolioData = () => {
    const baseValue = Math.max(currentPortfolioValue || 100000, totalInvested || 100000);
    return [
      { day: "Mon", value: Math.round(baseValue * (0.95 + Math.random() * 0.1)) },
      { day: "Tue", value: Math.round(baseValue * (0.90 + Math.random() * 0.1)) },
      { day: "Wed", value: Math.round(baseValue * (0.98 + Math.random() * 0.1)) },
      { day: "Thu", value: Math.round(baseValue * (0.92 + Math.random() * 0.1)) },
      { day: "Fri", value: Math.round(baseValue * (1.02 + Math.random() * 0.1)) },
      { day: "Sat", value: Math.round(baseValue * (0.97 + Math.random() * 0.1)) },
      { day: "Sun", value: Math.round(currentPortfolioValue || baseValue) },
    ];
  };

  const portfolioData = generatePortfolioData();

  const chartConfig = {
    value: {
      label: "Portfolio Value",
      color: "var(--paisabuddy-primary)",
    },
  } satisfies ChartConfig;

  // Function to fetch company details
  const fetchCompanyDetails = async (companyIds: string[]) => {
    try {
      const companiesData: {[key: string]: any} = {};
      for (const companyId of companyIds) {
        if (!companies[companyId]) {
          const company = await pb.collection('companies').getOne(companyId);
          companiesData[companyId] = company;
        }
      }
      setCompanies(prev => ({ ...prev, ...companiesData }));
      return companiesData;
    } catch (error) {
      console.error('Error fetching company details:', error);
      return {};
    }
  };

  // Function to fetch current stock prices (simulate or fetch from API)
  const fetchCurrentStockPrices = async (companyIds: string[]) => {
    try {
      // For now, we'll simulate price changes. In real app, you'd fetch from stock API
      const prices: {[key: string]: number} = {};
      companyIds.forEach(companyId => {
        if (companies[companyId]) {
          const company = companies[companyId];
          // Simulate current price as original price +/- 5%
          const originalPrice = company.current_price || company.price || 3500;
          const priceChange = (Math.random() - 0.5) * 0.1; // -5% to +5%
          prices[companyId] = originalPrice * (1 + priceChange);
        } else {
          // Fallback price if company not found
          prices[companyId] = 3500 * (1 + (Math.random() - 0.5) * 0.1);
        }
      });
      setCurrentStockPrices(prices);
      return prices;
    } catch (error) {
      console.error('Error fetching current stock prices:', error);
      return {};
    }
  };

  // Function to fetch user stock holdings and calculate portfolio
  const fetchUserStockHoldings = async () => {
    setIsLoadingStocks(true);
    try {
      // Check if user is authenticated
      if (!pb.authStore.model?.id) {
        console.log('User not authenticated');
        setUserStockHoldings([]);
        return;
      }

      // Fetch all records from user_stocks_holding collection with expanded company data
      const response = await pb.collection('user_stocks_holding').getFullList({
        expand: 'company_id',
        filter: `user_id = "${pb.authStore.model.id}"`
      });
      
      console.log('API Response:', response);
      const holdings = Array.isArray(response) ? response : [];
      console.log('User Stock Holdings:', holdings);
      
      if (holdings.length > 0) {
        console.log('Processing holdings:', holdings);
        // Extract company data from expanded fields
        const companiesData: {[key: string]: any} = {};
        const companyIds: string[] = [];
        
        holdings.forEach(holding => {
          console.log('Processing holding:', holding);
          console.log('Expand data:', holding.expand);
          if (holding.expand?.company_id) {
            companiesData[holding.company_id] = holding.expand.company_id;
            companyIds.push(holding.company_id);
          }
        });
        
        console.log('Companies data:', companiesData);
        setCompanies(companiesData);
        
        // Check if we have cached prices from today
        const today = new Date().toDateString();
        const cachedPricesKey = `stock-prices-${today}`;
        const cachedPrices = localStorage.getItem(cachedPricesKey);
        
        let currentPrices: {[key: string]: number} = {};
        
        if (cachedPrices) {
          // Use cached prices if available for today
          try {
            const parsedPrices = JSON.parse(cachedPrices);
            currentPrices = parsedPrices;
            console.log('Using cached stock prices for today');
          } catch (error) {
            console.error('Error parsing cached prices, generating new ones');
          }
        }
        
        // Generate prices for any missing companies or if no cache exists
        let needsCache = false;
        holdings.forEach(holding => {
          if (!currentPrices[holding.company_id]) {
            // Use a deterministic seed based on company_id and today's date for consistent pricing
            const seed = holding.company_id.charCodeAt(0) + holding.company_id.charCodeAt(1) + new Date().getDate();
            const normalizedSeed = (seed % 100) / 100; // Convert to 0-1 range
            
            // Generate consistent price change between -3% to +3% based on the seed
            const priceChange = (normalizedSeed - 0.5) * 0.06; // -3% to +3%
            currentPrices[holding.company_id] = holding.buy_price * (1 + priceChange);
            needsCache = true;
          }
        });
        
        // Cache the prices for today
        if (needsCache || !cachedPrices) {
          localStorage.setItem(cachedPricesKey, JSON.stringify(currentPrices));
          console.log('Cached stock prices for today');
        }
        
        setCurrentStockPrices(currentPrices);
        
        // Calculate portfolio metrics
        let totalInvestedAmount = 0;
        let currentValue = 0;
        
        holdings.forEach(holding => {
          const invested = holding.buy_price * holding.quantity;
          totalInvestedAmount += invested;
          
          const currentPrice = currentPrices[holding.company_id] || holding.buy_price;
          currentValue += currentPrice * holding.quantity;
        });
        
        setTotalInvested(totalInvestedAmount);
        setCurrentPortfolioValue(currentValue);
        setAvailableBalance(100000 - totalInvestedAmount);
        
        // Calculate portfolio change percentage
        const changePercent = totalInvestedAmount > 0 ? ((currentValue - totalInvestedAmount) / totalInvestedAmount) * 100 : 0;
        setPortfolioChange(changePercent);
        setPortfolioValue(currentValue);
      } else {
        // No holdings, reset to initial state
        setTotalInvested(0);
        setCurrentPortfolioValue(0);
        setAvailableBalance(100000);
        setPortfolioChange(0);
        setPortfolioValue(100000);
      }
      
      console.log('Final holdings being set:', holdings);
      setUserStockHoldings(holdings);
    } catch (error) {
      console.error('Error fetching user stock holdings:', error);
      setUserStockHoldings([]);
    } finally {
      setIsLoadingStocks(false);
    }
  };

  useEffect(() => {
    getSeedData().then(setSeedData);
    fetchUserStockHoldings(); // Fetch stock holdings data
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
                      Portfolio Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 lg:space-y-6">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl">
                        <div className="text-sm text-gray-600 mb-1">Available Balance</div>
                        <div className="text-2xl font-bold text-gray-900">
                          ₹{availableBalance.toLocaleString("en-IN")}
                        </div>
                      </div>
                      <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-xl">
                        <div className="text-sm text-gray-600 mb-1">Invested Amount</div>
                        <div className="text-2xl font-bold text-gray-900">
                          ₹{totalInvested.toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-end gap-4 lg:gap-6 mb-4">
                      <div className="text-3xl lg:text-4xl font-bold text-gray-900">
                        ₹{currentPortfolioValue.toLocaleString("en-IN")}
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
                        {Math.abs(portfolioChange).toFixed(2)}%
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-600 mb-4">
                      P&L: <span className={`font-medium ${portfolioChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ₹{(currentPortfolioValue - totalInvested).toLocaleString("en-IN")}
                      </span>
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
                          ₹{currentPortfolioValue.toLocaleString("en-IN")}
                        </div>
                        <div className="text-sm text-gray-500">Current Value</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-2xl lg:text-3xl font-bold ${
                          (currentPortfolioValue - totalInvested) >= 0 ? 'text-paisabuddy-mint' : 'text-paisabuddy-rose'
                        }`}>
                          {(currentPortfolioValue - totalInvested) >= 0 ? '+' : ''}₹{(currentPortfolioValue - totalInvested).toLocaleString("en-IN")}
                        </div>
                        <div className="text-sm text-gray-500">Today's P&L</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl lg:text-3xl font-bold text-paisabuddy-primary">
                          {userStockHoldings.length}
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

                {/* User Stock Holdings */}
                <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="pb-4 lg:pb-6">
                    <CardTitle className="flex items-center gap-3 text-lg lg:text-xl">
                      <TrendingUp className="w-6 h-6 text-paisabuddy-primary" />
                      Your Stock Holdings
                      {isLoadingStocks && (
                        <div className="w-4 h-4 border-2 border-paisabuddy-primary border-t-transparent rounded-full animate-spin"></div>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isLoadingStocks ? (
                      <div className="text-center py-8">
                        <div className="w-8 h-8 border-4 border-paisabuddy-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading stock holdings...</p>
                      </div>
                    ) : userStockHoldings && userStockHoldings.length > 0 ? (
                      <div className="space-y-4">
                        {/* Portfolio Summary */}
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 mb-4">
                          <h4 className="font-medium text-gray-800 mb-3">Portfolio Breakdown</h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                            <div>
                              <span className="text-gray-600">Holdings:</span>
                              <div className="font-medium">{userStockHoldings.length}</div>
                            </div>
                            <div>
                              <span className="text-gray-600">Invested:</span>
                              <div className="font-medium">₹{totalInvested.toLocaleString("en-IN")}</div>
                            </div>
                            <div>
                              <span className="text-gray-600">Current Value:</span>
                              <div className="font-medium">₹{currentPortfolioValue.toLocaleString("en-IN")}</div>
                            </div>
                            <div>
                              <span className="text-gray-600">P&L:</span>
                              <div className={`font-medium ${(currentPortfolioValue - totalInvested) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {(currentPortfolioValue - totalInvested) >= 0 ? '+' : ''}₹{(currentPortfolioValue - totalInvested).toFixed(2)}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Individual Holdings */}
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                          {userStockHoldings.map((holding, index) => {
                            const company = holding.expand?.company_id || companies[holding.company_id];
                            const currentPrice = currentStockPrices[holding.company_id] || holding.buy_price;
                            const investedAmount = holding.buy_price * holding.quantity;
                            const currentValue = currentPrice * holding.quantity;
                            const pnl = currentValue - investedAmount;
                            const pnlPercent = (pnl / investedAmount) * 100;
                            
                            return (
                              <div
                                key={holding.id || index}
                                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                              >
                                <div className="flex justify-between items-start mb-3">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <h3 className="font-medium text-gray-900">
                                        {company?.company_name || company?.name || 'Unknown Company'}
                                      </h3>
                                      <Badge variant="outline" className="text-xs">
                                        {company?.symbol || 'N/A'}
                                      </Badge>
                                      <Badge 
                                        variant={company?.market_cap_category === 'large-cap' ? 'default' : 'secondary'}
                                        className="text-xs"
                                      >
                                        {company?.market_cap_category || 'N/A'}
                                      </Badge>
                                    </div>
                                    <p className="text-sm text-gray-600">
                                      Qty: {holding.quantity} | Avg: ₹{holding.buy_price.toFixed(2)}
                                    </p>
                                    {company?.pe_ratio && (
                                      <p className="text-xs text-gray-500">
                                        P/E: {company.pe_ratio} | Div Yield: {company.dividend_yield_percent}%
                                      </p>
                                    )}
                                  </div>
                                  <div className="text-right">
                                    <div className="font-medium">₹{currentValue.toLocaleString("en-IN")}</div>
                                    <div className={`text-sm ${pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                      {pnl >= 0 ? '+' : ''}₹{pnl.toFixed(2)} ({pnlPercent.toFixed(1)}%)
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-3 gap-3 text-xs text-gray-500 mb-3">
                                  <div>
                                    <span>Buy Date:</span>
                                    <div className="font-medium">
                                      {new Date(holding.buy_date).toLocaleDateString()}
                                    </div>
                                  </div>
                                  <div>
                                    <span>Current Price:</span>
                                    <div className="font-medium">₹{currentPrice.toFixed(2)}</div>
                                  </div>
                                  <div>
                                    <span>Market Cap:</span>
                                    <div className="font-medium">
                                      {company?.market_cap_inr_crore ? `₹${company.market_cap_inr_crore}Cr` : 'N/A'}
                                    </div>
                                  </div>
                                </div>
                                
                                {/* Progress bar for P&L */}
                                <div className="mt-3">
                                  <div className="flex justify-between text-xs mb-1">
                                    <span>Performance</span>
                                    <span className={pnl >= 0 ? 'text-green-600' : 'text-red-600'}>
                                      {pnlPercent.toFixed(1)}%
                                    </span>
                                  </div>
                                  <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div 
                                      className={`h-2 rounded-full ${pnl >= 0 ? 'bg-green-500' : 'bg-red-500'}`}
                                      style={{ 
                                        width: `${Math.min(Math.abs(pnlPercent), 100)}%`,
                                        marginLeft: pnl < 0 ? `${100 - Math.min(Math.abs(pnlPercent), 100)}%` : '0'
                                      }}
                                    ></div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <Button 
                          onClick={fetchUserStockHoldings}
                          variant="outline" 
                          className="w-full mt-4"
                          disabled={isLoadingStocks}
                        >
                          {isLoadingStocks ? 'Refreshing...' : 'Refresh Holdings'}
                        </Button>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600 mb-2">No stock holdings found</p>
                        <p className="text-sm text-gray-500">
                          Start trading to see your holdings here
                        </p>
                        <Button 
                          onClick={fetchUserStockHoldings}
                          variant="outline" 
                          className="mt-4"
                          disabled={isLoadingStocks}
                        >
                          Refresh Data
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Quick Actions, Missions & Progress */}
              <div className="space-y-6">
                {/* Quick Actions */}
                <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="pb-4 lg:pb-6">
                    <CardTitle className="text-lg lg:text-xl">
                      Quick Actions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-3 lg:gap-4">
                      <Link href="/simulator" className="w-full">
                        <Button
                          variant="outline"
                          className="w-full h-16 lg:h-18 flex items-center justify-start gap-3 lg:gap-4 rounded-xl border-paisabuddy-primary/20 hover:bg-paisabuddy-lavender/30 bg-transparent transition-all duration-200 px-4"
                        >
                          <TrendingUp className="w-5 h-5 lg:w-6 lg:h-6 text-paisabuddy-primary" />
                          <span className="text-sm lg:text-base font-medium">
                            Trade Stocks
                          </span>
                        </Button>
                      </Link>
                      <Link href="/learn" className="w-full">
                        <Button
                          variant="outline"
                          className="w-full h-16 lg:h-18 flex items-center justify-start gap-3 lg:gap-4 rounded-xl border-paisabuddy-mint/20 hover:bg-green-50 bg-transparent transition-all duration-200 px-4"
                        >
                          <BookOpen className="w-5 h-5 lg:w-6 lg:h-6 text-paisabuddy-mint" />
                          <span className="text-sm lg:text-base font-medium">Learn Finance</span>
                        </Button>
                      </Link>
                      <Link href="/expense" className="w-full">
                        <Button
                          variant="outline"
                          className="w-full h-16 lg:h-18 flex items-center justify-start gap-3 lg:gap-4 rounded-xl border-orange-200 hover:bg-orange-50 bg-transparent transition-all duration-200 px-4"
                        >
                          <Wallet className="w-5 h-5 lg:w-6 lg:h-6 text-orange-600" />
                          <span className="text-sm lg:text-base font-medium">Track Expenses</span>
                        </Button>
                      </Link>
                      <Link href="/fraud" className="w-full">
                        <Button
                          variant="outline"
                          className="w-full h-16 lg:h-18 flex items-center justify-start gap-3 lg:gap-4 rounded-xl border-paisabuddy-rose/20 hover:bg-red-50 bg-transparent transition-all duration-200 px-4"
                        >
                          <Shield className="w-5 h-5 lg:w-6 lg:h-6 text-paisabuddy-rose" />
                          <span className="text-sm lg:text-base font-medium">
                            Fraud Training
                          </span>
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>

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
                {/* <Card className="rounded-2xl shadow-paisabuddy border-0 bg-white/80 backdrop-blur-sm">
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
                </Card> */}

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
