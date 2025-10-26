import React, { useState, useEffect } from "react";
import { useAccessibility } from "../contexts/AccessibilityContext";
import { useAuth } from "../contexts/AuthContext";
import api from "../utils/axiosConfig";
import { Eye, Type, User, Save, RotateCcw } from "lucide-react";

const Settings: React.FC = () => {
  const { settings, updateSettings } = useAccessibility();
  const { user } = useAuth();

  const [localSettings, setLocalSettings] = useState({
    highContrast: settings.highContrast,
    fontSize: settings.fontSize,
  });
  const [profileSettings, setProfileSettings] = useState({
    username: user?.username || "",
    email: user?.email || "",
    favoriteColor: user?.profile?.favoriteColor || "#4F46E5",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleAccessibilityChange = (key: string, value: any) => {
    setLocalSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleProfileChange = (key: string, value: string) => {
    setProfileSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleVolumeChange = (newVolume: number) => {
    // Volume control removed
  };

  const saveAccessibilitySettings = async () => {
    try {
      setLoading(true);
      await updateSettings(localSettings);
      setMessage({ type: "success", text: "Accessibility settings saved!" });
    } catch (error) {
      setMessage({
        type: "error",
        text: "Failed to save accessibility settings",
      });
    } finally {
      setLoading(false);
    }
  };

  const saveProfileSettings = async () => {
    try {
      setLoading(true);
      await api.put("/api/users/profile", {
        username: profileSettings.username,
        email: profileSettings.email,
        profile: {
          ...user?.profile,
          favoriteColor: profileSettings.favoriteColor,
        },
      });
      setMessage({ type: "success", text: "Profile settings saved!" });
    } catch (error) {
      setMessage({ type: "error", text: "Failed to save profile settings" });
    } finally {
      setLoading(false);
    }
  };

  const resetToDefaults = () => {
    setLocalSettings({
      highContrast: false,
      fontSize: "medium",
    });
  };

  const testAudio = () => {
    // Audio testing removed
  };

  const testTTS = () => {
    // TTS testing removed
  };

  const colorOptions = [
    { name: "Blue", value: "#4F46E5" },
    { name: "Green", value: "#10B981" },
    { name: "Purple", value: "#8B5CF6" },
    { name: "Pink", value: "#EC4899" },
    { name: "Orange", value: "#F59E0B" },
    { name: "Red", value: "#EF4444" },
  ];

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
            Settings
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
            Customize your learning experience
          </p>
        </div>

        {/* Message */}
        {message && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              message.type === "success"
                ? "bg-green-50 border border-green-200 text-green-800"
                : "bg-red-50 border border-red-200 text-red-800"
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Accessibility Settings */}
          <div className="card">
            <h2
              className={`text-2xl font-bold text-gray-800 mb-6 flex items-center ${
                settings.fontSize === "large"
                  ? "text-3xl"
                  : settings.fontSize === "small"
                  ? "text-xl"
                  : ""
              }`}
            >
              <Eye className="w-6 h-6 mr-2" />
              Accessibility
            </h2>

            <div className="space-y-6">
              {/* High Contrast Mode */}
              <div className="flex items-center justify-between">
                <div>
                  <label
                    className={`block text-sm font-medium text-gray-700 ${
                      settings.fontSize === "large"
                        ? "text-base"
                        : settings.fontSize === "small"
                        ? "text-xs"
                        : ""
                    }`}
                  >
                    High Contrast Mode
                  </label>
                  <p className="text-gray-500 text-sm">
                    Improves visibility for better readability
                  </p>
                </div>
                <button
                  onClick={() =>
                    handleAccessibilityChange(
                      "highContrast",
                      !localSettings.highContrast
                    )
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    localSettings.highContrast ? "bg-blue-600" : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      localSettings.highContrast
                        ? "translate-x-6"
                        : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Font Size */}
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
                  Font Size
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["small", "medium", "large"] as const).map((size) => (
                    <button
                      key={size}
                      onClick={() =>
                        handleAccessibilityChange("fontSize", size)
                      }
                      className={`p-3 rounded-lg border-2 transition-all ${
                        localSettings.fontSize === size
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                      } ${
                        settings.fontSize === "large"
                          ? "text-lg p-4"
                          : settings.fontSize === "small"
                          ? "text-sm p-2"
                          : ""
                      }`}
                    >
                      <Type className="w-5 h-5 mx-auto mb-1" />
                      {size.charAt(0).toUpperCase() + size.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Save Button */}
              <button
                onClick={saveAccessibilitySettings}
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center"
              >
                <Save className="w-5 h-5 mr-2" />
                Save Accessibility Settings
              </button>
            </div>
          </div>

          {/* Profile Settings */}
          <div className="card">
            <h2
              className={`text-2xl font-bold text-gray-800 mb-6 flex items-center ${
                settings.fontSize === "large"
                  ? "text-3xl"
                  : settings.fontSize === "small"
                  ? "text-xl"
                  : ""
              }`}
            >
              <User className="w-6 h-6 mr-2" />
              Profile
            </h2>

            <div className="space-y-6">
              {/* Username */}
              <div>
                <label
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
                <input
                  type="text"
                  value={profileSettings.username}
                  onChange={(e) =>
                    handleProfileChange("username", e.target.value)
                  }
                  className={`input-field ${
                    settings.fontSize === "large"
                      ? "text-lg py-4"
                      : settings.fontSize === "small"
                      ? "text-sm py-2"
                      : ""
                  }`}
                />
              </div>

              {/* Email */}
              <div>
                <label
                  className={`block text-sm font-medium text-gray-700 mb-2 ${
                    settings.fontSize === "large"
                      ? "text-base"
                      : settings.fontSize === "small"
                      ? "text-xs"
                      : ""
                  }`}
                >
                  Email
                </label>
                <input
                  type="email"
                  value={profileSettings.email}
                  onChange={(e) => handleProfileChange("email", e.target.value)}
                  className={`input-field ${
                    settings.fontSize === "large"
                      ? "text-lg py-4"
                      : settings.fontSize === "small"
                      ? "text-sm py-2"
                      : ""
                  }`}
                />
              </div>

              {/* Favorite Color */}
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
                  Favorite Color
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {colorOptions.map((color) => (
                    <button
                      key={color.value}
                      onClick={() =>
                        handleProfileChange("favoriteColor", color.value)
                      }
                      className={`p-4 rounded-lg border-2 transition-all ${
                        profileSettings.favoriteColor === color.value
                          ? "border-gray-800 ring-2 ring-gray-300"
                          : "border-gray-200 hover:border-gray-300"
                      } ${
                        settings.fontSize === "large"
                          ? "p-6"
                          : settings.fontSize === "small"
                          ? "p-3"
                          : ""
                      }`}
                      style={{ backgroundColor: color.value }}
                    >
                      <div className="text-white font-medium text-sm">
                        {color.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Save Button */}
              <button
                onClick={saveProfileSettings}
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center"
              >
                <Save className="w-5 h-5 mr-2" />
                Save Profile Settings
              </button>
            </div>
          </div>
        </div>

        {/* Reset Button */}
        <div className="text-center mt-8">
          <button
            onClick={resetToDefaults}
            className="btn-secondary flex items-center mx-auto"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Reset to Defaults
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
