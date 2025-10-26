import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useAccessibility } from "../contexts/AccessibilityContext";
import {
  Play,
  Star,
  Award,
  BookOpen,
  Target,
  BarChart3,
  Users,
} from "lucide-react";

const Home: React.FC = () => {
  const { user } = useAuth();
  const { settings } = useAccessibility();

  const handleButtonClick = (text: string) => {
    // Audio features removed
  };

  const features = [
    {
      icon: BookOpen,
      title: "Learn Tables",
      description: "Interactive multiplication tables with audio feedback",
      color: "from-blue-500 to-blue-600",
      path: "/learn",
    },
    {
      icon: Target,
      title: "Practice Quizzes",
      description: "Multiple choice and drag-and-drop exercises",
      color: "from-green-500 to-green-600",
      path: "/practice",
    },
    {
      icon: BarChart3,
      title: "Track Progress",
      description: "Visual charts showing your learning journey",
      color: "from-purple-500 to-purple-600",
      path: "/progress",
    },
    {
      icon: Users,
      title: "Parent Dashboard",
      description: "Monitor your child's progress and achievements",
      color: "from-orange-500 to-orange-600",
      path: "/dashboard",
    },
  ];

  const benefits = [
    {
      icon: Star,
      title: "Gamified Learning",
      description: "Earn stars, badges, and unlock new themes as you progress",
    },
    {
      icon: Award,
      title: "Accessibility First",
      description:
        "Designed with autism-friendly features like high contrast and audio options",
    },
    {
      icon: Play,
      title: "Engaging Activities",
      description:
        "Interactive exercises that make learning multiplication fun and memorable",
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="text-center py-16 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Mascot */}
          <div className="mb-8">
            <div className="mascot gentle-float inline-block">
              <div className="w-32 h-32 mx-auto bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center shadow-2xl">
                <span className="text-6xl">🦉</span>
              </div>
            </div>
          </div>

          {/* Welcome Message */}
          <h1
            className={`text-5xl md:text-6xl font-bold text-gray-800 mb-6 ${
              settings.fontSize === "large"
                ? "text-6xl md:text-7xl"
                : settings.fontSize === "small"
                ? "text-4xl md:text-5xl"
                : ""
            }`}
          >
            Welcome to{" "}
            <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              MathMasters
            </span>
          </h1>

          <p
            className={`text-xl md:text-2xl text-gray-600 mb-8 max-w-2xl mx-auto ${
              settings.fontSize === "large"
                ? "text-2xl md:text-3xl"
                : settings.fontSize === "small"
                ? "text-lg md:text-xl"
                : ""
            }`}
          >
            Your fun and accessible way to master multiplication tables!
            Designed especially for young learners with autism.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {user ? (
              <>
                <Link
                  to="/learn"
                  className="btn-primary text-lg px-8 py-4"
                  onClick={() =>
                    handleButtonClick("Start learning multiplication tables")
                  }
                >
                  <BookOpen className="w-6 h-6 mr-2" />
                  Start Learning
                </Link>
                <Link
                  to="/practice"
                  className="btn-secondary text-lg px-8 py-4"
                  onClick={() => handleButtonClick("Practice with fun quizzes")}
                >
                  <Target className="w-6 h-6 mr-2" />
                  Take a Quiz
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="btn-primary text-lg px-8 py-4"
                  onClick={() =>
                    handleButtonClick("Create your account to start learning")
                  }
                >
                  Get Started
                </Link>
                <Link
                  to="/login"
                  className="btn-secondary text-lg px-8 py-4"
                  onClick={() => handleButtonClick("Sign in to your account")}
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2
            className={`text-3xl md:text-4xl font-bold text-center text-gray-800 mb-12 ${
              settings.fontSize === "large"
                ? "text-4xl md:text-5xl"
                : settings.fontSize === "small"
                ? "text-2xl md:text-3xl"
                : ""
            }`}
          >
            How It Works
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="card-interactive text-center group"
                  onClick={() => handleButtonClick(feature.title)}
                >
                  <div
                    className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r ${feature.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                  >
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3
                    className={`text-xl font-semibold text-gray-800 mb-2 ${
                      settings.fontSize === "large"
                        ? "text-2xl"
                        : settings.fontSize === "small"
                        ? "text-lg"
                        : ""
                    }`}
                  >
                    {feature.title}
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
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 px-4 bg-gradient-to-br from-blue-50 to-green-50">
        <div className="max-w-6xl mx-auto">
          <h2
            className={`text-3xl md:text-4xl font-bold text-center text-gray-800 mb-12 ${
              settings.fontSize === "large"
                ? "text-4xl md:text-5xl"
                : settings.fontSize === "small"
                ? "text-2xl md:text-3xl"
                : ""
            }`}
          >
            Why Choose MathMasters?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-20 h-20 mx-auto mb-6 bg-white rounded-full shadow-lg flex items-center justify-center">
                    <Icon className="w-10 h-10 text-blue-600" />
                  </div>
                  <h3
                    className={`text-xl font-semibold text-gray-800 mb-4 ${
                      settings.fontSize === "large"
                        ? "text-2xl"
                        : settings.fontSize === "small"
                        ? "text-lg"
                        : ""
                    }`}
                  >
                    {benefit.title}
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
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h2
            className={`text-3xl md:text-4xl font-bold text-gray-800 mb-6 ${
              settings.fontSize === "large"
                ? "text-4xl md:text-5xl"
                : settings.fontSize === "small"
                ? "text-2xl md:text-3xl"
                : ""
            }`}
          >
            Ready to Start Your Math Journey?
          </h2>
          <p
            className={`text-xl text-gray-600 mb-8 ${
              settings.fontSize === "large"
                ? "text-2xl"
                : settings.fontSize === "small"
                ? "text-lg"
                : ""
            }`}
          >
            Join thousands of learners who have mastered multiplication with
            MathMasters!
          </p>

          {!user && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="btn-primary text-lg px-8 py-4"
                onClick={() =>
                  handleButtonClick("Create your free account now")
                }
              >
                Get Started Free
              </Link>
              <Link
                to="/learn"
                className="btn-secondary text-lg px-8 py-4"
                onClick={() => handleButtonClick("Try without an account")}
              >
                Try Demo
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
