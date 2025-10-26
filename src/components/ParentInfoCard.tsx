import React, { useState, useEffect } from "react";
import api from "../utils/axiosConfig";
import { useAuth } from "../contexts/AuthContext";
import { User, UserCheck, Link as LinkIcon } from "lucide-react";

interface Parent {
  _id: string;
  username: string;
  uniqueId: string;
  role: string;
}

interface Props {
  onLinkSuccess?: () => void;
}

const ParentInfoCard: React.FC<Props> = ({ onLinkSuccess }) => {
  const { user } = useAuth();
  const [parent, setParent] = useState<Parent | null>(null);
  const [loading, setLoading] = useState(true);
  const [linking, setLinking] = useState(false);
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [uniqueId, setUniqueId] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadParent();
  }, []);

  const loadParent = async () => {
    try {
      const response = await api.get("/api/users/parent");
      setParent(response.data.parent);
      setError(null);
    } catch (e: any) {
      if (e.response?.status !== 404) {
        console.error("Failed to load parent:", e);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLinkParent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uniqueId.trim()) {
      setError("Please enter a valid unique ID");
      return;
    }

    try {
      setLinking(true);
      setError(null);
      
      // Check if user is logged in
      if (!user) {
        setError("Please log in to link your parent/teacher");
        return;
      }
      
      const response = await api.post("/api/users/link-parent", { uniqueId });
      
      if (response.data.success) {
        setParent(response.data.parent);
        setShowLinkForm(false);
        setUniqueId("");
        
        // Refresh the page to reload user data
        window.location.reload();
        
        if (onLinkSuccess) {
          onLinkSuccess();
        }
      }
    } catch (e: any) {
      console.error("Link parent error:", e);
      const errorMsg = e.response?.data?.message || e.message || "Failed to link parent. Please try again.";
      setError(errorMsg);
    } finally {
      setLinking(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse bg-white rounded-lg shadow-md p-6">
        <div className="h-24 bg-gray-200 rounded"></div>
      </div>
    );
  }

  if (parent) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 border-2 border-green-200">
        <div className="flex items-center mb-4">
          <div className="bg-green-100 p-3 rounded-full">
            <UserCheck className="w-6 h-6 text-green-600" />
          </div>
          <div className="ml-4">
            <h3 className="text-xl font-bold text-gray-800">Linked to {parent.role === 'parent' ? 'Parent' : 'Teacher'}</h3>
            <p className="text-gray-600">Your learning progress is being monitored</p>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center">
            <User className="w-5 h-5 text-gray-500 mr-2" />
            <span className="text-gray-700 font-semibold">{parent.username}</span>
          </div>
          <div className="flex items-center">
            <span className="text-gray-500 text-sm">ID: </span>
            <span className="font-mono font-bold text-blue-600 ml-1">{parent.uniqueId}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border-2 border-yellow-200">
      {!showLinkForm ? (
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-yellow-100 p-4 rounded-full">
              <LinkIcon className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            No Parent/Teacher Linked
          </h3>
          <p className="text-gray-600 mb-4">
            Connect with your parent or teacher to track your progress
          </p>
          <button
            onClick={() => setShowLinkForm(true)}
            className="btn-primary"
          >
            Link Parent/Teacher
          </button>
        </div>
      ) : (
        <div>
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Link to Parent/Teacher
          </h3>
          <form onSubmit={handleLinkParent} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter Parent/Teacher Unique ID
              </label>
              <input
                type="text"
                value={uniqueId}
                onChange={(e) => setUniqueId(e.target.value)}
                placeholder="e.g., P123456"
                className="input-field w-full"
                required
              />
              <p className="text-sm text-gray-500 mt-2">
                Ask your parent or teacher for their unique ID
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={linking}
                className="btn-primary flex-1"
              >
                {linking ? "Linking..." : "Link Account"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLinkForm(false);
                  setError(null);
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ParentInfoCard;

