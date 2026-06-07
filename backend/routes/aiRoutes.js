const express = require("express");
const Task = require("../models/Task");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

const getCategorySuggestion = (text) => {
  const lowerText = text.toLowerCase();

  if (
    lowerText.includes("exam") ||
    lowerText.includes("study") ||
    lowerText.includes("assignment") ||
    lowerText.includes("college") ||
    lowerText.includes("notes")
  ) {
    return "College";
  }

  if (
    lowerText.includes("project") ||
    lowerText.includes("frontend") ||
    lowerText.includes("backend") ||
    lowerText.includes("mongodb") ||
    lowerText.includes("react") ||
    lowerText.includes("node")
  ) {
    return "Project";
  }

  if (
    lowerText.includes("office") ||
    lowerText.includes("meeting") ||
    lowerText.includes("client") ||
    lowerText.includes("work")
  ) {
    return "Work";
  }

  if (
    lowerText.includes("personal") ||
    lowerText.includes("home") ||
    lowerText.includes("shopping") ||
    lowerText.includes("family")
  ) {
    return "Personal";
  }

  return "General";
};

const getPrioritySuggestion = (text) => {
  const lowerText = text.toLowerCase();

  if (
    lowerText.includes("urgent") ||
    lowerText.includes("important") ||
    lowerText.includes("deadline") ||
    lowerText.includes("today") ||
    lowerText.includes("submit") ||
    lowerText.includes("exam")
  ) {
    return "High";
  }

  if (
    lowerText.includes("soon") ||
    lowerText.includes("tomorrow") ||
    lowerText.includes("complete") ||
    lowerText.includes("project")
  ) {
    return "Medium";
  }

  return "Low";
};

const getSubtaskSuggestions = (text) => {
  const lowerText = text.toLowerCase();

  if (
    lowerText.includes("project") ||
    lowerText.includes("website") ||
    lowerText.includes("frontend") ||
    lowerText.includes("backend")
  ) {
    return [
      { title: "Plan project requirements", completed: false },
      { title: "Create frontend design", completed: false },
      { title: "Build backend API", completed: false },
      { title: "Connect database", completed: false },
      { title: "Test complete project", completed: false }
    ];
  }

  if (
    lowerText.includes("exam") ||
    lowerText.includes("study") ||
    lowerText.includes("assignment")
  ) {
    return [
      { title: "Collect study material", completed: false },
      { title: "Prepare important notes", completed: false },
      { title: "Revise main topics", completed: false },
      { title: "Practice questions", completed: false }
    ];
  }

  if (lowerText.includes("meeting") || lowerText.includes("presentation")) {
    return [
      { title: "Prepare agenda", completed: false },
      { title: "Create presentation points", completed: false },
      { title: "Review before meeting", completed: false }
    ];
  }

  return [
    { title: "Understand the task", completed: false },
    { title: "Start working", completed: false },
    { title: "Review and complete", completed: false }
  ];
};

const getDueDateSuggestion = (priority) => {
  const date = new Date();

  if (priority === "High") {
    date.setDate(date.getDate() + 1);
  } else if (priority === "Medium") {
    date.setDate(date.getDate() + 3);
  } else {
    date.setDate(date.getDate() + 7);
  }

  return date.toISOString().substring(0, 10);
};

router.post("/suggest-task", protect, async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title && !description) {
      return res.status(400).json({
        success: false,
        message: "Please enter title or description for AI suggestion"
      });
    }

    const text = `${title || ""} ${description || ""}`;

    const category = getCategorySuggestion(text);
    const priority = getPrioritySuggestion(text);
    const subtasks = getSubtaskSuggestions(text);
    const dueDate = getDueDateSuggestion(priority);

    return res.status(200).json({
      success: true,
      suggestion: {
        category,
        priority,
        status: "Pending",
        dueDate,
        subtasks,
        isImportant: priority === "High",
        aiMessage: `AI suggests this task as ${priority} priority under ${category} category.`
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get("/insights", protect, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id });

    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(
      (task) => task.status === "Completed"
    ).length;

    const pendingTasks = tasks.filter(
      (task) => task.status === "Pending"
    ).length;

    const inProgressTasks = tasks.filter(
      (task) => task.status === "In Progress"
    ).length;

    const importantTasks = tasks.filter((task) => task.isImportant).length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdueTasks = tasks.filter((task) => {
      if (!task.dueDate || task.status === "Completed") {
        return false;
      }

      return new Date(task.dueDate) < today;
    }).length;

    const completionRate =
      totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    let productivityMessage = "Start adding tasks to get AI productivity insights.";

    if (totalTasks > 0) {
      if (completionRate >= 80) {
        productivityMessage = "Excellent productivity! You are completing most of your tasks.";
      } else if (completionRate >= 50) {
        productivityMessage = "Good progress. Try completing pending high-priority tasks first.";
      } else {
        productivityMessage = "You have many pending tasks. Focus on one important task at a time.";
      }
    }

    let nextAction = "Add your first task and set a due date.";

    if (overdueTasks > 0) {
      nextAction = "First complete or reschedule your overdue tasks.";
    } else if (importantTasks > 0) {
      nextAction = "Focus on your important tasks next.";
    } else if (pendingTasks > 0) {
      nextAction = "Start with the oldest pending task.";
    } else if (inProgressTasks > 0) {
      nextAction = "Complete your in-progress tasks before adding new ones.";
    } else if (completedTasks === totalTasks && totalTasks > 0) {
      nextAction = "Great work! You have completed all tasks.";
    }

    return res.status(200).json({
      success: true,
      insights: {
        totalTasks,
        completedTasks,
        pendingTasks,
        inProgressTasks,
        importantTasks,
        overdueTasks,
        completionRate,
        productivityMessage,
        nextAction
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;