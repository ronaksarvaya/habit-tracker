"use client";

import { Check } from "lucide-react";
import { type Goal, type ActivityLog } from "@/hooks/useHabitData";
import { format } from "date-fns"; // We'll need to install date-fns or use native

interface DailyTrackerProps {
    goals: Goal[];
    activity: ActivityLog;
    onToggle: (habitId: string) => void;
    currentDate: Date; // Allow viewing other dates
    onDateChange?: (date: Date) => void;
}

export default function DailyTracker({
    goals,
    activity,
    onToggle,
    currentDate,
}: DailyTrackerProps) {
    const dateKey = currentDate.toISOString().split("T")[0];
    const completedIds = activity[dateKey] || [];

    const allHabitsCount = goals.reduce((acc, g) => acc + g.habits.length, 0);
    const completedCount = completedIds.filter(id => goals.some(g => g.habits.some(h => h.id === id))).length;
    const progress = allHabitsCount === 0 ? 0 : Math.round((completedCount / allHabitsCount) * 100);

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 shadow-xl border border-zinc-100 dark:border-zinc-800">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight mb-1">
                        {format(currentDate, "EEEE")}
                    </h2>
                    <p className="text-zinc-500 dark:text-zinc-400">
                        {format(currentDate, "MMMM d, yyyy")}
                    </p>
                </div>
                <div className="text-right">
                    <div className="text-4xl font-black bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                        {progress}%
                    </div>
                    <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                        Daily Progress
                    </p>
                </div>
            </div>

            {allHabitsCount === 0 ? (
                <div className="text-center py-10 text-zinc-400">
                    No habits set. Add some goals first!
                </div>
            ) : (
                <div className="space-y-8">
                    {goals.map((goal) => (
                        goal.habits.length > 0 && (
                            <div key={goal.id}>
                                <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 pl-1">
                                    {goal.title}
                                </h3>
                                <div className="grid grid-cols-1 gap-3">
                                    {goal.habits.map((habit) => {
                                        const isDone = completedIds.includes(habit.id);
                                        return (
                                            <button
                                                key={habit.id}
                                                onClick={() => onToggle(habit.id)}
                                                className={`group flex items-center justify-between p-4 rounded-2xl border-2 transition-all duration-300 w-full text-left
                          ${isDone
                                                        ? "border-green-500/20 bg-green-500/5 dark:bg-green-500/10"
                                                        : "border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 hover:border-zinc-200 dark:hover:border-zinc-700"
                                                    }
                        `}
                                            >
                                                <span className={`font-medium text-lg transition-colors ${isDone ? "text-zinc-500 line-through decoration-2 decoration-green-500/50" : ""}`}>
                                                    {habit.name}
                                                </span>

                                                <div className={`
                            flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all duration-300
                            ${isDone ? "bg-green-500 border-green-500 rotate-0 scale-100" : "border-zinc-300 dark:border-zinc-600 bg-transparent rotate-[-15deg] scale-90 group-hover:scale-100"}
                        `}>
                                                    <Check size={16} className={`text-white transition-opacity duration-300 ${isDone ? "opacity-100" : "opacity-0"}`} strokeWidth={4} />
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )
                    ))}
                </div>
            )}
        </div>
    );
}
