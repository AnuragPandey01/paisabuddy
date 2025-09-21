"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SandboxHeader } from "@/components/sandbox-header";
import {
  IndianRupee,
  PlusCircle,
  TrendingDown,
  PieChart,
  Calendar,
  Filter,
  Download,
  Target,
  AlertTriangle,
  CheckCircle,
  Wallet,
  CreditCard,
  Trophy,
  Star,
  Home,
  PartyPopper,
  Gem,
  BarChart3,
  TrendingUp,
  Award,
  Activity,
  Zap,
  Brain,
  Wand2,
  Flame,
  Receipt,
  Wifi,
  WifiOff,
  Cloud,
  CloudOff,
} from "lucide-react";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
  BarChart,
  LabelList,
  Pie,
  PieChart as RechartsPieChart,
  Cell,
} from "recharts";
import pb from "@/lib/pb";

interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  type: "need" | "want" | "savings";
  isOffline?: boolean;
  synced?: boolean;
}

interface Budget {
  needs: number;
  wants: number;
  savings: number;
}

interface OfflineData {
  expenses: Expense[];
  budget: Budget;
  monthlyIncome: number;
  totalXP: number;
  achievements: string[];
  currentStreak: number;
  lastSync: string;
}

const EXPENSE_CATEGORIES = {
  need: [
    "Rent/Mortgage",
    "Groceries",
    "Utilities",
    "Transportation",
    "Insurance",
    "Healthcare",
    "Phone",
    "Internet",
  ],
  want: [
    "Entertainment",
    "Dining Out",
    "Shopping",
    "Hobbies",
    "Subscriptions",
    "Travel",
    "Personal Care",
    "Gifts",
  ],
  savings: [
    "Emergency Fund",
    "Retirement",
    "Investments",
    "Goals Savings",
    "Debt Payment",
  ],
};

// Local Storage Utilities
const STORAGE_KEYS = {
  OFFLINE_DATA: "expense_offline_data",
  PENDING_SYNC: "expense_pending_sync",
};

const saveToLocalStorage = (data: OfflineData) => {
  try {
    localStorage.setItem(STORAGE_KEYS.OFFLINE_DATA, JSON.stringify(data));
  } catch (error) {
    console.error("Failed to save to localStorage:", error);
  }
};

const loadFromLocalStorage = (): OfflineData | null => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.OFFLINE_DATA);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error("Failed to load from localStorage:", error);
    return null;
  }
};

const savePendingSync = (expense: Expense) => {
  try {
    const pending = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.PENDING_SYNC) || "[]"
    );
    pending.push(expense);
    localStorage.setItem(STORAGE_KEYS.PENDING_SYNC, JSON.stringify(pending));
  } catch (error) {
    console.error("Failed to save pending sync:", error);
  }
};

const getPendingSync = (): Expense[] => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PENDING_SYNC) || "[]");
  } catch (error) {
    console.error("Failed to get pending sync:", error);
    return [];
  }
};

const clearPendingSync = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.PENDING_SYNC);
  } catch (error) {
    console.error("Failed to clear pending sync:", error);
  }
};

