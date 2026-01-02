"use client";

import { useState, useEffect } from "react";

export type Habit = {
  id: string;
  name: string;
};

export type Goal = {
  id: string;
  title: string;
  habits: Habit[];
};

// Map of date (YYYY-MM-DD) -> string[] (list of completed habit IDs)
export type ActivityLog = Record<string, string[]>;

const STORAGE_KEY = "habit-tracker-v1";

export function useHabitData() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [activity, setActivity] = useState<ActivityLog>({});
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from local storage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setGoals(parsed.goals || []);
        setActivity(parsed.activity || {});
      } catch (e) {
        console.error("Failed to parse habit data", e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save to local storage
  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ goals, activity }));
  }, [goals, activity, isLoaded]);

  const addGoal = (title: string) => {
    const newGoal: Goal = {
      id: crypto.randomUUID(),
      title,
      habits: [],
    };
    setGoals((prev) => [...prev, newGoal]);
  };

  const addHabit = (goalId: string, habitName: string) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id === goalId) {
          return {
            ...g,
            habits: [...g.habits, { id: crypto.randomUUID(), name: habitName }],
          };
        }
        return g;
      })
    );
  };

  const toggleHabit = (habitId: string, date: string) => { // date format YYYY-MM-DD
    setActivity((prev) => {
      const currentDayLogs = prev[date] || [];
      const isCompleted = currentDayLogs.includes(habitId);
      
      let newDayLogs;
      if (isCompleted) {
        newDayLogs = currentDayLogs.filter((id) => id !== habitId); // Uncheck
      } else {
        newDayLogs = [...currentDayLogs, habitId]; // Check
      }

      return {
        ...prev,
        [date]: newDayLogs,
      };
    });
  };

  const deleteGoal = (goalId: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
  };

  const deleteHabit = (goalId: string, habitId: string) => {
    setGoals((prev) =>
        prev.map((g) => {
          if (g.id === goalId) {
            return {
              ...g,
              habits: g.habits.filter((h) => h.id !== habitId),
            };
          }
          return g;
        })
      );
  };

  const getTotalHabitsCount = () => {
    return goals.reduce((acc, goal) => acc + goal.habits.length, 0);
  }

  const getCompletionForDate = (date: string) => {
    const total = getTotalHabitsCount();
    if (total === 0) return 0;
    
    const completed = activity[date]?.length || 0;
    // Cap at 100% just in case of stale data, though logic shouldn't allow > total ideally
    // Actually, if a habit is deleted, we might have 'completed' count > current total if we don't clean up activity.
    // For now, let's just calc based on valid IDs if we wanted to be strict, but simple division is O(1).
    // Let's stick to simple division but cap result.
    const validCompleted = (activity[date] || []).filter(id => {
       // Check if habit still exists
       return goals.some(g => g.habits.some(h => h.id === id));
    }).length;

    return Math.round((validCompleted / total) * 100);
  };

  return {
    goals,
    activity,
    isLoaded,
    addGoal,
    addHabit,
    toggleHabit,
    deleteGoal,
    deleteHabit,
    getCompletionForDate,
    getTotalHabitsCount
  };
}
