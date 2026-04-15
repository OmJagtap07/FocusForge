import React from "react";

/**
 * Progress Tracker component.
 * Active tracker that helps users stay motivated by calculating and showing
 * their actual task completion progress.
 */
export default function ProgressTracker({ tasks }) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  
  const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="progress-tracker">
      <h3>Progress Tracker</h3>
      <p>Tasks Completed Today:</p>
      <div className="progress-stats">
        <strong>{completedTasks} / {totalTasks}</strong>
      </div>
      <div className="progress-bar-container">
        <div 
          className="progress-bar-fill" 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <p className="progress-percentage">{percentage}% Complete</p>
    </div>
  );
}