export default function ExpensePage() {
  const { toast } = useToast();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budget, setBudget] = useState<Budget>({
    needs: 50000,
    wants: 30000,
    savings: 20000,
  });
  const [monthlyIncome, setMonthlyIncome] = useState(100000);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [currentStreak, setCurrentStreak] = useState(7);
  const [totalXP, setTotalXP] = useState(1250);
  const [achievements, setAchievements] = useState([
    "Budget Tracker",
    "Savings Hero",
  ]);
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [syncError, setSyncError] = useState<string | null>(null);

  const calculateSpending = (type: "need" | "want" | "savings") => {
    // Ensure expenses is an array before filtering
    if (!Array.isArray(expenses)) {
      console.warn("Expenses is not an array:", expenses);
      return 0;
    }
    return expenses
      .filter((expense) => expense.type === type)
      .reduce((total, expense) => total + expense.amount, 0);
  };

  const needsSpent = calculateSpending("need") || 0;
  const wantsSpent = calculateSpending("want") || 0;
  const savingsSpent = calculateSpending("savings") || 0;

  // Handle monthly income changes
  const handleIncomeChange = useCallback((newIncome: number) => {
    setMonthlyIncome(newIncome);
    
    // Automatically update budget according to 50/30/20 rule
    const newBudget: Budget = {
      needs: Math.round(newIncome * 0.5), // 50% for needs
      wants: Math.round(newIncome * 0.3), // 30% for wants
      savings: Math.round(newIncome * 0.2), // 20% for savings
    };
    setBudget(newBudget);
    
    // Show toast notification about budget update
    toast({
      title: "Budget Updated! 💰",
      description: `Your budget has been automatically adjusted to follow the 50/30/20 rule: Needs ₹${newBudget.needs.toLocaleString()}, Wants ₹${newBudget.wants.toLocaleString()}, Savings ₹${newBudget.savings.toLocaleString()}`,
      duration: 4000,
    });
    
    // Save to local storage immediately
    const currentData = loadFromLocalStorage();
    const updatedData = {
      expenses,
      budget: newBudget,
      monthlyIncome: newIncome,
      totalXP,
      achievements,
      currentStreak,
      lastSync: new Date().toISOString(),
    };
    saveToLocalStorage(updatedData);
  }, [expenses, totalXP, achievements, currentStreak, toast]);

  const needsPercentage = (needsSpent / budget.needs) * 100;
  const wantsPercentage = (wantsSpent / budget.wants) * 100;
  const savingsPercentage = (savingsSpent / budget.savings) * 100;

  // Sync function to upload pending expenses when online
  const syncPendingExpenses = useCallback(async () => {
    if (!isOnline || isSyncing) return;

    const pendingExpenses = getPendingSync();
    if (pendingExpenses.length === 0) return;

    setIsSyncing(true);
    setSyncError(null);

    let successCount = 0;
    let errorCount = 0;

    try {
      for (const expense of pendingExpenses) {
        try {
          const expenseData = {
            data: {
              amount: expense.amount,
              category: expense.category,
              description: expense.description,
              date: expense.date,
              type: expense.type,
            },
            user_id: pb.authStore.model?.id,
          };

          const record = await pb.collection("expenses").create(expenseData);

          // Update the expense with the new ID and mark as synced
          setExpenses((prev) =>
            prev.map((exp) =>
              exp.id === expense.id
                ? { ...exp, id: record.id, synced: true, isOffline: false }
                : exp
            )
          );

          successCount++;
        } catch (error) {
          console.error("Failed to sync expense:", error);
          errorCount++;
        }
      }

      if (successCount > 0) {
        // Remove successfully synced expenses from pending
        const remainingPending = pendingExpenses.slice(successCount);
        if (remainingPending.length > 0) {
          localStorage.setItem(
            STORAGE_KEYS.PENDING_SYNC,
            JSON.stringify(remainingPending)
          );
        } else {
          clearPendingSync();
        }
        setPendingSyncCount(remainingPending.length);
      }

      if (errorCount > 0) {
        setSyncError(
          `Failed to sync ${errorCount} expenses. They will be retried when you're back online.`
        );
        setTimeout(() => setSyncError(null), 5000); // Clear error after 5 seconds
      }
    } catch (error) {
      console.error("Failed to sync expenses:", error);
      setSyncError("Sync failed. Please check your connection and try again.");
      setTimeout(() => setSyncError(null), 5000);
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline, isSyncing]);

  const addExpense = async (newExpense: Omit<Expense, "id">) => {
    const tempId = `temp_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    const expense: Expense = {
      ...newExpense,
      id: tempId,
      isOffline: !isOnline,
      synced: isOnline,
    };

    // Always add to local state immediately
    setExpenses((prev) => [...prev, expense]);
    setTotalXP((prev) => prev + 10);
    setIsAddExpenseOpen(false);

    if (isOnline) {
      try {
        const expenseData = {
          data: {
            amount: newExpense.amount,
            category: newExpense.category,
            description: newExpense.description,
            date: newExpense.date,
            type: newExpense.type,
          },
          user_id: pb.authStore.model?.id,
        };

        const record = await pb.collection("expenses").create(expenseData);

        // Update with real ID from server
        setExpenses((prev) =>
          prev.map((exp) =>
            exp.id === tempId
              ? { ...exp, id: record.id, synced: true, isOffline: false }
              : exp
          )
        );
      } catch (error) {
        console.error("Failed to create expense online:", error);
        // Mark as offline and add to pending sync
        setExpenses((prev) =>
          prev.map((exp) =>
            exp.id === tempId ? { ...exp, isOffline: true, synced: false } : exp
          )
        );
        savePendingSync(expense);
        setPendingSyncCount((prev) => prev + 1);
      }
    } else {
      // Offline mode - save to pending sync
      savePendingSync(expense);
      setPendingSyncCount((prev) => prev + 1);
    }

    // Save to local storage
    saveToLocalStorage({
      expenses: [...expenses, expense],
      budget,
      monthlyIncome,
      totalXP: totalXP + 10,
      achievements,
      currentStreak,
      lastSync: new Date().toISOString(),
    });
  };

  // Online/Offline detection
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncPendingExpenses();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    // Check initial online status
    setIsOnline(navigator.onLine);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [syncPendingExpenses]);

  // Load data on component mount
  useEffect(() => {
    async function getData() {
      // First try to load from local storage
      const localData = loadFromLocalStorage();
      if (localData) {
        setExpenses(localData.expenses);
        setBudget(localData.budget);
        setMonthlyIncome(localData.monthlyIncome);
        setTotalXP(localData.totalXP);
        setAchievements(localData.achievements);
        setCurrentStreak(localData.currentStreak);
      }

      // Then try to fetch from server if online
      if (isOnline) {
        try {
          const records = await pb.collection("expenses").getFullList();
          // Map the records to match the Expense interface
          const mappedExpenses: Expense[] = records.map((record) => ({
            id: record.id,
            amount: record.data?.amount || record.amount,
            category: record.data?.category || record.category,
            description: record.data?.description || record.description,
            date: record.data?.date || record.date,
            type: record.data?.type || record.type,
            synced: true,
            isOffline: false,
          }));

          // Merge with local data, prioritizing server data
          setExpenses((prev) => {
            const serverIds = new Set(mappedExpenses.map((exp) => exp.id));
            const localOnly = prev.filter((exp) => !serverIds.has(exp.id));
            return [...mappedExpenses, ...localOnly];
          });

          // Update local storage with merged data
          saveToLocalStorage({
            expenses: [
              ...mappedExpenses,
              ...(localData?.expenses.filter(
                (exp) =>
                  !mappedExpenses.some((serverExp) => serverExp.id === exp.id)
              ) || []),
            ],
            budget,
            monthlyIncome,
            totalXP,
            achievements,
            currentStreak,
            lastSync: new Date().toISOString(),
          });

          console.log("Fetched expenses from server:", mappedExpenses);
        } catch (error) {
          console.error("Failed to fetch expenses from server:", error);
          // Keep using local data if server fails
        }
      }

      // Load pending sync count
      setPendingSyncCount(getPendingSync().length);
    }
    getData();
  }, [isOnline]);

  // Auto-sync when coming back online
  useEffect(() => {
    if (isOnline && pendingSyncCount > 0) {
      syncPendingExpenses();
    }
  }, [isOnline, pendingSyncCount, syncPendingExpenses]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50">
      <SandboxHeader />

      <main className="container mx-auto px-4 py-8 pt-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 flex items-center gap-3">
                <div className="p-3 gradient-paisabuddy rounded-2xl text-white shadow-paisabuddy">
                  <IndianRupee className="h-8 w-8" />
                </div>
                <span>Expense Tracker</span>
              </h1>
              <p className="text-gray-600 text-lg max-w-2xl">
                Master your finances with the proven 50/30/20 budgeting rule.
                Track spending, build habits, and achieve your financial goals.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-4 py-3 bg-white/80 backdrop-blur-sm rounded-xl shadow-paisabuddy border border-paisabuddy-primary/20">
                  <Star className="h-5 w-5 text-paisabuddy-primary" />
                  <span className="text-sm font-semibold text-paisabuddy-primary">
                    {totalXP} XP
                  </span>
                </div>

                {/* Online/Offline Status Indicator */}
                {/* <div
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl shadow-paisabuddy border ${
                    isOnline
                      ? "bg-white/80 border-paisabuddy-mint/20"
                      : "bg-yellow-50/80 border-yellow-300/30"
                  }`}
                >
                  {isOnline ? (
                    <Wifi className="h-5 w-5 text-paisabuddy-mint" />
                  ) : (
                    <WifiOff className="h-5 w-5 text-yellow-600" />
                  )}
                  <span
                    className={`text-sm font-semibold ${
                      isOnline ? "text-paisabuddy-mint" : "text-yellow-600"
                    }`}
                  >
                    {isOnline ? "Online" : "Offline"}
                  </span>
                </div> */}

                {/* Pending Sync Indicator */}
                {pendingSyncCount > 0 && (
                  <div className="flex items-center gap-2 px-4 py-3 bg-orange-50/80 backdrop-blur-sm rounded-xl shadow-paisabuddy border border-orange-300/30">
                    {isSyncing ? (
                      <Cloud className="h-5 w-5 text-orange-600 animate-pulse" />
                    ) : (
                      <CloudOff className="h-5 w-5 text-orange-600" />
                    )}
                    <span className="text-sm font-semibold text-orange-600">
                      {isSyncing ? "Syncing..." : `${pendingSyncCount} pending`}
                    </span>
                  </div>
                )}

                {/* Sync Error Indicator */}
                {syncError && (
                  <div className="flex items-center gap-2 px-4 py-3 bg-red-50/80 backdrop-blur-sm rounded-xl shadow-paisabuddy border border-red-300/30">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    <span className="text-sm font-semibold text-red-600">
                      {syncError}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                {/* Manual Sync Button */}
                {isOnline && pendingSyncCount > 0 && !isSyncing && (
                  <Button
                    onClick={syncPendingExpenses}
                    variant="outline"
                    className="border-orange-300 text-orange-600 hover:bg-orange-50 rounded-xl px-4 py-3"
                  >
                    <Cloud className="h-4 w-4 mr-2" />
                    Sync Now
                  </Button>
                )}

                <Dialog
                  open={isAddExpenseOpen}
                  onOpenChange={setIsAddExpenseOpen}
                >
                  <DialogTrigger asChild>
                    <Button className="gradient-paisabuddy text-white shadow-paisabuddy hover:shadow-lg transition-all duration-300 rounded-xl px-6 py-3 text-base font-medium">
                      <PlusCircle className="h-5 w-5 mr-2" />
                      Add Expense
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md rounded-2xl">
                    <DialogHeader>
                      <DialogTitle className="text-xl font-semibold text-gray-900">
                        Add New Expense
                      </DialogTitle>
                    </DialogHeader>
                    <AddExpenseForm onAddExpense={addExpense} />
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>

          {/* Budget Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <BudgetCard
              title="Needs (50%)"
              spent={needsSpent}
              budget={budget.needs}
              percentage={needsPercentage}
              icon={<Wallet className="h-5 w-5 text-white" />}
              type="needs"
            />
            <BudgetCard
              title="Wants (30%)"
              spent={wantsSpent}
              budget={budget.wants}
              percentage={wantsPercentage}
              icon={<CreditCard className="h-5 w-5 text-white" />}
              type="wants"
            />
            <BudgetCard
              title="Savings (20%)"
              spent={savingsSpent}
              budget={budget.savings}
              percentage={savingsPercentage}
              icon={<Target className="h-5 w-5 text-white" />}
              type="savings"
            />
          </div>

          {/* Main Content Tabs */}
          <div className="space-y-8">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-4 h-14 p-1 bg-white/80 backdrop-blur-sm rounded-2xl shadow-paisabuddy border border-paisabuddy-primary/10">
                <TabsTrigger
                  value="overview"
                  className="relative rounded-xl text-sm font-medium transition-all duration-300 data-[state=active]:bg-paisabuddy-primary data-[state=active]:text-white data-[state=active]:shadow-lg hover:bg-paisabuddy-lavender/30"
                >
                  <span className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    <span className="hidden sm:inline">Overview</span>
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="expenses"
                  className="relative rounded-xl text-sm font-medium transition-all duration-300 data-[state=active]:bg-paisabuddy-primary data-[state=active]:text-white data-[state=active]:shadow-lg hover:bg-paisabuddy-lavender/30"
                >
                  <span className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    <span className="hidden sm:inline">Expenses</span>
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="analytics"
                  className="relative rounded-xl text-sm font-medium transition-all duration-300 data-[state=active]:bg-paisabuddy-primary data-[state=active]:text-white data-[state=active]:shadow-lg hover:bg-paisabuddy-lavender/30"
                >
                  <span className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    <span className="hidden sm:inline">Analytics</span>
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="achievements"
                  className="relative rounded-xl text-sm font-medium transition-all duration-300 data-[state=active]:bg-paisabuddy-primary data-[state=active]:text-white data-[state=active]:shadow-lg hover:bg-paisabuddy-lavender/30"
                >
                  <span className="flex items-center gap-2">
                    <Trophy className="h-4 w-4" />
                    <span className="hidden sm:inline">Achievements</span>
                  </span>
                </TabsTrigger>
              </TabsList>

              <div className="mt-8">
                <TabsContent value="overview" className="space-y-0 m-0">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <RecentExpenses expenses={expenses.slice(0, 5)} />
                    <QuickStats
                      totalSpent={needsSpent + wantsSpent + savingsSpent}
                      monthlyIncome={monthlyIncome}
                      savingsRate={(savingsSpent / monthlyIncome) * 100}
                      onIncomeChange={handleIncomeChange}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="expenses" className="space-y-0 m-0">
                  <ExpensesList expenses={expenses} />
                </TabsContent>

                <TabsContent value="analytics" className="space-y-0 m-0">
                  <AnalyticsView
                    expenses={expenses}
                    budget={budget}
                    monthlyIncome={monthlyIncome}
                  />
                </TabsContent>

                <TabsContent value="achievements" className="space-y-0 m-0">
                  <AchievementsView
                    achievements={achievements}
                    currentStreak={currentStreak}
                    totalXP={totalXP}
                  />
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  );
}

