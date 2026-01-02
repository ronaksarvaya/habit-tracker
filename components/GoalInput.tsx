"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { type Goal } from "@/hooks/useHabitData";

interface GoalInputProps {
    goals: Goal[];
    onAddGoal: (title: string) => void;
    onAddHabit: (goalId: string, name: string) => void;
    onDeleteGoal: (id: string) => void;
    onDeleteHabit: (goalId: string, habitId: string) => void;
}

export default function GoalInput({
    goals,
    onAddGoal,
    onAddHabit,
    onDeleteGoal,
    onDeleteHabit,
}: GoalInputProps) {
    const [newGoalTitle, setNewGoalTitle] = useState("");
    const [newHabitName, setNewHabitName] = useState("");
    const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);

    const handleAddGoal = (e: React.FormEvent) => {
        e.preventDefault();
        if (newGoalTitle.trim()) {
            onAddGoal(newGoalTitle);
            setNewGoalTitle("");
        }
    };

    const handleAddHabit = (e: React.FormEvent, goalId: string) => {
        e.preventDefault();
        if (newHabitName.trim()) {
            onAddHabit(goalId, newHabitName);
            setNewHabitName("");
        }
    };

    return (
        <div className="w-full space-y-6">
            {/* Search / Add Goal Section */}
            <div className="bg-zinc-100 dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
                <h2 className="text-xl font-bold mb-4 bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                    Manage Goals
                </h2>

                <form onSubmit={handleAddGoal} className="flex gap-2 mb-6">
                    <input
                        type="text"
                        value={newGoalTitle}
                        onChange={(e) => setNewGoalTitle(e.target.value)}
                        placeholder="New Goal Title (e.g., Fitness)"
                        className="flex-1 px-4 py-2 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                        type="submit"
                        className="px-4 py-2 bg-zinc-900 dark:bg-white text-white dark:text-black rounded-xl font-medium hover:opacity-90 transition-opacity"
                    >
                        <Plus size={20} />
                    </button>
                </form>

                <div className="space-y-4">
                    {goals.map((goal) => (
                        <div
                            key={goal.id}
                            className="group bg-white dark:bg-zinc-800/50 rounded-xl p-4 border border-zinc-200 dark:border-zinc-700/50 hover:border-purple-500/30 transition-all"
                        >
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="font-semibold text-lg">{goal.title}</h3>
                                <button
                                    onClick={() => onDeleteGoal(goal.id)}
                                    className="text-zinc-400 hover:text-red-500 transition-colors"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            {/* List Habits */}
                            <div className="space-y-2 mb-3">
                                {goal.habits.map(habit => (
                                    <div key={habit.id} className="flex items-center justify-between text-sm text-zinc-600 dark:text-zinc-400 pl-2 border-l-2 border-zinc-300 dark:border-zinc-700">
                                        <span>{habit.name}</span>
                                        <button onClick={() => onDeleteHabit(goal.id, habit.id)} className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600">
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {/* Add Habit Input */}
                            <form onSubmit={(e) => handleAddHabit(e, goal.id)} className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Add habit..."
                                    className="flex-1 text-sm px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:border-purple-500"
                                    onChange={(e) => {
                                        if (selectedGoalId !== goal.id) {
                                            setSelectedGoalId(goal.id);
                                            setNewHabitName(e.target.value);
                                        } else {
                                            setNewHabitName(e.target.value);
                                        }
                                    }}
                                    value={selectedGoalId === goal.id ? newHabitName : ""}
                                />
                                <button type="submit" className="text-sm px-3 py-1 bg-zinc-200 dark:bg-zinc-700 rounded-lg hover:bg-zinc-300 dark:hover:bg-zinc-600">
                                    Add
                                </button>
                            </form>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
