"use client";

import React, { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import { Button } from "./ui/button";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "./ui/chart";
import { CartesianGrid, Line, LineChart, XAxis } from "recharts";
import { Calculator, TrendingUp, IndianRupee, Target } from "lucide-react";

interface SipCalculatorProps {
  className?: string;
}

interface ChartData {
  year: number;
  invested: number;
  maturity: number;
}

const SipCalculator: React.FC<SipCalculatorProps> = ({ className }) => {
  const [monthlyAmount, setMonthlyAmount] = useState(5000);
  const [investmentPeriod, setInvestmentPeriod] = useState(10);
  const [expectedReturn, setExpectedReturn] = useState([12]);
  const [isCalculated, setIsCalculated] = useState(false);

  // SIP Calculation Logic
  const sipResults = useMemo(() => {
    if (!monthlyAmount || !investmentPeriod || expectedReturn[0] <= 0) {
      return null;
    }

    const monthlyRate = expectedReturn[0] / 100 / 12;
    const totalMonths = investmentPeriod * 12;
    const totalInvested = monthlyAmount * totalMonths;

    // SIP Formula: M = P × [{(1 + i)^n - 1} / i] × (1 + i)
    const maturityAmount =
      monthlyAmount *
      (((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate) *
        (1 + monthlyRate));
    const totalGains = maturityAmount - totalInvested;

    return {
      totalInvested,
      maturityAmount,
      totalGains,
      totalMonths,
    };
  }, [monthlyAmount, investmentPeriod, expectedReturn]);

  // Chart Data Generation
  const chartData = useMemo(() => {
    if (!sipResults) return [];

    const data: ChartData[] = [];
    const monthlyRate = expectedReturn[0] / 100 / 12;

    for (let year = 1; year <= investmentPeriod; year++) {
      const months = year * 12;
      const invested = monthlyAmount * months;
      const maturity =
        monthlyAmount *
        (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) *
          (1 + monthlyRate));

      data.push({
        year,
        invested,
        maturity,
      });
    }

    return data;
  }, [monthlyAmount, investmentPeriod, expectedReturn, sipResults]);

  const chartConfig: ChartConfig = {
    invested: {
      label: "Total Invested",
      color: "var(--chart-1)",
    },
    maturity: {
      label: "Maturity Amount",
      color: "var(--chart-2)",
    },
  };

  const handleCalculate = () => {
    setIsCalculated(true);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Investment Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Monthly Investment Amount */}
            <div className="space-y-2">
              <Label htmlFor="monthlyAmount" className="text-sm font-medium">
                Monthly Investment Amount
              </Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="monthlyAmount"
                  type="number"
                  value={monthlyAmount}
                  onChange={(e) => setMonthlyAmount(Number(e.target.value))}
                  className="pl-10"
                  placeholder="5000"
                  min="500"
                  step="500"
                />
              </div>
              <p className="text-xs text-muted-foreground">Minimum: ₹500</p>
            </div>

            {/* Investment Period */}
            <div className="space-y-2">
              <Label htmlFor="investmentPeriod" className="text-sm font-medium">
                Investment Period (Years)
              </Label>
              <Input
                id="investmentPeriod"
                type="number"
                value={investmentPeriod}
                onChange={(e) => setInvestmentPeriod(Number(e.target.value))}
                placeholder="10"
                min="1"
                max="30"
              />
              <p className="text-xs text-muted-foreground">
                Between 1-30 years
              </p>
            </div>

            {/* Expected Return Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-medium">
                  Expected Annual Return
                </Label>
                <span className="text-sm font-semibold text-primary">
                  {expectedReturn[0]}%
                </span>
              </div>
              <Slider
                value={expectedReturn}
                onValueChange={setExpectedReturn}
                min={5}
                max={25}
                step={0.5}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>5%</span>
                <span>Conservative: 8-12%</span>
                <span>Aggressive: 15-20%</span>
                <span>25%</span>
              </div>
            </div>

            {/* Calculate Button */}
            <Button onClick={handleCalculate} className="w-full" size="lg">
              Calculate SIP Returns
            </Button>
          </CardContent>
        </Card>

        {/* Results Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Calculation Results</CardTitle>
          </CardHeader>
          <CardContent>
            {sipResults && isCalculated ? (
              <div className="space-y-6">
                {/* Key Metrics */}
                <div className="grid grid-cols-1 gap-4">
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        Total Invested
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-foreground">
                      ₹{sipResults.totalInvested.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="p-4 bg-primary/10 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-primary" />
                      <span className="text-sm text-muted-foreground">
                        Maturity Amount
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-primary">
                      ₹
                      {Math.round(sipResults.maturityAmount).toLocaleString(
                        "en-IN"
                      )}
                    </p>
                  </div>

                  <div className="p-4 bg-emerald-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <IndianRupee className="w-4 h-4 text-emerald-600" />
                      <span className="text-sm text-muted-foreground">
                        Total Gains
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-emerald-600">
                      ₹
                      {Math.round(sipResults.totalGains).toLocaleString(
                        "en-IN"
                      )}
                    </p>
                    <p className="text-sm text-emerald-600 mt-1">
                      {(
                        (sipResults.totalGains / sipResults.totalInvested) *
                        100
                      ).toFixed(1)}
                      % total return
                    </p>
                  </div>
                </div>

                {/* Investment Summary */}
                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium mb-3">
                    Investment Summary
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Monthly Investment:
                      </span>
                      <span className="font-medium">
                        ₹{monthlyAmount.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Investment Period:
                      </span>
                      <span className="font-medium">
                        {investmentPeriod} years ({sipResults.totalMonths}{" "}
                        months)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Expected Return:
                      </span>
                      <span className="font-medium">
                        {expectedReturn[0]}% per annum
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 text-center">
                <div>
                  <Calculator className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Enter your investment details and click calculate to see
                    results
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Investment Growth Chart */}
      {sipResults && isCalculated && chartData.length > 0 && (
        <div className="flex justify-center">
          <Card className="w-full max-w-2xl">
            <CardHeader>
              <CardTitle className="text-lg">
                Investment Growth Over Time
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                See how your investment grows compared to the amount invested
              </p>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <LineChart
                  accessibilityLayer
                  data={chartData}
                  margin={{
                    left: 12,
                    right: 12,
                  }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="year"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(value) => `Year ${value}`}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={
                      <ChartTooltipContent
                        formatter={(value, name) => [
                          `₹${Math.round(Number(value)).toLocaleString(
                            "en-IN"
                          )}`,
                          name === "invested"
                            ? "Total Invested"
                            : "Maturity Amount",
                        ]}
                      />
                    }
                  />
                  <Line
                    dataKey="invested"
                    type="monotone"
                    stroke="var(--color-invested)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    dataKey="maturity"
                    type="monotone"
                    stroke="var(--color-maturity)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
            <CardFooter>
              <div className="flex w-full items-start gap-2 text-sm">
                <div className="grid gap-2">
                  <div className="flex items-center gap-2 leading-none font-medium">
                    {sipResults &&
                      `Total returns: ₹${Math.round(
                        sipResults.totalGains
                      ).toLocaleString("en-IN")}`}
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <div className="text-muted-foreground flex items-center gap-2 leading-none">
                    {sipResults &&
                      `${(
                        (sipResults.totalGains / sipResults.totalInvested) *
                        100
                      ).toFixed(1)}% growth over ${investmentPeriod} years`}
                  </div>
                </div>
              </div>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
};

export default SipCalculator;