// Budget Card Component
interface BudgetCardProps {
  title: string;
  spent: number;
  budget: number;
  percentage: number;
  icon: React.ReactNode;
  type: string;
}

function BudgetCard({
  title,
  spent,
  budget,
  percentage,
  icon,
  type,
}: BudgetCardProps) {
  const status = getBudgetStatus(percentage);

  const getCardColor = () => {
    if (type === "needs") return "text-paisabuddy-primary";
    if (type === "wants") return "text-paisabuddy-mint";
    return "text-paisabuddy-rose";
  };

  const getBgColor = () => {
    if (type === "needs") return "bg-paisabuddy-lavender/30";
    if (type === "wants") return "bg-paisabuddy-mint/10";
    return "bg-paisabuddy-rose/10";
  };

  const getIconBg = () => {
    if (type === "needs") return "bg-blue-600";
    if (type === "wants") return "bg-green-600";
    return "bg-pink-600";
  };

  return (
    <Card
      className={`rounded-2xl border-0 shadow-paisabuddy hover:shadow-lg transition-all duration-200 ${getBgColor()} bg-white/80 backdrop-blur-sm`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-gray-700">
            {title}
          </CardTitle>
          <div className={`p-3 rounded-xl ${getIconBg()} shadow-sm flex items-center justify-center`}>
            {icon}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold text-gray-900">
              ₹{spent.toLocaleString()}
            </span>
            <span className="text-sm text-gray-500 font-medium">
              / ₹{budget.toLocaleString()}
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600 font-medium">
                {percentage.toFixed(1)}% used
              </span>
              <Badge
                variant={
                  percentage > 90
                    ? "destructive"
                    : percentage > 75
                    ? "secondary"
                    : "default"
                }
                className="shadow-sm"
              >
                {status.status}
              </Badge>
            </div>
            <div className="relative">
              <Progress
                value={Math.min(percentage, 100)}
                className="h-3 bg-white/50 shadow-inner"
              />
              {percentage > 90 && (
                <div className="absolute -top-1 -right-1">
                  <AlertTriangle className="w-4 h-4 text-paisabuddy-rose" />
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Add Expense Form Component
interface AddExpenseFormProps {
  onAddExpense: (expense: Omit<Expense, "id">) => void;
}

function AddExpenseForm({ onAddExpense }: AddExpenseFormProps) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<"need" | "want" | "savings">("need");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount && category && description) {
      onAddExpense({
        amount: parseFloat(amount),
        category,
        description,
        date: new Date().toISOString().split("T")[0],
        type,
      });
      setAmount("");
      setCategory("");
      setDescription("");
      setType("need");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-2">
      <div className="space-y-2">
        <Label
          htmlFor="amount"
          className="text-sm font-semibold text-gray-700 flex items-center gap-2"
        >
          <IndianRupee className="h-4 w-4" />
          Amount (₹)
        </Label>
        <Input
          id="amount"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter amount"
          className="rounded-xl border-gray-200 focus:border-paisabuddy-primary focus:ring-paisabuddy-primary"
          required
        />
      </div>

      <div className="space-y-2">
        <Label
          htmlFor="type"
          className="text-sm font-semibold text-gray-700 flex items-center gap-2"
        >
          <Filter className="h-4 w-4" />
          Type
        </Label>
        <Select
          value={type}
          onValueChange={(value: "need" | "want" | "savings") => setType(value)}
        >
          <SelectTrigger className="rounded-xl border-gray-200 focus:border-paisabuddy-primary focus:ring-paisabuddy-primary">
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="need" className="rounded-lg">
              <div className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Need (50%) - Essential expenses
              </div>
            </SelectItem>
            <SelectItem value="want" className="rounded-lg">
              <div className="flex items-center gap-2">
                <PartyPopper className="h-4 w-4" />
                Want (30%) - Lifestyle expenses
              </div>
            </SelectItem>
            <SelectItem value="savings" className="rounded-lg">
              <div className="flex items-center gap-2">
                <Gem className="h-4 w-4" />
                Savings (20%) - Future investments
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label
          htmlFor="category"
          className="text-sm font-semibold text-gray-700 flex items-center gap-2"
        >
          <Target className="h-4 w-4" />
          Category
        </Label>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="rounded-xl border-gray-200 focus:border-paisabuddy-primary focus:ring-paisabuddy-primary">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {EXPENSE_CATEGORIES[type].map((cat: string) => (
              <SelectItem key={cat} value={cat} className="rounded-lg">
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label
          htmlFor="description"
          className="text-sm font-semibold text-gray-700 flex items-center gap-2"
        >
          <Activity className="h-4 w-4" />
          Description
        </Label>
        <Input
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter description"
          className="rounded-xl border-gray-200 focus:border-paisabuddy-primary focus:ring-paisabuddy-primary"
          required
        />
      </div>

      <Button
        type="submit"
        className="w-full gradient-paisabuddy text-white rounded-xl shadow-paisabuddy hover:shadow-lg transition-all duration-200"
      >
        <PlusCircle className="w-4 h-4 mr-2" />
        Add Expense
      </Button>
    </form>
  );
}

// Recent Expenses Component
function RecentExpenses({ expenses }: { expenses: Expense[] }) {
  const getTypeIcon = (type: string) => {
    if (type === "need") return <Home className="h-5 w-5" />;
    if (type === "want") return <PartyPopper className="h-5 w-5" />;
    return <Gem className="h-5 w-5" />;
  };

  const getTypeColor = (type: string) => {
    if (type === "need")
      return "bg-paisabuddy-lavender/30 border-paisabuddy-primary/20";
    if (type === "want")
      return "bg-paisabuddy-mint/10 border-paisabuddy-mint/30";
    return "bg-paisabuddy-rose/10 border-paisabuddy-rose/30";
  };

  return (
    <Card className="rounded-2xl border-0 shadow-paisabuddy bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-3 text-xl">
          <div className="p-2 gradient-paisabuddy rounded-xl text-white">
            <Calendar className="h-5 w-5" />
          </div>
          Recent Expenses
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {expenses.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Receipt className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>No expenses yet. Add your first expense!</p>
            </div>
          ) : (
            expenses.map((expense) => (
              <div
                key={expense.id}
                className={`flex items-center justify-between p-4 ${getTypeColor(
                  expense.type
                )} rounded-xl border hover:shadow-sm transition-all duration-200`}
              >
                <div className="flex items-center gap-3">
                  <div className="text-gray-600">
                    {getTypeIcon(expense.type)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {expense.description}
                    </p>
                    <p className="text-sm text-gray-600">
                      {expense.category} •{" "}
                      {new Date(expense.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-gray-900">
                    ₹{expense.amount.toLocaleString()}
                  </p>
                  <div className="flex items-center gap-2 justify-end">
                    <Badge
                      variant="outline"
                      className="text-xs bg-white/80 shadow-sm capitalize"
                    >
                      {expense.type}
                    </Badge>
                    {expense.isOffline && !expense.synced && (
                      <Badge
                        variant="outline"
                        className="text-xs bg-orange-100 text-orange-600 border-orange-300"
                      >
                        <CloudOff className="h-3 w-3 mr-1" />
                        Offline
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Quick Stats Component
function QuickStats({
  totalSpent,
  monthlyIncome,
  savingsRate,
  onIncomeChange,
}: {
  totalSpent: number;
  monthlyIncome: number;
  savingsRate: number;
  onIncomeChange: (newIncome: number) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editingIncome, setEditingIncome] = useState(monthlyIncome.toString());
  
  const remainingBudget = monthlyIncome - totalSpent;
  const spentPercentage = (totalSpent / monthlyIncome) * 100;

  const handleSaveIncome = () => {
    const newIncome = parseFloat(editingIncome);
    if (!isNaN(newIncome) && newIncome > 0) {
      onIncomeChange(newIncome);
      setIsEditing(false);
    } else {
      setEditingIncome(monthlyIncome.toString());
      setIsEditing(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingIncome(monthlyIncome.toString());
    setIsEditing(false);
  };

  useEffect(() => {
    setEditingIncome(monthlyIncome.toString());
  }, [monthlyIncome]);

  return (
    <Card className="rounded-2xl border-0 shadow-paisabuddy bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-3 text-xl">
          <div className="p-2 bg-paisabuddy-mint rounded-xl text-white">
            <PieChart className="h-5 w-5" />
          </div>
          Quick Stats
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-5">
          {/* Monthly Budget/Income - Editable */}
          <div className="p-3 bg-paisabuddy-primary/10 rounded-xl border border-paisabuddy-primary/20">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <IndianRupee className="h-5 w-5 text-paisabuddy-primary" />
                <div>
                  <span className="text-gray-700 font-medium">Monthly Budget</span>
                  <p className="text-xs text-gray-500 mt-0.5">Auto-adjusts with 50/30/20 rule</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={editingIncome}
                      onChange={(e) => setEditingIncome(e.target.value)}
                      className="w-28 h-8 text-right font-bold text-lg"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveIncome();
                        if (e.key === 'Escape') handleCancelEdit();
                      }}
                      autoFocus
                    />
                    <Button
                      size="sm"
                      onClick={handleSaveIncome}
                      className="h-8 px-2 bg-paisabuddy-primary hover:bg-paisabuddy-primary/90"
                    >
                      <CheckCircle className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCancelEdit}
                      className="h-8 px-2"
                    >
                      <AlertTriangle className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xl text-paisabuddy-primary">
                      ₹{monthlyIncome.toLocaleString()}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setIsEditing(true)}
                      className="h-8 px-2 hover:bg-paisabuddy-primary/10"
                    >
                      <Activity className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center p-3 bg-paisabuddy-rose/10 rounded-xl border border-paisabuddy-rose/20">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-paisabuddy-rose" />
              <span className="text-gray-700 font-medium">Total Spent</span>
            </div>
            <span className="font-bold text-xl text-paisabuddy-rose">
              ₹{totalSpent.toLocaleString()}
            </span>
          </div>

          <div className="flex justify-between items-center p-3 bg-paisabuddy-mint/10 rounded-xl border border-paisabuddy-mint/20">
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-paisabuddy-mint" />
              <span className="text-gray-700 font-medium">
                Remaining Budget
              </span>
            </div>
            <span className="font-bold text-xl text-paisabuddy-mint">
              ₹{remainingBudget.toLocaleString()}
            </span>
          </div>

          <div className="flex justify-between items-center p-3 bg-paisabuddy-lavender/30 rounded-xl border border-paisabuddy-primary/20">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-paisabuddy-primary" />
              <span className="text-gray-700 font-medium">Savings Rate</span>
            </div>
            <span className="font-bold text-xl text-paisabuddy-primary">
              {savingsRate.toFixed(1)}%
            </span>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <div
              className={`flex items-center justify-center gap-2 p-3 rounded-xl ${
                spentPercentage > 90
                  ? "bg-paisabuddy-rose/10 text-paisabuddy-rose border border-paisabuddy-rose/20"
                  : spentPercentage > 75
                  ? "bg-yellow-50 text-yellow-600 border border-yellow-200"
                  : "bg-paisabuddy-mint/10 text-paisabuddy-mint border border-paisabuddy-mint/20"
              }`}
            >
              {spentPercentage > 90 ? (
                <>
                  <AlertTriangle className="h-5 w-5" />
                  <span className="text-sm font-semibold">
                    Budget Alert: Spending is high!
                  </span>
                </>
              ) : spentPercentage > 75 ? (
                <>
                  <Target className="h-5 w-5" />
                  <span className="text-sm font-semibold">
                    Approaching budget limit
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle className="h-5 w-5" />
                  <span className="text-sm font-semibold">
                    Great! You're on track with your budget!
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Expenses List Component
function ExpensesList({ expenses }: { expenses: Expense[] }) {
  const getTypeIcon = (type: string) => {
    if (type === "need") return <Home className="h-4 w-4" />;
    if (type === "want") return <PartyPopper className="h-4 w-4" />;
    return <Gem className="h-4 w-4" />;
  };

  const getTypeColor = (type: string) => {
    if (type === "need")
      return "bg-paisabuddy-lavender/30 border-paisabuddy-primary/20";
    if (type === "want")
      return "bg-paisabuddy-mint/10 border-paisabuddy-mint/30";
    return "bg-paisabuddy-rose/10 border-paisabuddy-rose/30";
  };

  return (
    <Card className="rounded-2xl border-0 shadow-paisabuddy bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-xl">
          <div className="p-2 gradient-paisabuddy rounded-xl text-white">
            <Calendar className="h-5 w-5" />
          </div>
          All Expenses
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {expenses.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <div className="flex justify-center mb-4">
                <TrendingDown className="h-16 w-16 text-gray-300" />
              </div>
              <h3 className="text-lg font-semibold mb-2">
                No expenses recorded yet
              </h3>
              <p>Start tracking your expenses to see them here!</p>
            </div>
          ) : (
            expenses.map((expense) => (
              <div
                key={expense.id}
                className={`flex items-center justify-between p-5 ${getTypeColor(
                  expense.type
                )} rounded-xl border hover:shadow-sm transition-all duration-200`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-4">
                    <div className="text-gray-600">
                      {getTypeIcon(expense.type)}
                    </div>
                    <div>
                      <p className="font-semibold text-lg text-gray-900">
                        {expense.description}
                      </p>
                      <p className="text-sm text-gray-600">
                        {expense.category} •{" "}
                        {new Date(expense.date).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-xl text-gray-900">
                    ₹{expense.amount.toLocaleString()}
                  </p>
                  <div className="flex items-center gap-2 justify-end">
                    <Badge
                      variant="outline"
                      className="bg-white/80 shadow-sm capitalize font-medium"
                    >
                      {expense.type}
                    </Badge>
                    {expense.isOffline && !expense.synced && (
                      <Badge
                        variant="outline"
                        className="text-xs bg-orange-100 text-orange-600 border-orange-300"
                      >
                        <CloudOff className="h-3 w-3 mr-1" />
                        Offline
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Analytics View Component
function AnalyticsView({
  expenses,
  budget,
  monthlyIncome,
}: {
  expenses: Expense[];
  budget: Budget;
  monthlyIncome: number;
}) {
  // Prepare data for spending by category chart
  const categoryData = expenses.reduce((acc, expense) => {
    const existing = acc.find((item) => item.category === expense.category);
    if (existing) {
      existing.amount += expense.amount;
    } else {
      acc.push({
        category: expense.category,
        amount: expense.amount,
        type: expense.type,
      });
    }
    return acc;
  }, [] as Array<{ category: string; amount: number; type: string }>);

  // Prepare data for spending by type (Pie Chart)
  const typeData = [
    {
      name: "Needs",
      value: expenses
        .filter((e) => e.type === "need")
        .reduce((sum, e) => sum + e.amount, 0),
      fill: "var(--paisabuddy-primary)",
    },
    {
      name: "Wants",
      value: expenses
        .filter((e) => e.type === "want")
        .reduce((sum, e) => sum + e.amount, 0),
      fill: "var(--paisabuddy-mint)",
    },
    {
      name: "Savings",
      value: expenses
        .filter((e) => e.type === "savings")
        .reduce((sum, e) => sum + e.amount, 0),
      fill: "var(--paisabuddy-rose)",
    },
  ].filter((item) => item.value > 0);

  // Prepare monthly trend data (last 6 months)
  const monthlyData = [
    { month: "July", amount: 0, budget: monthlyIncome },
    { month: "August", amount: 0, budget: monthlyIncome },
    {
      month: "September",
      amount: expenses.reduce((sum, e) => sum + e.amount, 0),
      budget: monthlyIncome,
    },
    { month: "October", amount: 0, budget: monthlyIncome },
    { month: "November", amount: 0, budget: monthlyIncome },
    { month: "December", amount: 0, budget: monthlyIncome },
  ];

  const chartConfig = {
    amount: {
      label: "Spending",
      color: "var(--paisabuddy-primary)",
    },
    budget: {
      label: "Budget",
      color: "var(--paisabuddy-mint)",
    },
  } satisfies ChartConfig;

  const categoryChartConfig = {
    amount: {
      label: "Amount",
      color: "var(--paisabuddy-primary)",
    },
  } satisfies ChartConfig;

  const pieChartConfig = {
    needs: {
      label: "Needs",
      color: "var(--paisabuddy-primary)",
    },
    wants: {
      label: "Wants",
      color: "var(--paisabuddy-mint)",
    },
    savings: {
      label: "Savings",
      color: "var(--paisabuddy-rose)",
    },
  } satisfies ChartConfig;

  return (
    <div className="space-y-8">
      {/* Monthly Spending Trend */}
      <Card className="rounded-2xl border-0 shadow-paisabuddy bg-white/80 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-3 text-xl font-semibold">
            <div className="p-2 gradient-paisabuddy rounded-xl text-white shadow-sm">
              <TrendingUp className="h-5 w-5" />
            </div>
            Monthly Spending Trend
          </CardTitle>
          <CardDescription className="text-sm text-gray-600 mt-2">
            Track your spending patterns over the last 6 months
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-4">
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <AreaChart
              accessibilityLayer
              data={monthlyData}
              margin={{
                left: 20,
                right: 20,
                top: 20,
                bottom: 20,
              }}
            >
              <CartesianGrid
                vertical={false}
                strokeDasharray="3 3"
                opacity={0.3}
              />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tickMargin={12}
                tick={{ fontSize: 12, fill: "#6B7280" }}
                tickFormatter={(value) => value.slice(0, 3)}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={12}
                tick={{ fontSize: 12, fill: "#6B7280" }}
                tickFormatter={(value: number) =>
                  `₹${(value / 1000).toFixed(0)}k`
                }
              />
              <ChartTooltip
                cursor={{ strokeDasharray: "3 3" }}
                content={
                  <ChartTooltipContent
                    indicator="line"
                    formatter={(value) => [
                      `₹${Number(value).toLocaleString()}`,
                      "Amount",
                    ]}
                  />
                }
              />
              <Area
                dataKey="amount"
                type="monotone"
                fill="var(--color-amount)"
                fillOpacity={0.2}
                stroke="var(--color-amount)"
                strokeWidth={3}
                dot={{ r: 4, fill: "var(--color-amount)" }}
                activeDot={{
                  r: 6,
                  stroke: "var(--color-amount)",
                  strokeWidth: 2,
                  fill: "white",
                }}
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
        <CardFooter className="pt-4 border-t border-gray-100">
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-paisabuddy-primary to-paisabuddy-mint"></div>
              <span className="font-medium text-gray-700">
                Current spending pattern
              </span>
            </div>
            <div className="text-sm text-gray-500 flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              July - December 2025
            </div>
          </div>
        </CardFooter>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Spending by Category */}
        <Card className="rounded-2xl border-0 shadow-paisabuddy bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="p-2 gradient-paisabuddy rounded-xl text-white">
                <BarChart3 className="h-5 w-5" />
              </div>
              Spending by Category
            </CardTitle>
            <CardDescription>
              Breakdown of expenses by category this month
            </CardDescription>
          </CardHeader>
          <CardContent>
            {categoryData.length > 0 ? (
              <ChartContainer config={categoryChartConfig}>
                <BarChart
                  accessibilityLayer
                  data={categoryData}
                  margin={{
                    top: 20,
                  }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="category"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) =>
                      value.length > 8 ? value.slice(0, 8) + "..." : value
                    }
                  />
                  <ChartTooltip
                    cursor={false}
                    content={
                      <ChartTooltipContent
                        hideLabel
                        formatter={(value) => [
                          `₹${Number(value).toLocaleString()}`,
                          "Amount",
                        ]}
                      />
                    }
                  />
                  <Bar dataKey="amount" fill="var(--color-amount)" radius={8}>
                    <LabelList
                      position="top"
                      offset={12}
                      className="fill-foreground"
                      fontSize={12}
                      formatter={(value: number) =>
                        `₹${value.toLocaleString()}`
                      }
                    />
                  </Bar>
                </BarChart>
              </ChartContainer>
            ) : (
              <div className="text-center py-12">
                <div className="flex justify-center mb-4">
                  <BarChart3 className="h-16 w-16 text-gray-300" />
                </div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                  No Data Available
                </h3>
                <p className="text-gray-500">
                  Add some expenses to see category breakdown
                </p>
              </div>
            )}
          </CardContent>
          {categoryData.length > 0 && (
            <CardFooter className="flex-col items-start gap-2 text-sm">
              <div className="flex gap-2 leading-none font-medium">
                Top spending category this month
              </div>
              <div className="text-muted-foreground leading-none">
                Based on {expenses.length} recorded expenses
              </div>
            </CardFooter>
          )}
        </Card>

        {/* Spending by Type (Pie Chart) */}
        <Card className="rounded-2xl border-0 shadow-paisabuddy bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="p-2 gradient-paisabuddy rounded-xl text-white">
                <PieChart className="h-5 w-5" />
              </div>
              Spending Distribution
            </CardTitle>
            <CardDescription>
              50/30/20 rule breakdown this month
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 pb-0">
            {typeData.length > 0 ? (
              <ChartContainer
                config={pieChartConfig}
                className="mx-auto aspect-square max-h-[300px]"
              >
                <RechartsPieChart>
                  <ChartTooltip
                    cursor={false}
                    content={
                      <ChartTooltipContent
                        hideLabel
                        formatter={(value) => [
                          `₹${Number(value).toLocaleString()}`,
                          "",
                        ]}
                      />
                    }
                  />
                  <Pie
                    data={typeData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    strokeWidth={5}
                  >
                    {typeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                    <LabelList
                      dataKey="name"
                      className="fill-background"
                      stroke="none"
                      fontSize={12}
                      formatter={(value: string) => value}
                    />
                  </Pie>
                </RechartsPieChart>
              </ChartContainer>
            ) : (
              <div className="text-center py-12">
                <div className="flex justify-center mb-4">
                  <PieChart className="h-16 w-16 text-gray-300" />
                </div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                  No Data Available
                </h3>
                <p className="text-gray-500">
                  Add expenses to see distribution
                </p>
              </div>
            )}
          </CardContent>
          {typeData.length > 0 && (
            <CardFooter className="flex-col items-start gap-2 text-sm">
              <div className="flex gap-2 leading-none font-medium">
                Following the 50/30/20 budgeting rule
              </div>
              <div className="text-muted-foreground leading-none">
                Needs • Wants • Savings allocation
              </div>
            </CardFooter>
          )}
        </Card>
      </div>

      {/* Budget vs Actual Spending */}
      <Card className="rounded-2xl border-0 shadow-paisabuddy bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-xl">
            <div className="p-2 gradient-paisabuddy rounded-xl text-white">
              <Target className="h-5 w-5" />
            </div>
            Budget vs Actual Spending
          </CardTitle>
          <CardDescription>
            Compare your planned budget with actual spending
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                type: "Needs",
                budgeted: budget.needs,
                spent: expenses
                  .filter((e) => e.type === "need")
                  .reduce((sum, e) => sum + e.amount, 0),
                color: "paisabuddy-primary",
                bgColor: "paisabuddy-lavender/30",
              },
              {
                type: "Wants",
                budgeted: budget.wants,
                spent: expenses
                  .filter((e) => e.type === "want")
                  .reduce((sum, e) => sum + e.amount, 0),
                color: "paisabuddy-mint",
                bgColor: "paisabuddy-mint/10",
              },
              {
                type: "Savings",
                budgeted: budget.savings,
                spent: expenses
                  .filter((e) => e.type === "savings")
                  .reduce((sum, e) => sum + e.amount, 0),
                color: "paisabuddy-rose",
                bgColor: "paisabuddy-rose/10",
              },
            ].map((item) => {
              const percentage = (item.spent / item.budgeted) * 100;
              return (
                <div
                  key={item.type}
                  className={`p-6 bg-${item.bgColor} rounded-xl border border-${item.color}/20`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">
                        {item.type}
                      </h3>
                      <Badge
                        variant={
                          percentage > 100
                            ? "destructive"
                            : percentage > 75
                            ? "secondary"
                            : "default"
                        }
                        className="shadow-sm"
                      >
                        {percentage.toFixed(1)}%
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Spent</span>
                        <span className="font-medium">
                          ₹{item.spent.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Budget</span>
                        <span className="font-medium">
                          ₹{item.budgeted.toLocaleString()}
                        </span>
                      </div>
                      <Progress
                        value={Math.min(percentage, 100)}
                        className={`h-2 bg-white/50`}
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Remaining</span>
                        <span>
                          ₹
                          {Math.max(
                            0,
                            item.budgeted - item.spent
                          ).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Achievements View Component
function AchievementsView({
  achievements,
  currentStreak,
  totalXP,
}: {
  achievements: string[];
  currentStreak: number;
  totalXP: number;
}) {
  const availableAchievements = [
    {
      name: "Budget Tracker",
      icon: <BarChart3 className="h-6 w-6" />,
      description: "Track expenses for 7 days",
      unlocked: achievements.includes("Budget Tracker"),
    },
    {
      name: "Savings Hero",
      icon: <Gem className="h-6 w-6" />,
      description: "Save 20% of income",
      unlocked: achievements.includes("Savings Hero"),
    },
    {
      name: "Expense Master",
      icon: <Target className="h-6 w-6" />,
      description: "Add 50 expenses",
      unlocked: false,
    },
    {
      name: "Budget Guru",
      icon: <Brain className="h-6 w-6" />,
      description: "Stay under budget for 30 days",
      unlocked: false,
    },
    {
      name: "Financial Wizard",
      icon: <Wand2 className="h-6 w-6" />,
      description: "Complete all lessons",
      unlocked: false,
    },
    {
      name: "Streak Champion",
      icon: <Flame className="h-6 w-6" />,
      description: "Maintain 30-day streak",
      unlocked: false,
    },
  ];

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl border-0 shadow-paisabuddy bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-xl">
            <div className="p-2 gradient-paisabuddy rounded-xl text-white">
              <Trophy className="h-5 w-5" />
            </div>
            Your Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableAchievements.map((achievement, index) => (
              <div
                key={index}
                className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all duration-200 ${
                  achievement.unlocked
                    ? "bg-paisabuddy-lavender/30 border-paisabuddy-primary/30 shadow-paisabuddy"
                    : "bg-gray-50 border-gray-200 opacity-60"
                }`}
              >
                <div
                  className={`text-paisabuddy-primary ${
                    achievement.unlocked ? "" : "grayscale opacity-50"
                  }`}
                >
                  {achievement.unlocked ? (
                    achievement.icon
                  ) : (
                    <AlertTriangle className="h-6 w-6 text-gray-400" />
                  )}
                </div>
                <div>
                  <div
                    className={`font-semibold ${
                      achievement.unlocked
                        ? "text-paisabuddy-primary"
                        : "text-gray-500"
                    }`}
                  >
                    {achievement.name}
                  </div>
                  <div
                    className={`text-sm ${
                      achievement.unlocked ? "text-gray-600" : "text-gray-400"
                    }`}
                  >
                    {achievement.description}
                  </div>
                </div>
                {achievement.unlocked && (
                  <div className="ml-auto">
                    <CheckCircle className="h-6 w-6 text-paisabuddy-mint" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-0 shadow-paisabuddy bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-xl">
            <div className="p-2 gradient-paisabuddy rounded-xl text-white">
              <Star className="h-5 w-5" />
            </div>
            Progress Stats
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-paisabuddy-lavender/30 border border-paisabuddy-primary/20 rounded-xl shadow-paisabuddy">
              <div className="flex justify-center mb-2">
                <Star className="h-8 w-8 text-paisabuddy-primary" />
              </div>
              <div className="text-3xl font-bold text-paisabuddy-primary">
                {totalXP}
              </div>
              <div className="text-sm font-medium text-gray-600">Total XP</div>
            </div>
            <div className="text-center p-6 bg-paisabuddy-mint/10 border border-paisabuddy-mint/30 rounded-xl shadow-paisabuddy">
              <div className="flex justify-center mb-2">
                <Flame className="h-8 w-8 text-paisabuddy-primary" />
              </div>
              <div className="text-3xl font-bold text-paisabuddy-primary">
                {currentStreak}
              </div>
              <div className="text-sm font-medium text-gray-600">
                Day Streak
              </div>
            </div>
            <div className="text-center p-6 bg-paisabuddy-rose/10 border border-paisabuddy-rose/30 rounded-xl shadow-paisabuddy">
              <div className="flex justify-center mb-2">
                <Trophy className="h-8 w-8 text-paisabuddy-primary" />
              </div>
              <div className="text-3xl font-bold text-paisabuddy-primary">
                {achievements.length}
              </div>
              <div className="text-sm font-medium text-gray-600">
                Achievements
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function getBudgetStatus(percentage: number) {
  if (percentage <= 75)
    return { color: "bg-paisabuddy-mint", status: "On Track" };
  if (percentage <= 90) return { color: "bg-yellow-500", status: "Warning" };
  return { color: "bg-paisabuddy-rose", status: "Over Budget" };
}
