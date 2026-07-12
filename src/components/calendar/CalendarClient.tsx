"use client";

import { useState, useTransition } from "react";
import { DayPicker } from "react-day-picker";
import type { DayButtonProps } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { format, isSameDay, isBefore, startOfDay } from "date-fns";
import { Calendar as CalendarIcon, Target, CheckSquare, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { toggleHabitCompletion } from "@/actions/habit.actions";
import type { GoalWithArea, HabitWithLogs } from "@/types";

interface CalendarClientProps {
  initialGoals: GoalWithArea[];
  initialHabits: HabitWithLogs[];
}

export function CalendarClient({ initialGoals, initialHabits }: CalendarClientProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [goals] = useState<GoalWithArea[]>(initialGoals);
  const [habits, setHabits] = useState<HabitWithLogs[]>(initialHabits);
  const [isPending, startTransition] = useTransition();

  const today = startOfDay(new Date());

  // Helper to parse date safely
  const parseDate = (d: Date | string | null | undefined): Date | null => {
    if (!d) return null;
    if (d instanceof Date) return d;
    const parsed = new Date(d);
    return isNaN(parsed.getTime()) ? null : parsed;
  };

  // Check if a habit is due on a given date
  const isHabitDueOnDate = (habit: HabitWithLogs, date: Date) => {
    const habitCreated = parseDate(habit.createdAt);
    if (!habitCreated) return false;

    const dateStart = startOfDay(date);
    const createdStart = startOfDay(habitCreated);

    // Cannot be due before it was created
    if (isBefore(dateStart, createdStart)) return false;

    const freq = habit.frequency.toLowerCase();
    if (freq === "daily" || freq === "daily_check") {
      return true;
    } else if (freq === "weekly") {
      return dateStart.getDay() === createdStart.getDay();
    }
    return false;
  };

  // Check if habit is completed on a given date
  const isHabitCompletedOnDate = (habit: HabitWithLogs, date: Date) => {
    return habit.logs.some(
      (log) => log.completed && isSameDay(parseDate(log.date) || new Date(), date)
    );
  };

  // Determine dot indicators for a given date
  const getDayIndicators = (date: Date) => {
    const dateStart = startOfDay(date);
    const isPast = isBefore(dateStart, today);

    let hasGoal = false;
    let hasGoalOverdue = false;
    let hasHabit = false;
    let hasHabitOverdue = false;

    // Check goals due on this date
    goals.forEach((goal) => {
      const goalDue = parseDate(goal.dueDate);
      if (goalDue && isSameDay(goalDue, dateStart)) {
        if (goal.status !== "COMPLETED") {
          if (isPast) {
            hasGoalOverdue = true;
          } else {
            hasGoal = true;
          }
        }
      }
    });

    // Check active habits due on this date
    habits.forEach((habit) => {
      if (isHabitDueOnDate(habit, dateStart)) {
        const isCompleted = isHabitCompletedOnDate(habit, dateStart);
        if (isCompleted) {
          hasHabit = true;
        } else {
          if (isPast) {
            hasHabitOverdue = true;
          } else {
            hasHabit = true;
          }
        }
      }
    });

    return { hasGoal, hasGoalOverdue, hasHabit, hasHabitOverdue };
  };

  // Handle habit checkbox toggle
  const handleToggleHabit = (habitId: string) => {
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    startTransition(async () => {
      try {
        const result = await toggleHabitCompletion(habitId, dateStr);
        if (result.success) {
          setHabits((prev) =>
            prev.map((h) => {
              if (h.id !== habitId) return h;
              const logDate = startOfDay(new Date(dateStr));
              const existingIndex = h.logs.findIndex((l) =>
                isSameDay(parseDate(l.date) || new Date(), logDate)
              );
              const newLogs = [...h.logs];
              const currentlyCompleted = existingIndex >= 0 ? newLogs[existingIndex].completed : false;

              if (existingIndex >= 0) {
                newLogs[existingIndex] = {
                  ...newLogs[existingIndex],
                  completed: !currentlyCompleted,
                };
              } else {
                newLogs.push({
                  date: logDate,
                  completed: true,
                });
              }

              return { ...h, logs: newLogs };
            })
          );

          const xpGained = result.data?.xpResults?.reduce((sum, res) => sum + res.xpGained, 0) ?? 0;
          if (xpGained > 0) {
            toast.success(`Habit completed! +${xpGained} XP 🔥`);
          } else {
            toast.success("Habit status updated");
          }
        } else {
          toast.error(result.error);
        }
      } catch {
        toast.error("Failed to toggle habit completion");
      }
    });
  };

  // Filter items for the selected day
  const selectedDateStart = startOfDay(selectedDate);
  const isSelectedPast = isBefore(selectedDateStart, today);

  const selectedGoals = goals.filter((goal) => {
    const goalDue = parseDate(goal.dueDate);
    return goalDue && isSameDay(goalDue, selectedDateStart);
  });

  const selectedHabits = habits.filter((habit) =>
    isHabitDueOnDate(habit, selectedDateStart)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Calendar container (Left) */}
      <div className="lg:col-span-7 bg-surface border border-surface-border rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-surface-border">
          <CalendarIcon className="w-5 h-5 text-brand-400" />
          <h2 className="text-lg font-bold text-white font-display">Monthly Schedule</h2>
        </div>

        <div className="flex justify-center select-none overflow-x-auto">
          <DayPicker
            mode="single"
            selected={selectedDate}
            onSelect={(date) => date && setSelectedDate(date)}
            showOutsideDays
            className="text-white border-0"
            classNames={{
              months: "w-full",
              month: "w-full space-y-4",
              month_caption: "flex justify-between items-center relative py-2 mb-4 border-b border-surface-border/40",
              caption_label: "text-base font-bold text-white tracking-wide px-2",
              nav: "flex items-center gap-2",
              button_previous: "h-8 w-8 bg-dark-200 border border-surface-border hover:bg-dark-100 hover:border-brand-500/30 text-white rounded-xl flex items-center justify-center transition-all cursor-pointer hover:scale-105",
              button_next: "h-8 w-8 bg-dark-200 border border-surface-border hover:bg-dark-100 hover:border-brand-500/30 text-white rounded-xl flex items-center justify-center transition-all cursor-pointer hover:scale-105",
              month_grid: "w-full border-collapse",
              weekdays: "text-center",
              weekday: "text-text-muted text-xs font-semibold uppercase tracking-wider h-8 w-12",
              week: "mt-2",
              day: "h-14 w-14 p-0 relative text-center",
              day_button: "h-12 w-12 mx-auto p-0 flex flex-col items-center justify-center rounded-xl transition-all duration-200 hover:bg-dark-200 border border-transparent select-none cursor-pointer relative",
              selected: "bg-brand-500 text-white hover:bg-brand-600 focus:bg-brand-500 font-bold shadow-lg shadow-brand-500/25 border-brand-500/30 scale-105",
              today: "bg-dark-200 text-brand-300 font-bold border border-brand-500/20",
              outside: "opacity-30 hover:opacity-70",
            }}
            components={{
              DayButton: (props: DayButtonProps) => {
                const { day, modifiers, ...buttonProps } = props;
                const date = day.date;
                const { hasGoal, hasGoalOverdue, hasHabit, hasHabitOverdue } = getDayIndicators(date);
                const dots = [];

                if (hasGoalOverdue) {
                  dots.push(<span key="g-overdue" className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />);
                } else if (hasGoal) {
                  dots.push(<span key="g-due" className="w-1.5 h-1.5 rounded-full bg-pink-500" />);
                }

                if (hasHabitOverdue) {
                  dots.push(<span key="h-overdue" className="w-1.5 h-1.5 rounded-full bg-red-500" />);
                } else if (hasHabit) {
                  dots.push(<span key="h-due" className="w-1.5 h-1.5 rounded-full bg-blue-500" />);
                }

                return (
                  <button
                    {...buttonProps}
                    className={cn(
                      buttonProps.className,
                      "flex flex-col items-center justify-between w-full h-full py-1.5 relative min-h-[44px]"
                    )}
                  >
                    <span className="text-xs sm:text-sm font-medium z-10 leading-none">{date.getDate()}</span>
                    <div className="flex justify-center gap-1 h-1.5 w-full mt-auto">
                      {dots}
                    </div>
                  </button>
                );
              },
            }}
          />
        </div>
      </div>

      {/* Detail side panel (Right) */}
      <div className="lg:col-span-5 bg-surface border border-surface-border rounded-2xl p-6 shadow-xl space-y-6">
        <div>
          <span className="text-xs font-semibold text-brand-300 tracking-wider uppercase">Focus Date</span>
          <h2 className="text-xl font-extrabold text-white mt-1 font-display text-glow">
            {format(selectedDate, "eeee, MMM d, yyyy")}
          </h2>
        </div>

        {/* Goals list */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 border-b border-surface-border/40 pb-2">
            <Target className="w-4 h-4 text-pink-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Goals ({selectedGoals.length})</h3>
          </div>

          {selectedGoals.length === 0 ? (
            <p className="text-text-muted text-xs italic">No goals due on this date</p>
          ) : (
            <div className="space-y-3.5">
              {selectedGoals.map((goal) => {
                const isOverdue = goal.status !== "COMPLETED" && isSelectedPast && !isSameDay(selectedDateStart, today);
                return (
                  <div key={goal.id} className="bg-dark-300 border border-surface-border/60 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold tracking-wider uppercase text-pink-300 bg-pink-500/10 px-2 py-0.5 rounded-full border border-pink-500/15">
                        {goal.type.replace("_", " ")}
                      </span>
                      {goal.status === "COMPLETED" ? (
                        <span className="flex items-center gap-1 text-[10px] font-semibold text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/15">
                          <CheckCircle2 className="w-3 h-3" /> Completed
                        </span>
                      ) : isOverdue ? (
                        <span className="flex items-center gap-1 text-[10px] font-semibold text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/15">
                          <AlertCircle className="w-3 h-3" /> Overdue
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[10px] font-semibold text-brand-300 bg-brand-500/10 px-2 py-0.5 rounded-full border border-brand-500/15">
                          Active
                        </span>
                      )}
                    </div>
                    <h4 className="text-white font-semibold text-sm leading-snug">{goal.title}</h4>
                    {goal.description && (
                      <p className="text-text-muted text-xs line-clamp-2 leading-relaxed">{goal.description}</p>
                    )}
                    <div className="flex items-center justify-between text-[11px] text-text-muted pt-1">
                      <span>Progress: {goal.progress}%</span>
                      {goal.lifeArea && (
                        <span>{goal.lifeArea.icon} {goal.lifeArea.name}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Habits list */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 border-b border-surface-border/40 pb-2">
            <CheckSquare className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Habits ({selectedHabits.length})</h3>
          </div>

          {selectedHabits.length === 0 ? (
            <p className="text-text-muted text-xs italic">No habits scheduled for this date</p>
          ) : (
            <div className="space-y-2.5">
              {selectedHabits.map((habit) => {
                const isCompleted = isHabitCompletedOnDate(habit, selectedDateStart);
                const isMissed = !isCompleted && isSelectedPast && !isSameDay(selectedDateStart, today);

                return (
                  <div
                    key={habit.id}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-xl border transition-all duration-200",
                      isCompleted
                        ? "bg-brand-500/5 border-brand-500/20"
                        : "bg-dark-300 border-surface-border/60 hover:border-brand-500/30"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        onClick={() => handleToggleHabit(habit.id)}
                        disabled={isPending}
                        className={cn(
                          "w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all duration-200 flex-shrink-0 cursor-pointer",
                          isCompleted
                            ? "bg-brand-500 border-brand-500 shadow-md shadow-brand-500/20"
                            : "border-[#3f3f3f] hover:border-brand-500/60"
                        )}
                      >
                        {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                      </button>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-base flex-shrink-0">{habit.icon}</span>
                          <span
                            className={cn(
                              "font-semibold text-sm truncate leading-none",
                              isCompleted ? "text-[#a1a1a1] line-through" : "text-white"
                            )}
                          >
                            {habit.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-[10px] text-text-muted">
                          <span>+{habit.xpReward} XP</span>
                          {habit.lifeArea && (
                            <>
                              <span>•</span>
                              <span>{habit.lifeArea.name}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex-shrink-0">
                      {isCompleted ? (
                        <span className="text-[10px] font-semibold text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/15">
                          Done
                        </span>
                      ) : isMissed ? (
                        <span className="text-[10px] font-semibold text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/15">
                          Missed
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-blue-300 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/15">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
