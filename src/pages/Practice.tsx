import React, { useState, useEffect } from "react";
import { useAccessibility } from "../contexts/AccessibilityContext";
import api from "../utils/axiosConfig";
import {
  Play,
  RotateCcw,
  Star,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Target,
  Trophy,
  RefreshCw,
} from "lucide-react";

interface QuizQuestion {
  question: string;
  correctAnswer: number;
  options?: number[];
  difficulty: string;
}

interface QuizResult {
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  starsEarned: number;
  timeSpent: number;
}

const Practice: React.FC = () => {
  const { settings } = useAccessibility();

  const [selectedTable, setSelectedTable] = useState<number>(1);
  const [quizType, setQuizType] = useState<"multiple_choice" | "fill_blank">(
    "multiple_choice"
  );
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">(
    "easy"
  );
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>([]);
  const [timeSpent, setTimeSpent] = useState<number>(0);
  const [quizStarted, setQuizStarted] = useState<boolean>(false);
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (quizStarted && !quizCompleted) {
      interval = setInterval(() => {
        setTimeSpent((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [quizStarted, quizCompleted]);

  const generateQuiz = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/api/quiz/generate", {
        params: {
          tableNumber: selectedTable,
          difficulty,
          count: questionCount,
          quizType,
        },
      });

      setQuestions(response.data.questions);
      setUserAnswers(new Array(response.data.questions.length).fill(null));
      setCurrentQuestion(0);
      setTimeSpent(0);
      setQuizStarted(true);
      setQuizCompleted(false);
      setQuizResult(null);
    } catch (error) {
      console.error("Error generating quiz:", error);
      setError("Failed to generate quiz. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (answer: number) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestion] = answer;
    setUserAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const submitQuiz = async () => {
    try {
      setLoading(true);

      const processedQuestions = questions.map((q, index) => ({
        question: q.question,
        correctAnswer: q.correctAnswer,
        userAnswer: userAnswers[index] || 0,
        isCorrect: userAnswers[index] === q.correctAnswer,
        timeSpent: Math.floor(timeSpent / questions.length), // Rough estimate per question
        hintsUsed: 0,
      }));

      // Calculate quiz results
      const correctAnswers = userAnswers.filter(
        (answer, index) => answer === questions[index].correctAnswer
      ).length;
      const totalQuestions = questions.length;
      const score = Math.round((correctAnswers / totalQuestions) * 100);

      const response = await api.post("/api/quiz/submit", {
        tableNumber: selectedTable,
        quizType,
        questions: processedQuestions,
        score,
        totalQuestions,
        correctAnswers,
        totalTimeSpent: timeSpent,
        difficulty,
      });

      const result = response.data.quizResult;
      setQuizResult({
        score: result.score,
        correctAnswers: result.correctAnswers,
        totalQuestions: result.totalQuestions,
        starsEarned: result.starsEarned,
        timeSpent: result.timeSpent,
      });

      setQuizCompleted(true);
    } catch (error) {
      console.error("Error submitting quiz:", error);
      setError("Failed to submit quiz. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetQuiz = () => {
    setQuestions([]);
    setUserAnswers([]);
    setCurrentQuestion(0);
    setTimeSpent(0);
    setQuizStarted(false);
    setQuizCompleted(false);
    setQuizResult(null);
    setError(null);
  };

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 70) return "text-yellow-600";
    if (score >= 50) return "text-orange-600";
    return "text-red-600";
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

  if (loading && !quizStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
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
            Practice Quizzes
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
            Test your multiplication skills with interactive quizzes
          </p>
        </div>

        {!quizStarted ? (
          /* Quiz Setup */
          <div className="card max-w-2xl mx-auto">
            <h2
              className={`text-2xl font-bold text-gray-800 mb-6 ${
                settings.fontSize === "large"
                  ? "text-3xl"
                  : settings.fontSize === "small"
                  ? "text-xl"
                  : ""
              }`}
            >
              Quiz Settings
            </h2>

            <div className="space-y-6">
              {/* Table Selection */}
              <div>
                <label
                  className={`block text-sm font-medium text-gray-700 mb-3 ${
                    settings.fontSize === "large"
                      ? "text-base"
                      : settings.fontSize === "small"
                      ? "text-xs"
                      : ""
                  }`}
                >
                  Multiplication Table
                </label>
                <select
                  value={selectedTable}
                  onChange={(e) => setSelectedTable(Number(e.target.value))}
                  className={`input-field ${
                    settings.fontSize === "large"
                      ? "text-lg py-4"
                      : settings.fontSize === "small"
                      ? "text-sm py-2"
                      : ""
                  }`}
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(
                    (tableNumber) => (
                      <option key={tableNumber} value={tableNumber}>
                        Table {tableNumber}
                      </option>
                    )
                  )}
                </select>
              </div>

              {/* Quiz Type */}
              <div>
                <label
                  className={`block text-sm font-medium text-gray-700 mb-3 ${
                    settings.fontSize === "large"
                      ? "text-base"
                      : settings.fontSize === "small"
                      ? "text-xs"
                      : ""
                  }`}
                >
                  Quiz Type
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setQuizType("multiple_choice")}
                    className={`p-4 rounded-lg border-2 transition-all duration-300 ${
                      quizType === "multiple_choice"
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
                    <Target className="w-6 h-6 mx-auto mb-2" />
                    Multiple Choice
                  </button>
                  <button
                    onClick={() => setQuizType("fill_blank")}
                    className={`p-4 rounded-lg border-2 transition-all duration-300 ${
                      quizType === "fill_blank"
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
                    <CheckCircle className="w-6 h-6 mx-auto mb-2" />
                    Fill in the Blank
                  </button>
                </div>
              </div>

              {/* Difficulty */}
              <div>
                <label
                  className={`block text-sm font-medium text-gray-700 mb-3 ${
                    settings.fontSize === "large"
                      ? "text-base"
                      : settings.fontSize === "small"
                      ? "text-xs"
                      : ""
                  }`}
                >
                  Difficulty Level
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {(["easy", "medium", "hard"] as const).map((diff) => (
                    <button
                      key={diff}
                      onClick={() => setDifficulty(diff)}
                      className={`p-4 rounded-lg border-2 transition-all duration-300 ${
                        difficulty === diff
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
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(
                          diff
                        )}`}
                      >
                        {diff.charAt(0).toUpperCase() + diff.slice(1)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Question Count */}
              <div>
                <label
                  className={`block text-sm font-medium text-gray-700 mb-3 ${
                    settings.fontSize === "large"
                      ? "text-base"
                      : settings.fontSize === "small"
                      ? "text-xs"
                      : ""
                  }`}
                >
                  Number of Questions
                </label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className={`input-field ${
                    settings.fontSize === "large"
                      ? "text-lg py-4"
                      : settings.fontSize === "small"
                      ? "text-sm py-2"
                      : ""
                  }`}
                >
                  <option value={5}>5 Questions</option>
                  <option value={10}>10 Questions</option>
                  <option value={15}>15 Questions</option>
                  <option value={20}>20 Questions</option>
                </select>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm text-red-600" role="alert">
                    {typeof error === 'string' ? error : (error as any)?.message || 'An error occurred'}
                  </p>
                </div>
              )}

              {/* Start Quiz Button */}
              <button
                onClick={generateQuiz}
                disabled={loading}
                className={`btn-primary w-full ${
                  settings.fontSize === "large"
                    ? "text-lg py-4"
                    : settings.fontSize === "small"
                    ? "text-sm py-2"
                    : ""
                }`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Generating Quiz...
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <Play className="w-5 h-5 mr-2" />
                    Start Quiz
                  </div>
                )}
              </button>
            </div>
          </div>
        ) : quizCompleted ? (
          /* Quiz Results */
          <div className="card max-w-2xl mx-auto text-center">
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2
              className={`text-3xl font-bold text-gray-800 mb-4 ${
                settings.fontSize === "large"
                  ? "text-4xl"
                  : settings.fontSize === "small"
                  ? "text-2xl"
                  : ""
              }`}
            >
              Quiz Complete!
            </h2>

            {quizResult && (
              <div className="space-y-4 mb-8">
                <div
                  className={`text-6xl font-bold ${getScoreColor(
                    quizResult.score
                  )}`}
                >
                  {quizResult.score}%
                </div>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {quizResult.correctAnswers}/{quizResult.totalQuestions}
                    </div>
                    <div className="text-sm text-blue-600">Correct Answers</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {formatTime(quizResult.timeSpent)}
                    </div>
                    <div className="text-sm text-green-600">Time Spent</div>
                  </div>
                </div>
                <div className="flex justify-center items-center">
                  <Star className="w-6 h-6 text-yellow-400 mr-2" />
                  <span className="text-xl font-bold text-gray-800">
                    Earned {quizResult.starsEarned} stars!
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={resetQuiz}
                className="btn-secondary flex items-center justify-center"
              >
                <RefreshCw className="w-5 h-5 mr-2" />
                New Quiz
              </button>
              <button
                onClick={() => {
                  setQuizStarted(false);
                  setQuizCompleted(false);
                  setQuizResult(null);
                }}
                className="btn-primary flex items-center justify-center"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Change Settings
              </button>
            </div>
          </div>
        ) : (
          /* Quiz Questions */
          <div className="card max-w-3xl mx-auto">
            {questions.length > 0 && (
              <>
                {/* Quiz Header */}
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center text-gray-600">
                      <Clock className="w-5 h-5 mr-2" />
                      <span className="font-medium">
                        {formatTime(timeSpent)}
                      </span>
                    </div>
                    <div className="text-gray-600">
                      Question {currentQuestion + 1} of {questions.length}
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(
                        questions[currentQuestion]?.difficulty
                      )}`}
                    >
                      {questions[currentQuestion]?.difficulty}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="progress-bar mb-8">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${
                        ((currentQuestion + 1) / questions.length) * 100
                      }%`,
                    }}
                  />
                </div>

                {/* Question */}
                <div className="text-center mb-8">
                  <div
                    className={`text-4xl font-bold text-gray-800 mb-6 ${
                      settings.fontSize === "large"
                        ? "text-5xl"
                        : settings.fontSize === "small"
                        ? "text-3xl"
                        : ""
                    }`}
                  >
                    {questions[currentQuestion]?.question}
                  </div>

                  {/* Answer Options */}
                  {quizType === "multiple_choice" &&
                  questions[currentQuestion]?.options ? (
                    <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                      {questions[currentQuestion]?.options?.map(
                        (option, index) => (
                          <button
                            key={index}
                            onClick={() => handleAnswerSelect(option)}
                            className={`p-4 rounded-lg border-2 transition-all duration-300 ${
                              userAnswers[currentQuestion] === option
                                ? "border-blue-500 bg-blue-50 text-blue-700"
                                : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                            } ${
                              settings.fontSize === "large"
                                ? "text-xl p-6"
                                : settings.fontSize === "small"
                                ? "text-lg p-3"
                                : ""
                            }`}
                          >
                            {option}
                          </button>
                        )
                      )}
                    </div>
                  ) : (
                    <div className="max-w-xs mx-auto">
                      <input
                        type="number"
                        value={userAnswers[currentQuestion] || ""}
                        onChange={(e) => {
                          const value = e.target.value
                            ? parseInt(e.target.value)
                            : null;
                          const newAnswers = [...userAnswers];
                          newAnswers[currentQuestion] = value;
                          setUserAnswers(newAnswers);
                        }}
                        className={`input-field text-center text-2xl ${
                          settings.fontSize === "large"
                            ? "text-3xl py-4"
                            : settings.fontSize === "small"
                            ? "text-xl py-2"
                            : ""
                        }`}
                        placeholder="?"
                      />
                    </div>
                  )}
                </div>

                {/* Navigation */}
                <div className="flex justify-between">
                  <button
                    onClick={handlePreviousQuestion}
                    disabled={currentQuestion === 0}
                    className="btn-secondary flex items-center"
                  >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Previous
                  </button>

                  <div className="flex space-x-4">
                    {currentQuestion === questions.length - 1 ? (
                      <button
                        onClick={submitQuiz}
                        disabled={
                          loading || userAnswers[currentQuestion] === null
                        }
                        className="btn-success flex items-center"
                      >
                        {loading ? (
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        ) : (
                          <CheckCircle className="w-5 h-5 mr-2" />
                        )}
                        Submit Quiz
                      </button>
                    ) : (
                      <button
                        onClick={handleNextQuestion}
                        className="btn-primary flex items-center"
                      >
                        Next
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Practice;
