import React, { useState, useEffect } from "react";
import { useAccessibility } from "../contexts/AccessibilityContext";
import api from "../utils/axiosConfig";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts";
import {
  Star,
  Trophy,
  Target,
  Clock,
  TrendingUp,
  Award,
  Calendar,
  BarChart3,
  PieChart as PieChartIcon,
} from "lucide-react";

interface OverallProgress {
  totalTables: number;
  masteredTables: number;
  learningTables: number;
  practicingTables: number;
  notStartedTables: number;
  totalStars: number;
  totalTimeSpent: number;
  averageScore: number;
}

interface TableProgress {
  tableNumber: number;
  masteryLevel: string;
  totalAttempts: number;
  correctAttempts: number;
  averageScore: number;
  bestScore: number;
  timeSpent: number;
  lastPracticed: string;
  streak: number;
  starsEarned: number;
  badges: string[];
}

interface DailyActivity {
  date: string;
  quizzes: number;
  averageScore: number;
  totalStars: number;
  timeSpent: number;
}

interface PerformanceTrend {
  trend: string;
  change: number;
}

interface Strength {
  table: number;
  score: number;
}

interface Weakness {
  table: number;
  score: number;
}

const Progress: React.FC = () => {
  const { settings } = useAccessibility();

  const [overallProgress, setOverallProgress] =
    useState<OverallProgress | null>(null);
  const [tableProgress, setTableProgress] = useState<TableProgress[]>([]);
  const [dailyActivity, setDailyActivity] = useState<DailyActivity[]>([]);
  const [performanceTrend, setPerformanceTrend] =
    useState<PerformanceTrend | null>(null);
  const [strengths, setStrengths] = useState<Strength[]>([]);
  const [weaknesses, setWeaknesses] = useState<Weakness[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState<"7" | "30" | "90">(
    "30"
  );

  useEffect(() => {
    loadProgressData();
  }, [selectedTimeframe]);

  const loadProgressData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load progress data first
      const progressResponse = await api.get("/api/progress");
      setOverallProgress(progressResponse.data.overall);
      setTableProgress(progressResponse.data.tables || []);

      // Try to load analytics data, but don't fail if it doesn't work
      try {
        const analyticsResponse = await api.get(
          `/api/progress/analytics?days=${selectedTimeframe}`
        );
        setDailyActivity(analyticsResponse.data.dailyActivity || []);
        setPerformanceTrend(analyticsResponse.data.performanceTrend || null);
        setStrengths(analyticsResponse.data.strengths || []);
        setWeaknesses(analyticsResponse.data.weaknesses || []);
      } catch (analyticsError) {
        console.warn("Analytics data failed to load:", analyticsError);
        // Set default values for analytics
        setDailyActivity([]);
        setPerformanceTrend({ trend: "stable", change: 0 });
        setStrengths([]);
        setWeaknesses([]);
      }
    } catch (error) {
      console.error("Error loading progress data:", error);
      setError("Failed to load progress data");
    } finally {
      setLoading(false);
    }
  };

  const getMasteryColor = (masteryLevel: string) => {
    switch (masteryLevel) {
      case "mastered":
        return "#10B981";
      case "practicing":
        return "#F59E0B";
      case "learning":
        return "#3B82F6";
      default:
        return "#9CA3AF";
    }
  };

  const getMasteryLabel = (masteryLevel: string) => {
    switch (masteryLevel) {
      case "mastered":
        return "Mastered";
      case "practicing":
        return "Practicing";
      case "learning":
        return "Learning";
      default:
        return "Not Started";
    }
  };

  const formatTime = (timeInSeconds: number) => {
    if (!timeInSeconds || isNaN(timeInSeconds)) return "0m";
    const minutes = Math.floor(timeInSeconds / 60);
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📊</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600">{typeof error === 'string' ? error : (error as any)?.message || 'An error occurred'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1
            className={`text-4xl font-bold text-gray-800 mb-4 ${
              settings.fontSize === "large"
                ? "text-5xl"
                : settings.fontSize === "small"
                ? "text-3xl"
                : ""
            }`}
          >
            Your Progress
          </h1>
          <p
            className={`text-xl text-gray-600 ${
              settings.fontSize === "large"
                ? "text-2xl"
                : settings.fontSize === "small"
                ? "text-lg"
                : ""
            }`}
          >
            Track your multiplication learning journey
          </p>
        </div>

        {/* Timeframe Selector */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg p-1 shadow-lg">
            {(["7", "30", "90"] as const).map((timeframe) => (
              <button
                key={timeframe}
                onClick={() => {
                  setSelectedTimeframe(timeframe);
                }}
                className={`px-4 py-2 rounded-md transition-all duration-300 ${
                  selectedTimeframe === timeframe
                    ? "bg-blue-500 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                } ${
                  settings.fontSize === "large"
                    ? "text-lg px-6 py-3"
                    : settings.fontSize === "small"
                    ? "text-sm px-3 py-1"
                    : ""
                }`}
              >
                {timeframe} days
              </button>
            ))}
          </div>
        </div>

        {/* Overall Stats */}
        {overallProgress && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="card text-center">
              <Trophy className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
              <div
                className={`text-3xl font-bold text-gray-800 ${
                  settings.fontSize === "large"
                    ? "text-4xl"
                    : settings.fontSize === "small"
                    ? "text-2xl"
                    : ""
                }`}
              >
                {overallProgress.masteredTables}
              </div>
              <div className="text-gray-600">Tables Mastered</div>
            </div>

            <div className="card text-center">
              <Star className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
              <div
                className={`text-3xl font-bold text-gray-800 ${
                  settings.fontSize === "large"
                    ? "text-4xl"
                    : settings.fontSize === "small"
                    ? "text-2xl"
                    : ""
                }`}
              >
                {overallProgress.totalStars}
              </div>
              <div className="text-gray-600">Stars Earned</div>
            </div>

            <div className="card text-center">
              <Clock className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <div
                className={`text-3xl font-bold text-gray-800 ${
                  settings.fontSize === "large"
                    ? "text-4xl"
                    : settings.fontSize === "small"
                    ? "text-2xl"
                    : ""
                }`}
              >
                {formatTime(overallProgress.totalTimeSpent)}
              </div>
              <div className="text-gray-600">Time Spent</div>
            </div>

            <div className="card text-center">
              <Target className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <div
                className={`text-3xl font-bold text-gray-800 ${
                  settings.fontSize === "large"
                    ? "text-4xl"
                    : settings.fontSize === "small"
                    ? "text-2xl"
                    : ""
                }`}
              >
                {overallProgress.averageScore}%
              </div>
              <div className="text-gray-600">Average Score</div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Table Progress Chart */}
          <div className="card">
            <h2
              className={`text-2xl font-bold text-gray-800 mb-6 ${
                settings.fontSize === "large"
                  ? "text-3xl"
                  : settings.fontSize === "small"
                  ? "text-xl"
                  : ""
              }`}
            >
              Table Mastery Progress
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={tableProgress}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="tableNumber"
                  tick={{ fontSize: settings.fontSize === "small" ? 10 : 12 }}
                />
                <YAxis
                  tick={{ fontSize: settings.fontSize === "small" ? 10 : 12 }}
                />
                <Tooltip
                  formatter={(value: any, name: string) => {
                    if (name === "masteryLevel") {
                      return [getMasteryLabel(value), "Status"];
                    }
                    return [value, name];
                  }}
                />
                <Bar
                  dataKey="averageScore"
                  fill="#3B82F6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Mastery Distribution */}
          <div className="card">
            <h2
              className={`text-2xl font-bold text-gray-800 mb-6 ${
                settings.fontSize === "large"
                  ? "text-3xl"
                  : settings.fontSize === "small"
                  ? "text-xl"
                  : ""
              }`}
            >
              Mastery Distribution
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    {
                      name: "Mastered",
                      value: overallProgress?.masteredTables || 0,
                      color: "#10B981",
                    },
                    {
                      name: "Practicing",
                      value: overallProgress?.practicingTables || 0,
                      color: "#F59E0B",
                    },
                    {
                      name: "Learning",
                      value: overallProgress?.learningTables || 0,
                      color: "#3B82F6",
                    },
                    {
                      name: "Not Started",
                      value: overallProgress?.notStartedTables || 0,
                      color: "#9CA3AF",
                    },
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(props: any) => {
                    const percentage = (props.percent * 100).toFixed(0);
                    return percentage === "0"
                      ? ""
                      : `${props.name} ${percentage}%`;
                  }}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {[
                    {
                      name: "Mastered",
                      value: overallProgress?.masteredTables || 0,
                      color: "#10B981",
                    },
                    {
                      name: "Practicing",
                      value: overallProgress?.practicingTables || 0,
                      color: "#F59E0B",
                    },
                    {
                      name: "Learning",
                      value: overallProgress?.learningTables || 0,
                      color: "#3B82F6",
                    },
                    {
                      name: "Not Started",
                      value: overallProgress?.notStartedTables || 0,
                      color: "#9CA3AF",
                    },
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            {/* Legend */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
                <span className="text-sm">
                  Mastered ({overallProgress?.masteredTables || 0})
                </span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-yellow-500 rounded mr-2"></div>
                <span className="text-sm">
                  Practicing ({overallProgress?.practicingTables || 0})
                </span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-blue-500 rounded mr-2"></div>
                <span className="text-sm">
                  Learning ({overallProgress?.learningTables || 0})
                </span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-gray-400 rounded mr-2"></div>
                <span className="text-sm">
                  Not Started ({overallProgress?.notStartedTables || 0})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Activity Chart */}
        {dailyActivity.length > 0 && (
          <div className="card mb-8">
            <h2
              className={`text-2xl font-bold text-gray-800 mb-6 ${
                settings.fontSize === "large"
                  ? "text-3xl"
                  : settings.fontSize === "small"
                  ? "text-xl"
                  : ""
              }`}
            >
              Daily Activity (Last {selectedTimeframe} Days)
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={dailyActivity}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: settings.fontSize === "small" ? 10 : 12 }}
                />
                <YAxis
                  tick={{ fontSize: settings.fontSize === "small" ? 10 : 12 }}
                />
                <Tooltip
                  formatter={(value: any, name: string) => {
                    if (name === "averageScore")
                      return [`${value}%`, "Average Score"];
                    if (name === "timeSpent")
                      return [formatTime(value), "Time Spent"];
                    return [value, name];
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="averageScore"
                  stackId="1"
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Performance Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Strengths */}
          <div className="card">
            <h2
              className={`text-2xl font-bold text-gray-800 mb-6 ${
                settings.fontSize === "large"
                  ? "text-3xl"
                  : settings.fontSize === "small"
                  ? "text-xl"
                  : ""
              }`}
            >
              <TrendingUp className="w-6 h-6 inline mr-2" />
              Your Strengths
            </h2>
            {strengths.length > 0 ? (
              <div className="space-y-4">
                {strengths.map((strength, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-green-50 rounded-lg"
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold mr-3">
                        {strength.table}
                      </div>
                      <span className="font-medium">
                        Table {strength.table}
                      </span>
                    </div>
                    <div className="text-green-600 font-bold">
                      {strength.score}%
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                Keep practicing to discover your strengths!
              </p>
            )}
          </div>

          {/* Areas for Improvement */}
          <div className="card">
            <h2
              className={`text-2xl font-bold text-gray-800 mb-6 ${
                settings.fontSize === "large"
                  ? "text-3xl"
                  : settings.fontSize === "small"
                  ? "text-xl"
                  : ""
              }`}
            >
              <Target className="w-6 h-6 inline mr-2" />
              Areas for Improvement
            </h2>
            {weaknesses.length > 0 ? (
              <div className="space-y-4">
                {weaknesses.map((weakness, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-red-50 rounded-lg"
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white font-bold mr-3">
                        {weakness.table}
                      </div>
                      <span className="font-medium">
                        Table {weakness.table}
                      </span>
                    </div>
                    <div className="text-red-600 font-bold">
                      {weakness.score}%
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                Great job! No areas need improvement right now.
              </p>
            )}
          </div>
        </div>

        {/* Performance Trend */}
        {performanceTrend && (
          <div className="card mt-8">
            <h2
              className={`text-2xl font-bold text-gray-800 mb-6 ${
                settings.fontSize === "large"
                  ? "text-3xl"
                  : settings.fontSize === "small"
                  ? "text-xl"
                  : ""
              }`}
            >
              <BarChart3 className="w-6 h-6 inline mr-2" />
              Performance Trend
            </h2>
            <div className="text-center">
              <div
                className={`text-4xl font-bold mb-2 ${
                  performanceTrend.trend === "improving"
                    ? "text-green-600"
                    : performanceTrend.trend === "declining"
                    ? "text-red-600"
                    : "text-gray-600"
                }`}
              >
                {performanceTrend.trend === "improving"
                  ? "📈"
                  : performanceTrend.trend === "declining"
                  ? "📉"
                  : "➡️"}
              </div>
              <p className="text-xl text-gray-600">
                Your performance is {performanceTrend.trend}
                {performanceTrend.change !== 0 &&
                  ` by ${Math.abs(performanceTrend.change)}%`}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Progress;
