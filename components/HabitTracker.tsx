"use client";

import { useState } from "react";
import { useHabitData } from "@/hooks/useHabitData";
import GoalInput from "@/components/GoalInput";
import DailyTracker from "@/components/DailyTracker";
import ProgressChart from "@/components/ProgressChart";
import { format, eachDayOfInterval, startOfDay } from "date-fns";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";

export default function HabitTracker() {
    const {
        goals,
        activity,
        addGoal,
        addHabit,
        toggleHabit,
        deleteGoal,
        deleteHabit,
        getCompletionForDate,
        isLoaded
    } = useHabitData();

    const [currentDate, setCurrentDate] = useState(new Date());

    if (!isLoaded) {
        return <div className="flex h-screen items-center justify-center text-zinc-400">Loading habits...</div>;
    }

    // --- Chart Data Preparation ---
    // Generate data from Jan 1, 2026 to Today
    const chartData = (() => {
        const startDate = new Date(2026, 0, 1);
        const today = startOfDay(new Date());

        // Safety check if we are before start date (unlikely but possible during testing if system time is old)
        if (today < startDate) return [];

        const days = eachDayOfInterval({ start: startDate, end: today });
        return days.map(day => {
            const dateStr = format(day, "yyyy-MM-dd");
            return {
                date: dateStr,
                value: getCompletionForDate(dateStr)
            }
        });
    })();

    const handlePrevDay = () => {
        const prev = new Date(currentDate);
        prev.setDate(prev.getDate() - 1);
        setCurrentDate(prev);
    }

    const handleNextDay = () => {
        const next = new Date(currentDate);
        next.setDate(next.getDate() + 1);
        setCurrentDate(next);
    }

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-4 md:p-8 font-sans pb-32">
            <div className="max-w-5xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <div>
                        <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2">
                            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">HABIT</span>
                            <span className="text-zinc-900 dark:text-white">TRACKER</span>
                        </h1>
                        <p className="text-zinc-500 dark:text-zinc-400 font-medium">Build consistency, one tick at a time.</p>
                    </div>

                    {/* Simple Date Navigator for Daily Tracker View */}
                    <div className="flex items-center gap-2 bg-white dark:bg-zinc-900 p-2 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
                        <button onClick={handlePrevDay} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors">
                            <ChevronLeft size={20} />
                        </button>
                        <div className="flex items-center gap-2 px-2 w-28 justify-center font-semibold text-sm">
                            <Calendar size={14} className="text-purple-500" />
                            {format(currentDate, "MMM d")}
                        </div>
                        <button onClick={handleNextDay} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors">
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* Left Column: Daily Tracker (Focus) */}
                    <div className="lg:col-span-7 space-y-8">
                        <DailyTracker
                            goals={goals}
                            activity={activity}
                            onToggle={(id) => toggleHabit(id, format(currentDate, "yyyy-MM-dd"))}
                            currentDate={currentDate}
                        />

                        {/* Graph moves here or below? Let's put graph below daily tracker for flow */}
                        <div className="hidden lg:block">
                            <ProgressChart data={chartData} />
                        </div>
                    </div>

                    {/* Right Column: Management */}
                    <div className="lg:col-span-5 space-y-8">
                        <GoalInput
                            goals={goals}
                            onAddGoal={addGoal}
                            onAddHabit={addHabit}
                            onDeleteGoal={deleteGoal}
                            onDeleteHabit={deleteHabit}
                        />

                        {/* Mobile Only Graph Position */}
                        <div className="lg:hidden">
                            <ProgressChart data={chartData} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
