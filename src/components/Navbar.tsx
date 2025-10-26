import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useAccessibility } from "../contexts/AccessibilityContext";
import {
  Menu,
  X,
  Settings,
  LogOut,
  User,
  Home,
  BookOpen,
  Target,
  BarChart3,
  Users,
} from "lucide-react";

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { settings } = useAccessibility();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleMenuClick = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleNavClick = (text: string) => {
    setIsMenuOpen(false);
  };

  const navItems = [
    { path: "/", label: "Home", icon: Home },
    ...(user
      ? [
          { path: "/learn", label: "Learn Tables", icon: BookOpen },
          { path: "/practice", label: "Practice", icon: Target },
          { path: "/progress", label: "Progress", icon: BarChart3 },
          { path: "/dashboard", label: "Dashboard", icon: Users },
        ]
      : []),
  ];

  return (
    <nav
      className={`bg-white shadow-lg border-b-2 border-blue-200 ${
        settings.highContrast ? "bg-black border-white" : ""
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center space-x-2 text-2xl font-bold text-blue-600 hover:text-blue-800 transition-colors duration-300"
            onClick={() => handleNavClick("Home")}
          >
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">×</span>
            </div>
            <span
              className={`${
                settings.fontSize === "large"
                  ? "text-3xl"
                  : settings.fontSize === "small"
                  ? "text-xl"
                  : "text-2xl"
              }`}
            >
              MathMasters
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300 ${
                    isActive
                      ? "bg-blue-100 text-blue-700 font-semibold"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  } ${settings.highContrast ? "border border-white" : ""}`}
                  onClick={() => handleNavClick(item.label)}
                >
                  <Icon className="w-5 h-5" />
                  <span
                    className={`${
                      settings.fontSize === "large"
                        ? "text-lg"
                        : settings.fontSize === "small"
                        ? "text-sm"
                        : "text-base"
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                {/* User Info */}
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <span
                    className={`text-gray-700 font-medium ${
                      settings.fontSize === "large"
                        ? "text-lg"
                        : settings.fontSize === "small"
                        ? "text-sm"
                        : "text-base"
                    }`}
                  >
                    {user.username}
                  </span>
                </div>

                {/* Settings */}
                <Link
                  to="/settings"
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-300"
                  onClick={() => handleNavClick("Settings")}
                >
                  <Settings className="w-5 h-5" />
                </Link>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-all duration-300"
                >
                  <LogOut className="w-5 h-5" />
                  <span
                    className={`${
                      settings.fontSize === "large"
                        ? "text-lg"
                        : settings.fontSize === "small"
                        ? "text-sm"
                        : "text-base"
                    }`}
                  >
                    Logout
                  </span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="px-4 py-2 text-gray-600 hover:text-blue-600 transition-colors duration-300"
                  onClick={() => handleNavClick("Login")}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn-primary"
                  onClick={() => handleNavClick("Register")}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={handleMenuClick}
            className="md:hidden p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-300"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="flex flex-col space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                      isActive
                        ? "bg-blue-100 text-blue-700 font-semibold"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                    onClick={() => handleNavClick(item.label)}
                  >
                    <Icon className="w-5 h-5" />
                    <span
                      className={`${
                        settings.fontSize === "large"
                          ? "text-lg"
                          : settings.fontSize === "small"
                          ? "text-sm"
                          : "text-base"
                      }`}
                    >
                      {item.label}
                    </span>
                  </Link>
                );
              })}

              {user && (
                <>
                  <Link
                    to="/settings"
                    className="flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-gray-100 hover:text-gray-900 rounded-lg transition-all duration-300"
                    onClick={() => handleNavClick("Settings")}
                  >
                    <Settings className="w-5 h-5" />
                    <span
                      className={`${
                        settings.fontSize === "large"
                          ? "text-lg"
                          : settings.fontSize === "small"
                          ? "text-sm"
                          : "text-base"
                      }`}
                    >
                      Settings
                    </span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 hover:text-red-800 rounded-lg transition-all duration-300 w-full text-left"
                  >
                    <LogOut className="w-5 h-5" />
                    <span
                      className={`${
                        settings.fontSize === "large"
                          ? "text-lg"
                          : settings.fontSize === "small"
                          ? "text-sm"
                          : "text-base"
                      }`}
                    >
                      Logout
                    </span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
