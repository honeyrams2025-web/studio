"use client";

import { useState, useEffect, useCallback } from "react";
import type { UserRole } from "@/lib/types";

const USER_ROLE_KEY = "echo-bloom-user-role";

export function useUser(): [
  UserRole | null,
  (role: UserRole) => void,
  () => void
] {
  const [user, setUserState] = useState<UserRole | null>(null);

  useEffect(() => {
    try {
      const storedUser = sessionStorage.getItem(USER_ROLE_KEY) as UserRole | null;
      if (storedUser) {
        setUserState(storedUser);
      }
    } catch (error) {
      console.error("Could not access session storage:", error);
    }
  }, []);

  const setUser = useCallback((role: UserRole) => {
    try {
      sessionStorage.setItem(USER_ROLE_KEY, role);
      setUserState(role);
    } catch (error) {
      console.error("Could not access session storage:", error);
    }
  }, []);

  const clearUser = useCallback(() => {
    try {
      sessionStorage.removeItem(USER_ROLE_KEY);
      setUserState(null);
    } catch (error) {
      console.error("Could not access session storage:", error);
    }
  }, []);

  return [user, setUser, clearUser];
}
