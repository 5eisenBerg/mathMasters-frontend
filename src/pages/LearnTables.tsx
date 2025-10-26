import React, { useState, useEffect } from "react";
import { useAccessibility } from "../contexts/AccessibilityContext";
import api from "../utils/axiosConfig";
import {
  RotateCcw,
  Star,
  CheckCircle,
  XCircle,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

interface MultiplicationTable {
  _id: string;
  number: number;
  facts: Array<{
    multiplier: number;
    result: number;
    difficulty: string;
  }>;
}

interface TableProgress {
  tableNumber: number;
  masteryLevel: string;
  starsEarned: number;
  averageScore: number;
}

const LearnTables: React.FC = () => {
  const { settings } = useAccessibility();

  const [tables, setTables] = useState<MultiplicationTable[]>([]);
  const [selectedTable, setSelectedTable] = useState<number>(1);
  const [currentFact, setCurrentFact] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [userAnswer, setUserAnswer] = useState<string>("");
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [progress, setProgress] = useState<TableProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState<boolean>(false);

  useEffect(() => {
    loadTables();
    loadProgress();
  }, []);

  const loadTables = async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/tables");
      setTables(response.data.tables);
    } catch (error) {
      console.error("Error loading tables:", error);
      setError("Failed to load multiplication tables");
    } finally {
      setLoading(false);
    }
  };

  const loadProgress = async () => {
    try {
      const response = await api.get("/api/progress");
      setProgress(response.data.tables || []);
    } catch (error) {
      console.error("Error loading progress:", error);
    }
  };

  const getCurrentTable = () => {
    return tables.find((table) => table.number === selectedTable);
  };

  const getCurrentFact = () => {
    const table = getCurrentTable();
    return table?.facts[currentFact];
  };

  const getTableProgress = (tableNumber: number) => {
    return progress.find((p) => p.tableNumber === tableNumber);
  };

  const handleTableSelect = (tableNumber: number) => {
    setSelectedTable(tableNumber);
    setCurrentFact(0);
    setShowAnswer(false);
    setUserAnswer("");
    setIsCorrect(null);
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNextFact = () => {
    const table = getCurrentTable();
    if (table && currentFact < table.facts.length - 1) {
      setCurrentFact(currentFact + 1);
      setShowAnswer(false);
      setUserAnswer("");
      setIsCorrect(null);
    }
  };

  const handlePreviousFact = () => {
    if (currentFact > 0) {
      setCurrentFact(currentFact - 1);
      setShowAnswer(false);
      setUserAnswer("");
      setIsCorrect(null);
    }
  };

  const handleShowAnswer = () => {
    setShowAnswer(true);
    const fact = getCurrentFact();
    if (fact) {
    }
  };

  const handleAnswerSubmit = () => {
    const fact = getCurrentFact();
    if (fact && userAnswer.trim()) {
      const userAnswerNum = parseInt(userAnswer.trim());
      const correct = userAnswerNum === fact.result;
      setIsCorrect(correct);

      if (correct) {
        setScore(score + 1);
      } else {
      }
    }
  };

  const handleReset = () => {
    setCurrentFact(0);
    setShowAnswer(false);
    setUserAnswer("");
    setIsCorrect(null);
    setScore(0);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "text-green-600 bg-green-100";
      case "medium":
        return "text-yellow-600 bg-yellow-100";
      case "hard":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getMasteryColor = (masteryLevel: string) => {
    switch (masteryLevel) {
      case "mastered":
        return "text-green-600";
      case "practicing":
        return "text-yellow-600";
      case "learning":
        return "text-blue-600";
      default:
        return "text-gray-400";
    }
  };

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
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600">{typeof error === 'string' ? error : (error as any)?.message || 'An error occurred'}</p>
        </div>
      </div>
    );
  }

  const currentTable = getCurrentTable();
  const currentFactData = getCurrentFact();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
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
            Learn Multiplication Tables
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
            Interactive learning with audio feedback
          </p>
        </div>

        {/* Multiplication Grid Toggle */}
        <div className="mb-6 flex justify-center">
          <button
            onClick={() => setShowGrid(!showGrid)}
            className="btn-secondary"
          >
            {showGrid ? "Hide" : "Show"} Multiplication Grid
          </button>
        </div>

        {/* 12x12 Multiplication Grid */}
        {showGrid && (
          <div className="mb-8 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
              12×12 Multiplication Grid
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="p-2 border-2 border-gray-300 bg-gray-100 font-bold text-center">×</th>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
                      <th
                        key={num}
                        className={`p-2 border-2 border-gray-300 bg-gray-100 font-bold text-center ${
                          settings.fontSize === "large"
                            ? "text-lg"
                            : settings.fontSize === "small"
                            ? "text-xs"
                            : ""
                        }`}
                      >
                        {num}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 12 }, (_, row) => row + 1).map((rowNum) => (
                    <tr key={rowNum}>
                      <th className="p-2 border-2 border-gray-300 bg-gray-100 font-bold text-center">
                        {rowNum}
                      </th>
                      {Array.from({ length: 12 }, (_, col) => col + 1).map((colNum) => (
                        <td
                          key={`${rowNum}-${colNum}`}
                          onClick={() => {
                            handleTableSelect(rowNum);
                            setShowGrid(false);
                          }}
                          className={`p-2 border-2 border-gray-300 text-center cursor-pointer transition-all hover:bg-blue-100 ${
                            rowNum === selectedTable
                              ? "bg-blue-200 font-bold"
                              : ""
                          } ${
                            settings.fontSize === "large"
                              ? "text-lg"
                              : settings.fontSize === "small"
                              ? "text-xs"
                              : ""
                          }`}
                        >
                          {rowNum * colNum}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Table Selection */}
          <div className="lg:col-span-1">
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
                Choose a Table
              </h2>
              <div className="grid grid-cols-3 gap-3">
                {Array.from({ length: 12 }, (_, i) => i + 1).map(
                  (tableNumber) => {
                    const tableProgress = getTableProgress(tableNumber);
                    return (
                      <button
                        key={tableNumber}
                        onClick={() => handleTableSelect(tableNumber)}
                        className={`p-4 rounded-lg font-bold text-lg transition-all duration-300 ${
                          selectedTable === tableNumber
                            ? "bg-blue-500 text-white shadow-lg transform scale-105"
                            : "bg-white text-gray-700 hover:bg-blue-50 hover:shadow-md"
                        } ${
                          settings.fontSize === "large"
                            ? "text-xl p-6"
                            : settings.fontSize === "small"
                            ? "text-base p-3"
                            : ""
                        }`}
                      >
                        <div className="flex flex-col items-center">
                          <span>{tableNumber}</span>
                          {tableProgress && (
                            <div className="flex items-center mt-1">
                              <Star
                                className={`w-4 h-4 ${
                                  tableProgress.starsEarned > 0
                                    ? "text-yellow-400"
                                    : "text-gray-300"
                                }`}
                              />
                              <span className="ml-1 text-xs">
                                {tableProgress.starsEarned}
                              </span>
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          </div>

          {/* Learning Area */}
          <div className="lg:col-span-2">
            <div className="card">
              {currentTable && currentFactData ? (
                <>
                  {/* Progress Bar */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span
                        className={`text-sm font-medium text-gray-700 ${
                          settings.fontSize === "large"
                            ? "text-base"
                            : settings.fontSize === "small"
                            ? "text-xs"
                            : ""
                        }`}
                      >
                        Fact {currentFact + 1} of {currentTable.facts.length}
                      </span>
                      <span
                        className={`text-sm font-medium text-gray-700 ${
                          settings.fontSize === "large"
                            ? "text-base"
                            : settings.fontSize === "small"
                            ? "text-xs"
                            : ""
                        }`}
                      >
                        Score: {score}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${
                            ((currentFact + 1) / currentTable.facts.length) *
                            100
                          }%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Current Fact */}
                  <div className="text-center mb-8">
                    <div
                      className={`text-6xl font-bold text-gray-800 mb-4 ${
                        settings.fontSize === "large"
                          ? "text-8xl"
                          : settings.fontSize === "small"
                          ? "text-4xl"
                          : ""
                      }`}
                    >
                      {selectedTable} × {currentFactData.multiplier} = ?
                    </div>

                    <div className="flex justify-center mb-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(
                          currentFactData.difficulty
                        )} ${
                          settings.fontSize === "large"
                            ? "text-base px-4 py-2"
                            : settings.fontSize === "small"
                            ? "text-xs px-2 py-1"
                            : ""
                        }`}
                      >
                        {currentFactData.difficulty}
                      </span>
                    </div>

                    {/* Answer Input */}
                    <div className="max-w-xs mx-auto mb-6">
                      <input
                        type="number"
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            handleAnswerSubmit();
                          }
                        }}
                        className={`input-field text-center text-2xl ${
                          settings.fontSize === "large"
                            ? "text-3xl py-4"
                            : settings.fontSize === "small"
                            ? "text-xl py-2"
                            : ""
                        } ${
                          isCorrect === true
                            ? "border-green-500 bg-green-50"
                            : isCorrect === false
                            ? "border-red-500 bg-red-50"
                            : ""
                        }`}
                        placeholder="?"
                        disabled={showAnswer}
                      />
                    </div>

                    {/* Answer Display */}
                    {showAnswer && (
                      <div
                        className={`text-4xl font-bold text-blue-600 mb-4 ${
                          settings.fontSize === "large"
                            ? "text-5xl"
                            : settings.fontSize === "small"
                            ? "text-3xl"
                            : ""
                        }`}
                      >
                        {currentFactData.result}
                      </div>
                    )}

                    {/* Result Feedback */}
                    {isCorrect !== null && (
                      <div className="flex justify-center mb-4">
                        {isCorrect ? (
                          <CheckCircle className="w-8 h-8 text-green-500" />
                        ) : (
                          <XCircle className="w-8 h-8 text-red-500" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Controls */}
                  <div className="flex flex-wrap justify-center gap-4">
                    <button
                      onClick={handlePreviousFact}
                      disabled={currentFact === 0}
                      className="btn-secondary flex items-center"
                    >
                      <ArrowLeft className="w-5 h-5 mr-2" />
                      Previous
                    </button>

                    <button
                      onClick={handleShowAnswer}
                      disabled={showAnswer}
                      className="btn-warning flex items-center"
                    >
                      {/* icon removed */}
                      Show Answer
                    </button>

                    <button
                      onClick={handleAnswerSubmit}
                      disabled={!userAnswer.trim() || showAnswer}
                      className="btn-success flex items-center"
                    >
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Check Answer
                    </button>

                    <button
                      onClick={handleNextFact}
                      disabled={currentFact === currentTable.facts.length - 1}
                      className="btn-primary flex items-center"
                    >
                      Next
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </button>

                    <button
                      onClick={handleReset}
                      className="btn-secondary flex items-center"
                    >
                      <RotateCcw className="w-5 h-5 mr-2" />
                      Reset
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📚</div>
                  <h3
                    className={`text-2xl font-bold text-gray-800 mb-2 ${
                      settings.fontSize === "large"
                        ? "text-3xl"
                        : settings.fontSize === "small"
                        ? "text-xl"
                        : ""
                    }`}
                  >
                    Select a table to start learning
                  </h3>
                  <p
                    className={`text-gray-600 ${
                      settings.fontSize === "large"
                        ? "text-lg"
                        : settings.fontSize === "small"
                        ? "text-sm"
                        : ""
                    }`}
                  >
                    Choose any multiplication table from 1 to 12
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearnTables;
