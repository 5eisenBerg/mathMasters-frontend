import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useAccessibility } from "../contexts/AccessibilityContext";
import { Eye, EyeOff, Mail, Lock, ArrowLeft } from "lucide-react";

const Login: React.FC = () => {
  const { login, loading, error, user } = useAuth();
  const { settings } = useAccessibility();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    parentTeacherId: "", // For children to specify linked parent/teacher ID
    userRole: "", // To determine if parent/teacher ID is required
  });

  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    email?: string;
    password?: string;
    parentTeacherId?: string;
    userRole?: string;
  }>({});

  const from = location.state?.from?.pathname || "/";

  // Navigate when user is successfully logged in
  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear validation error when typing
    if (validationErrors[name as keyof typeof validationErrors]) {
      setValidationErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = () => {
    const errors: {
      email?: string;
      password?: string;
      parentTeacherId?: string;
      userRole?: string;
    } = {};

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

    if (!formData.userRole) {
      errors.userRole = "Please select your role";
    }

    // Require parent/teacher ID for child users
    if (formData.userRole === "child" && !formData.parentTeacherId) {
      errors.parentTeacherId = "Parent or teacher ID is required for child users";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    await login(formData.email, formData.password, formData.parentTeacherId);
    // Navigation will be handled by useEffect when user state changes
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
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
            Sign in to your account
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
            Welcome back! Please enter your details.
          </p>
        </div>

        {/* Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Role Selection */}
            <div>
              <label
                htmlFor="userRole"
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
                id="userRole"
                name="userRole"
                value={formData.userRole}
                onChange={handleInputChange}
                className={`input-field ${
                  validationErrors.userRole
                    ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                    : ""
                } ${
                  settings.fontSize === "large"
                    ? "text-lg py-4"
                    : settings.fontSize === "small"
                    ? "text-sm py-2"
                    : ""
                }`}
                aria-describedby={
                  validationErrors.userRole ? "role-error" : undefined
                }
              >
                <option value="">Select your role</option>
                <option value="child">Child (Student)</option>
                <option value="parent">Parent</option>
                <option value="teacher">Teacher</option>
              </select>
              {validationErrors.userRole && (
                <p
                  id="role-error"
                  className="mt-1 text-sm text-red-600"
                  role="alert"
                >
                  {validationErrors.userRole}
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
                  autoComplete="current-password"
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
                  placeholder="Enter your password"
                  aria-describedby={
                    validationErrors.password ? "password-error" : undefined
                  }
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={togglePasswordVisibility}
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

            {/* Parent/Teacher ID Field (only for children) */}
            {formData.userRole === "child" && (
              <div>
                <label
                  htmlFor="parentTeacherId"
                  className={`block text-sm font-medium text-gray-700 mb-2 ${
                    settings.fontSize === "large"
                      ? "text-base"
                      : settings.fontSize === "small"
                      ? "text-xs"
                      : ""
                  }`}
                >
                  Parent or Teacher ID *
                </label>
                <input
                  id="parentTeacherId"
                  name="parentTeacherId"
                  type="text"
                  required
                  value={formData.parentTeacherId}
                  onChange={handleInputChange}
                  className={`input-field ${
                    validationErrors.parentTeacherId
                      ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                      : ""
                  } ${
                    settings.fontSize === "large"
                      ? "text-lg py-4"
                      : settings.fontSize === "small"
                      ? "text-sm py-2"
                      : ""
                  }`}
                  placeholder="Enter parent or teacher ID (e.g., P123456 or T789012)"
                  aria-describedby={
                    validationErrors.parentTeacherId ? "ptid-error" : undefined
                  }
                />
                <p className="mt-1 text-xs text-gray-500">
                  Ask your parent or teacher for their unique ID
                </p>
                {validationErrors.parentTeacherId && (
                  <p
                    id="ptid-error"
                    className="mt-1 text-sm text-red-600"
                    role="alert"
                  >
                    {validationErrors.parentTeacherId}
                  </p>
                )}
              </div>
            )}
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
                  Signing in...
                </div>
              ) : (
                "Sign in"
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
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200"
              >
                Sign up here
              </Link>
            </p>
            <Link
              to="/"
              className="inline-flex items-center text-gray-600 hover:text-gray-800 transition-colors duration-200"
            >
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to home
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
