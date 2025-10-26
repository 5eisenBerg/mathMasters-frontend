import React, { useState, useEffect } from "react";
import { useAccessibility } from "../contexts/AccessibilityContext";
import { useAuth } from "../contexts/AuthContext";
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
} from "recharts";
import { Users, Star, Trophy, Target, Clock, User, Copy, Check } from "lucide-react";
import ParentInfoCard from "../components/ParentInfoCard";

interface Child {
  _id: string;
  username: string;
  email: string;
  role: string;
  profile: {
    avatar: string;
    favoriteColor: string;
  };
  progress: {
    totalStars: number;
  };
  createdAt: string;
}

interface ChildProgress {
  overall: {
    masteredTables: number;
    practicingTables: number;
    learningTables: number;
    notStartedTables: number;
    totalStars: number;
    totalTimeSpent: number;
    averageScore: number;
  };
  tables: Array<{
    tableNumber: number;
    masteryLevel: string;
    averageScore: number;
    bestScore: number;
    timeSpent: number;
    lastPracticed: string;
    streak: number;
    starsEarned: number;
  }>;
}

const Dashboard: React.FC = () => {
  const { settings } = useAccessibility();
  const { user } = useAuth();

  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [childProgress, setChildProgress] = useState<ChildProgress | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uniqueId, setUniqueId] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user && (user.role === "parent" || user.role === "teacher")) {
      loadChildren();
      loadUniqueId();
    } else if (user && user.role === "child") {
      // For child users, just set loading to false immediately
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (selectedChild) {
      loadChildProgress(selectedChild);
    }
  }, [selectedChild]);

  const loadChildren = async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/users/children");
      setChildren(response.data.children);
      if (response.data.children.length > 0) {
        setSelectedChild(response.data.children[0]._id);
      }
      setError(null);
    } catch (e) {
      setError("Failed to load children data");
    } finally {
      setLoading(false);
    }
  };

  const loadChildProgress = async (childId: string) => {
    try {
      setLoading(true);
      const response = await api.get(`/api/progress/children/${childId}`);
      setChildProgress(response.data);
      setError(null);
    } catch (e) {
      setError("Failed to load child progress data");
    } finally {
      setLoading(false);
    }
  };

  const loadUniqueId = async () => {
    try {
      const response = await api.get("/api/auth/unique-id");
      setUniqueId(response.data.uniqueId);
    } catch (e) {
      console.error("Failed to load unique ID:", e);
    }
  };

  const copyUniqueId = async () => {
    try {
      await navigator.clipboard.writeText(uniqueId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error("Failed to copy unique ID:", e);
    }
  };

  const handleChildSelect = (childId: string) => {
    setSelectedChild(childId);
  };

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "0m";
    const mins = Math.floor(seconds / 60);
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return hrs ? `${hrs}h ${remMins}m` : `${remMins}m`;
  };

  const getMasteryLabel = (level: string) => {
    switch (level) {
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

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-center text-lg font-semibold">
          Please login to view dashboard.
        </p>
      </div>
    );
  }

  if (loading && children.length === 0 && (user.role === "parent" || user.role === "teacher")) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold mb-2">{typeof error === 'string' ? error : (error as any)?.message || 'An error occurred'}</h2>
        </div>
      </div>
    );
  }

  // Show child-specific dashboard
  if (user && user.role === "child") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 text-center">
            <h1 className={`text-4xl font-bold text-gray-800 ${
              settings.fontSize === "large"
                ? "text-5xl"
                : settings.fontSize === "small"
                ? "text-3xl"
                : ""
            }`}>
              My Dashboard
            </h1>
            <p className="text-gray-600 mt-2">
              Track your learning progress
            </p>
          </div>

          <div className="mb-6">
            <ParentInfoCard />
          </div>

          {/* Child's own progress will be displayed here */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              My Learning Progress
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <Star className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-600">
                  {user.progress.totalStars || 0}
                </div>
                <div className="text-sm text-gray-600">Total Stars</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <Trophy className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-600">
                  {user.progress.currentStreak || 0}
                </div>
                <div className="text-sm text-gray-600">Day Streak</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 text-center">
                <Target className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-purple-600">
                  {user.progress.longestStreak || 0}
                </div>
                <div className="text-sm text-gray-600">Best Streak</div>
              </div>
              <div className="bg-orange-50 rounded-lg p-4 text-center">
                <Clock className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-orange-600">
                  {(user.progress.badges?.length || 0)}
                </div>
                <div className="text-sm text-gray-600">Badges</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show parent/teacher dashboard
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Show logged-in user ID */}
        <div className="mb-6 text-center">
          <h1
            className={`text-4xl font-bold text-gray-800 ${
              settings.fontSize === "large"
                ? "text-5xl"
                : settings.fontSize === "small"
                ? "text-3xl"
                : ""
            }`}
          >
            Parent & Teacher Dashboard
          </h1>
          
          {/* Unique ID Display */}
          <div className="mt-4 p-4 bg-white rounded-lg shadow-md inline-block">
            <p
              className={`text-lg text-gray-700 mb-2 ${
                settings.fontSize === "large"
                  ? "text-xl"
                  : settings.fontSize === "small"
                  ? "text-base"
                  : ""
              }`}
            >
              Your Unique ID for Children:
            </p>
            <div className="flex items-center gap-2 justify-center">
              <span className="font-mono text-2xl font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded border">
                {uniqueId || "Loading..."}
              </span>
              <button
                onClick={copyUniqueId}
                className="p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors duration-200 flex items-center gap-1"
                title="Copy to clipboard"
              >
                {copied ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Share this ID with children so they can link their accounts to you
            </p>
          </div>
          
          <p
            className={`text-gray-600 ${
              settings.fontSize === "large"
                ? "text-lg"
                : settings.fontSize === "small"
                ? "text-sm"
                : ""
            }`}
          >
            Monitor your children's learning progress
          </p>
        </div>

        {children.length === 0 ? (
          <div className="text-center mt-16">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              No Connected Children
            </h2>
            <p className="text-gray-600">
              You have no children linked to your account.
            </p>
          </div>
        ) : (
          <>
            {/* Child Selector */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {children.map((child) => (
                <button
                  key={child._id}
                  onClick={() => handleChildSelect(child._id)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedChild === child._id
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                  } ${
                    settings.fontSize === "large"
                      ? "text-lg p-6"
                      : settings.fontSize === "small"
                      ? "text-sm p-3"
                      : ""
                  }`}
                >
                  <div className="flex items-center">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold mr-4"
                      style={{ backgroundColor: child.profile.favoriteColor }}
                    >
                      <User className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                      <div className="font-semibold">{child.username}</div>
                      <div className="text-sm text-gray-500">{child.email}</div>
                      <div className="flex items-center mt-1">
                        <Star className="w-4 h-4 text-yellow-400 mr-1" />
                        <span className="text-sm">
                          {child.progress.totalStars} stars
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Display child progress summary if available */}
            {childProgress && (
              <div>
                {/* Add your detailed child progress and analytics UI here */}
                <h2 className="text-xl font-bold mb-2">
                  Selected Child Overview
                </h2>
                <p>Tables Mastered: {childProgress.overall.masteredTables}</p>
                <p>Total Stars: {childProgress.overall.totalStars}</p>
                <p>
                  Time Spent: {formatTime(childProgress.overall.totalTimeSpent)}
                </p>
                <p>Average Score: {childProgress.overall.averageScore}%</p>
                {/* More detailed charts and tables can be added here */}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
