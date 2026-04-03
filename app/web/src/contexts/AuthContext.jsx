import React, { createContext, useContext, useState, useEffect } from "react";
import pb from "@/lib/pocketbaseClient";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      if (pb.authStore.isValid && pb.authStore.model) {
        setCurrentUser(pb.authStore.model);
      }
      setIsLoading(false);
    };

    checkAuth();

    pb.authStore.onChange(() => {
      if (pb.authStore.isValid && pb.authStore.model) {
        setCurrentUser(pb.authStore.model);
      } else {
        setCurrentUser(null);
      }
    });
  }, []);

  const getErrorMessage = (error) => {
    if (!error) return "An unknown error occurred.";
    if (error.data?.message) return error.data.message;
    if (error.data?.data) return JSON.stringify(error.data.data);
    return error.message || "An unknown error occurred.";
  };

  const login = async (email, password) => {
    try {
      const authData = await pb
        .collection("users")
        .authWithPassword(email, password, { $autoCancel: false });
      setCurrentUser(authData.record);
      return { success: true, user: authData.record };
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, error: getErrorMessage(error) };
    }
  };

  const signup = async (
    email,
    password,
    passwordConfirm,
    name,
    schoolId,
    role,
    department,
  ) => {
    try {
      const data = {
        email,
        password,
        passwordConfirm,
        name,
      };

      const record = await pb
        .collection("users")
        .create(data, { $autoCancel: false });

      const authData = await pb
        .collection("users")
        .authWithPassword(email, password, { $autoCancel: false });
      setCurrentUser(authData.record);

      return { success: true, user: record };
    } catch (error) {
      console.error("Signup error:", error);
      return { success: false, error: getErrorMessage(error) };
    }
  };

  const logout = () => {
    pb.authStore.clear();
    setCurrentUser(null);
  };

  const updateProfile = async (userId, data) => {
    try {
      const updated = await pb
        .collection("users")
        .update(userId, data, { $autoCancel: false });
      setCurrentUser(updated);
      return { success: true, user: updated };
    } catch (error) {
      console.error("Update profile error:", error);
      return { success: false, error: error.message || "Update failed" };
    }
  };

  const changePassword = async (userId, oldPassword, newPassword) => {
    try {
      await pb.collection("users").update(
        userId,
        {
          oldPassword,
          password: newPassword,
          passwordConfirm: newPassword,
        },
        { $autoCancel: false },
      );
      return { success: true };
    } catch (error) {
      console.error("Change password error:", error);
      return {
        success: false,
        error: error.message || "Password change failed",
      };
    }
  };

  const value = {
    currentUser,
    isAuthenticated: !!currentUser,
    isLoading,
    login,
    signup,
    logout,
    updateProfile,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
