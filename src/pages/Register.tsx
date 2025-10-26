import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useAccessibility } from "../contexts/AccessibilityContext";
import { Eye, EyeOff, Mail, Lock, User, ArrowLeft } from "lucide-react";

const Register: React.FC = () => {
  const { register, loading, error } = useAuth();
  const { settings } = useAccessibility();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "child" as "child" | "parent" | "teacher",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    username?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear validation error when user starts typing
    if (validationErrors[name as keyof typeof validationErrors]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const validateForm = () => {
    const errors: {
      username?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    if (!formData.username) {
      errors.username = "Username is required";
    } else if (formData.username.length < 3) {
      errors.username = "Username must be at least 3 characters long";
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      errors.username =
        "Username can only contain letters, numbers, and underscores";
    }

    if (!formData.email) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      errors.password = "Password is required";
    } else if (formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters long";
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const userData = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      };

      await register(userData);
      navigate("/");
    } catch (error) {
      // Error handled by AuthContext, optionally handle more here
    }
  };

  const togglePasswordVisibility = (field: "password" | "confirmPassword") => {
    if (field === "password") {
      setShowPassword(!showPassword);
    } else {
      setShowConfirmPassword(!showConfirmPassword);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center mb-4">
            <span className="text-white font-bold text-2xl">×</span>
          </div>
          <h2
            className={`text-3xl font-bold text-gray-900 ${
              settings.fontSize === "large"
                ? "text-4xl"
                : settings.fontSize === "small"
                ? "text-2xl"
                : ""
            }`}
          >
            Create your account
          </h2>
          <p
            className={`mt-2 text-gray-600 ${
              settings.fontSize === "large"
                ? "text-lg"
                : settings.fontSize === "small"
                ? "text-sm"
                : ""
            }`}
          >
            Join MathMasters and start your learning journey!
          </p>
        </div>

        {/* Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Role Selection */}
            <div>
              <label
                htmlFor="role"
                className={`block text-sm font-medium text-gray-700 mb-2 ${
                  settings.fontSize === "large"
                    ? "text-base"
                    : settings.fontSize === "small"
                    ? "text-xs"
                    : ""
                }`}
              >
                I am a...
              </label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                className={`input-field ${
                  settings.fontSize === "large"
                    ? "text-lg py-4"
                    : settings.fontSize === "small"
                    ? "text-sm py-2"
                    : ""
                }`}
              >
                <option value="child">Child (Student)</option>
                <option value="parent">Parent</option>
                <option value="teacher">Teacher</option>
              </select>
            </div>

            {/* Username Field */}
            <div>
              <label
                htmlFor="username"
                className={`block text-sm font-medium text-gray-700 mb-2 ${
                  settings.fontSize === "large"
                    ? "text-base"
                    : settings.fontSize === "small"
                    ? "text-xs"
                    : ""
                }`}
              >
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={formData.username}
                  onChange={handleInputChange}
                  className={`input-field pl-10 ${
                    validationErrors.username
                      ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                      : ""
                  } ${
                    settings.fontSize === "large"
                      ? "text-lg py-4"
                      : settings.fontSize === "small"
                      ? "text-sm py-2"
                      : ""
                  }`}
                  placeholder="Choose a username"
                  aria-describedby={
                    validationErrors.username ? "username-error" : undefined
                  }
                />
              </div>
              {validationErrors.username && (
                <p
                  id="username-error"
                  className="mt-1 text-sm text-red-600"
                  role="alert"
                >
                  {validationErrors.username}
                </p>
              )}
            </div>

            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className={`block text-sm font-medium text-gray-700 mb-2 ${
                  settings.fontSize === "large"
                    ? "text-base"
                    : settings.fontSize === "small"
                    ? "text-xs"
                    : ""
                }`}
              >
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`input-field pl-10 ${
                    validationErrors.email
                      ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                      : ""
                  } ${
                    settings.fontSize === "large"
                      ? "text-lg py-4"
                      : settings.fontSize === "small"
                      ? "text-sm py-2"
                      : ""
                  }`}
                  placeholder="Enter your email"
                  aria-describedby={
                    validationErrors.email ? "email-error" : undefined
                  }
                />
              </div>
              {validationErrors.email && (
                <p
                  id="email-error"
                  className="mt-1 text-sm text-red-600"
                  role="alert"
                >
                  {validationErrors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="password"
                className={`block text-sm font-medium text-gray-700 mb-2 ${
                  settings.fontSize === "large"
                    ? "text-base"
                    : settings.fontSize === "small"
                    ? "text-xs"
                    : ""
                }`}
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`input-field pl-10 pr-10 ${
                    validationErrors.password
                      ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                      : ""
                  } ${
                    settings.fontSize === "large"
                      ? "text-lg py-4"
                      : settings.fontSize === "small"
                      ? "text-sm py-2"
                      : ""
                  }`}
                  placeholder="Create a password"
                  aria-describedby={
                    validationErrors.password ? "password-error" : undefined
                  }
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => togglePasswordVisibility("password")}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
              {validationErrors.password && (
                <p
                  id="password-error"
                  className="mt-1 text-sm text-red-600"
                  role="alert"
                >
                  {validationErrors.password}
                </p>
              )}
            </div>

            {/* Confirm Password Field */}
            <div>
              <label
                htmlFor="confirmPassword"
                className={`block text-sm font-medium text-gray-700 mb-2 ${
                  settings.fontSize === "large"
                    ? "text-base"
                    : settings.fontSize === "small"
                    ? "text-xs"
                    : ""
                }`}
              >
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className={`input-field pl-10 pr-10 ${
                    validationErrors.confirmPassword
                      ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                      : ""
                  } ${
                    settings.fontSize === "large"
                      ? "text-lg py-4"
                      : settings.fontSize === "small"
                      ? "text-sm py-2"
                      : ""
                  }`}
                  placeholder="Confirm your password"
                  aria-describedby={
                    validationErrors.confirmPassword
                      ? "confirmPassword-error"
                      : undefined
                  }
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => togglePasswordVisibility("confirmPassword")}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
              {validationErrors.confirmPassword && (
                <p
                  id="confirmPassword-error"
                  className="mt-1 text-sm text-red-600"
                  role="alert"
                >
                  {validationErrors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-600" role="alert">
                {typeof error === 'string' ? error : (error as any)?.message || 'An error occurred'}
              </p>
            </div>
          )}

          {/* Submit Button */}
          <div>
            <button
              type="submit"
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
                  Creating account...
                </div>
              ) : (
                "Create account"
              )}
            </button>
          </div>

          {/* Links */}
          <div className="text-center space-y-2">
            <p
              className={`text-gray-600 ${
                settings.fontSize === "large"
                  ? "text-base"
                  : settings.fontSize === "small"
                  ? "text-sm"
                  : ""
              }`}
            >
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200"
              >
                Sign in here
              </Link>
            </p>
            <Link
              to="/"
              className="inline-flex items-center text-gray-600 hover:text-gray-800 transition-colors duration-200"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to home
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
