import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useAuth } from "./AuthContext";

interface AccessibilitySettings {
  highContrast: boolean;
  fontSize: "small" | "medium" | "large";
  reducedMotion: boolean;
}

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  updateSettings: (newSettings: Partial<AccessibilitySettings>) => void;
  applyAccessibilityStyles: () => void;
}

const AccessibilityContext = createContext<
  AccessibilityContextType | undefined
>(undefined);

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (context === undefined) {
    throw new Error(
      "useAccessibility must be used within an AccessibilityProvider"
    );
  }
  return context;
};

interface AccessibilityProviderProps {
  children: ReactNode;
}

export const AccessibilityProvider: React.FC<AccessibilityProviderProps> = ({
  children,
}) => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<AccessibilitySettings>({
    highContrast: false,
    fontSize: "medium",
    reducedMotion: false,
  });

  // Load settings from user profile or localStorage
  useEffect(() => {
    if (user?.profile?.accessibility) {
      setSettings({
        highContrast: user.profile.accessibility.highContrast,
        fontSize: user.profile.accessibility.fontSize,
        reducedMotion: false, // This is typically a system preference
      });
    } else {
      // Load from localStorage if no user settings
      const savedSettings = localStorage.getItem("accessibilitySettings");
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
    }
  }, [user]);

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSettings((prev) => ({
      ...prev,
      reducedMotion: mediaQuery.matches,
    }));

    const handleChange = (e: MediaQueryListEvent) => {
      setSettings((prev) => ({
        ...prev,
        reducedMotion: e.matches,
      }));
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Apply accessibility styles to document
  useEffect(() => {
    applyAccessibilityStyles();
  }, [settings]);

  const updateSettings = async (
    newSettings: Partial<AccessibilitySettings>
  ) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);

    // Save to localStorage
    localStorage.setItem(
      "accessibilitySettings",
      JSON.stringify(updatedSettings)
    );

    // Update user profile in backend if user is logged in
    if (user) {
      try {
        const response = await fetch("/api/users/profile", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            profile: {
              ...user.profile,
              accessibility: {
                highContrast: updatedSettings.highContrast,
                fontSize: updatedSettings.fontSize,
              },
            },
          }),
        });

        if (!response.ok) {
          console.error("Failed to update user accessibility settings");
        }
      } catch (error) {
        console.error("Error updating accessibility settings:", error);
      }
    }
  };

  const applyAccessibilityStyles = () => {
    const root = document.documentElement;

    // Apply high contrast mode
    if (settings.highContrast) {
      root.classList.add("high-contrast");
    } else {
      root.classList.remove("high-contrast");
    }

    // Apply font size
    root.classList.remove("text-small", "text-medium", "text-large");
    root.classList.add(`text-${settings.fontSize}`);

    // Apply reduced motion
    if (settings.reducedMotion) {
      root.classList.add("reduce-motion");
    } else {
      root.classList.remove("reduce-motion");
    }
  };

  const value: AccessibilityContextType = {
    settings,
    updateSettings,
    applyAccessibilityStyles,
  };

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
};
