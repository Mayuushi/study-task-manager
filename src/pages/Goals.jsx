import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../auth/AuthContext.jsx";
import Sidebar from "../components/Sidebar.jsx";

export default function Goals() {
  const { email } = useAuth();
  
  // State for goals - stored in localStorage for persistence
  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem(`study-goals-${email}`);
    return saved ? JSON.parse(saved) : [];
  });
  
  // Form state for adding new goals
  const [newGoal, setNewGoal] = useState("");
  const [newGoalHours, setNewGoalHours] = useState(10);
  const [newGoalDeadline, setNewGoalDeadline] = useState("");
  const [err, setErr] = useState("");

  // Save goals to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(`study-goals-${email}`, JSON.stringify(goals));
  }, [goals, email]);

  // Add a new goal
  const handleAddGoal = useCallback((e) => {
    e.preventDefault();
    setErr("");

    // Validation
    if (newGoal.trim().length < 3) {
      setErr("Goal description must be at least 3 characters");
      return;
    }

    if (newGoalHours <= 0 || newGoalHours > 1000) {
      setErr("Target hours must be between 1 and 1000");
      return;
    }

    if (!newGoalDeadline) {
      setErr("Please select a deadline date");
      return;
    }

    // Create new goal object
    const goal = {
      id: Date.now(),
      description: newGoal.trim(),
      targetHours: parseFloat(newGoalHours),
      currentHours: 0,
      deadline: newGoalDeadline,
      createdAt: new Date().toISOString(),
      completed: false,
    };

    setGoals((prev) => [goal, ...prev]);
    
    // Reset form
    setNewGoal("");
    setNewGoalHours(10);
    setNewGoalDeadline("");
  }, [newGoal, newGoalHours, newGoalDeadline]);

  // Toggle goal completion
  const toggleComplete = useCallback((id) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === id ? { ...g, completed: !g.completed } : g
      )
    );
  }, []);

  // Delete a goal
  const deleteGoal = useCallback((id) => {
    if (confirm("Are you sure you want to delete this goal?")) {
      setGoals((prev) => prev.filter((g) => g.id !== id));
    }
  }, []);

  // Update progress (manually add hours to a goal)
  const updateProgress = useCallback((id, hours) => {
    const hoursNum = parseFloat(hours);
    if (isNaN(hoursNum) || hoursNum < 0) return;
    
    setGoals((prev) =>
      prev.map((g) =>
        g.id === id ? { ...g, currentHours: hoursNum } : g
      )
    );
  }, []);

  // Calculate days remaining until deadline
  const getDaysRemaining = (deadline) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diff = deadlineDate - today;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  // Calculate progress percentage
  const getProgress = (current, target) => {
    return Math.min(Math.round((current / target) * 100), 100);
  };

  return (
    // Main layout with sidebar
    <div className="flex min-h-screen bg-spotify-darkgray">
      <Sidebar />
      
      {/* Main content area */}
      <main className="flex-1 p-8 overflow-y-auto">
        {/* Header section */}
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-1">Study Goals</h2>
          <p className="text-spotify-offwhite">Set and track your learning objectives</p>
        </header>

        {/* Add new goal form */}
        <div className="card-spotify mb-8">
          <h3 className="text-xl font-bold text-white mb-4">Create New Goal</h3>
          
          <form onSubmit={handleAddGoal} className="space-y-4">
            {/* Goal description */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                What do you want to achieve?
              </label>
              <input
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                type="text"
                required
                className="input-spotify"
                placeholder="e.g., Master React hooks and context API"
              />
            </div>

            {/* Grid for hours and deadline */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Target hours */}
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Target Hours
                </label>
                <input
                  value={newGoalHours}
                  onChange={(e) => setNewGoalHours(e.target.value)}
                  type="number"
                  min="1"
                  max="1000"
                  step="0.5"
                  required
                  className="input-spotify"
                />
              </div>

              {/* Deadline */}
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Deadline
                </label>
                <input
                  value={newGoalDeadline}
                  onChange={(e) => setNewGoalDeadline(e.target.value)}
                  type="date"
                  required
                  className="input-spotify"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>

            {/* Error message */}
            {err && (
              <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
                {err}
              </div>
            )}

            {/* Submit button */}
            <button type="submit" className="btn-spotify w-full md:w-auto">
              Add Goal
            </button>
          </form>
        </div>

        {/* Goals list */}
        <div>
          <h3 className="text-2xl font-bold text-white mb-4">Your Goals</h3>
          
          {/* Empty state */}
          {goals.length === 0 && (
            <div className="card-spotify text-center py-12">
              <svg className="w-16 h-16 mx-auto mb-4 text-spotify-offwhite" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-spotify-offwhite text-lg">No goals yet. Create your first study goal!</p>
            </div>
          )}

          {/* Goals grid */}
          <div className="grid gap-4">
            {goals.map((goal) => {
              const progress = getProgress(goal.currentHours, goal.targetHours);
              const daysLeft = getDaysRemaining(goal.deadline);
              const isOverdue = daysLeft < 0;
              const isCompleted = goal.completed || progress >= 100;

              return (
                <div
                  key={goal.id}
                  className={`card-spotify ${isCompleted ? 'opacity-75' : ''}`}
                >
                  {/* Header with title and actions */}
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <div className="flex-1">
                      <h4 className={`text-lg font-semibold ${isCompleted ? 'text-spotify-offwhite line-through' : 'text-white'}`}>
                        {goal.description}
                      </h4>
                      <p className="text-spotify-offwhite text-sm mt-1">
                        Created {new Date(goal.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleComplete(goal.id)}
                        className="p-2 rounded-lg hover:bg-spotify-lightgray transition-colors"
                        title={isCompleted ? "Mark as incomplete" : "Mark as complete"}
                      >
                        {isCompleted ? (
                          <svg className="w-5 h-5 text-spotify-green" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5 text-spotify-offwhite" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" strokeWidth="2" />
                          </svg>
                        )}
                      </button>

                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="p-2 rounded-lg hover:bg-red-500/10 transition-colors"
                        title="Delete goal"
                      >
                        <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-spotify-offwhite">Progress</span>
                      <span className="text-sm font-bold text-white">{progress}%</span>
                    </div>
                    <div className="w-full bg-spotify-lightgray rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${
                          progress >= 100 ? 'bg-spotify-green' : 'bg-spotify-green/70'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Stats grid */}
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    {/* Current hours */}
                    <div>
                      <p className="text-xs text-spotify-offwhite mb-1">Current</p>
                      <p className="text-lg font-bold text-white">{goal.currentHours}h</p>
                    </div>

                    {/* Target hours */}
                    <div>
                      <p className="text-xs text-spotify-offwhite mb-1">Target</p>
                      <p className="text-lg font-bold text-white">{goal.targetHours}h</p>
                    </div>

                    {/* Deadline */}
                    <div>
                      <p className="text-xs text-spotify-offwhite mb-1">Deadline</p>
                      <p className={`text-sm font-medium ${isOverdue ? 'text-red-500' : 'text-white'}`}>
                        {isOverdue ? 'Overdue' : daysLeft === 0 ? 'Today' : `${daysLeft}d left`}
                      </p>
                    </div>
                  </div>

                  {/* Update progress */}
                  <div>
                    <label className="block text-xs text-spotify-offwhite mb-1">
                      Update hours worked
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="0"
                        max={goal.targetHours}
                        step="0.5"
                        value={goal.currentHours}
                        onChange={(e) => updateProgress(goal.id, e.target.value)}
                        className="input-spotify flex-1 text-sm py-2"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
