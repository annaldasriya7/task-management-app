import { useEffect, useState } from "react";
import API from "../api/axios.js";
import Navbar from "../components/Navbar.jsx";
import TaskForm from "../components/TaskForm.jsx";
import TaskCard from "../components/TaskCard.jsx";
import AIInsights from "../components/AIInsights.jsx";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [importantFilter, setImportantFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Newest");
  const [loading, setLoading] = useState(false);
  const [aiInsights, setAiInsights] = useState(null);

  const normalizeTaskPayload = (taskData) => {
    return {
      title: taskData.title || "",
      description: taskData.description || "",
      category: taskData.category || "General",
      status: taskData.status || "Pending",
      priority: taskData.priority || "Medium",
      dueDate: taskData.dueDate || null,
      reminderDateTime: taskData.reminderDateTime || null,
      isImportant: taskData.isImportant || false,
      subtasks: taskData.subtasks || []
    };
  };

  const fetchAIInsights = async () => {
    try {
      const response = await API.get("/ai/insights");
      setAiInsights(response.data.insights);
    } catch (error) {
      setAiInsights(null);
    }
  };

  const fetchTasks = async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await API.get("/tasks");
      setTasks(response.data.tasks);
      await fetchAIInsights();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleAISuggest = async (taskInput) => {
    const response = await API.post("/ai/suggest-task", taskInput);
    return response.data.suggestion;
  };

  const handleAddOrUpdateTask = async (formData) => {
    setMessage("");

    try {
      const payload = normalizeTaskPayload(formData);

      if (editingTask) {
        const response = await API.put(`/tasks/${editingTask._id}`, payload);

        const updatedTasks = tasks.map((task) => {
          if (task._id === editingTask._id) {
            return response.data.task;
          }

          return task;
        });

        setTasks(updatedTasks);
        setEditingTask(null);
        setMessage("Task updated successfully");
      } else {
        const response = await API.post("/tasks", payload);

        setTasks([response.data.task, ...tasks]);
        setMessage("Task added successfully");
      }

      await fetchAIInsights();
    } catch (error) {
      setMessage(error.response?.data?.message || "Task operation failed");
    }
  };

  const handleDeleteTask = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) {
      return;
    }

    setMessage("");

    try {
      await API.delete(`/tasks/${id}`);

      const remainingTasks = tasks.filter((task) => task._id !== id);

      setTasks(remainingTasks);
      setMessage("Task deleted successfully");

      await fetchAIInsights();
    } catch (error) {
      setMessage(error.response?.data?.message || "Delete failed");
    }
  };

  const handleCompleteTask = async (task) => {
    setMessage("");

    try {
      const updatedSubtasks = (task.subtasks || []).map((subtask) => ({
        ...subtask,
        completed: true
      }));

      const payload = normalizeTaskPayload({
        ...task,
        status: "Completed",
        subtasks: updatedSubtasks
      });

      const response = await API.put(`/tasks/${task._id}`, payload);

      const updatedTasks = tasks.map((item) => {
        if (item._id === task._id) {
          return response.data.task;
        }

        return item;
      });

      setTasks(updatedTasks);
      setMessage("Task marked as completed");

      await fetchAIInsights();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to complete task");
    }
  };

  const handleToggleSubtask = async (task, subtaskIndex) => {
    setMessage("");

    try {
      const updatedSubtasks = (task.subtasks || []).map((subtask, index) => {
        if (index === subtaskIndex) {
          return {
            ...subtask,
            completed: !subtask.completed
          };
        }

        return subtask;
      });

      const allSubtasksCompleted =
        updatedSubtasks.length > 0 &&
        updatedSubtasks.every((subtask) => subtask.completed);

      const payload = normalizeTaskPayload({
        ...task,
        subtasks: updatedSubtasks,
        status: allSubtasksCompleted ? "Completed" : task.status
      });

      const response = await API.put(`/tasks/${task._id}`, payload);

      const updatedTasks = tasks.map((item) => {
        if (item._id === task._id) {
          return response.data.task;
        }

        return item;
      });

      setTasks(updatedTasks);

      await fetchAIInsights();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update subtask");
    }
  };

  const handleToggleImportant = async (task) => {
    setMessage("");

    try {
      const payload = normalizeTaskPayload({
        ...task,
        isImportant: !task.isImportant
      });

      const response = await API.put(`/tasks/${task._id}`, payload);

      const updatedTasks = tasks.map((item) => {
        if (item._id === task._id) {
          return response.data.task;
        }

        return item;
      });

      setTasks(updatedTasks);

      await fetchAIInsights();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to update important task"
      );
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPriorityFilter("All");
    setCategoryFilter("All");
    setImportantFilter("All");
    setSortBy("Newest");
  };

  const isTaskOverdue = (task) => {
    if (!task.dueDate || task.status === "Completed") {
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(task.dueDate);

    return dueDate < today;
  };

  const isReminderUpcoming = (task) => {
    if (!task.reminderDateTime || task.status === "Completed") {
      return false;
    }

    const now = new Date();
    const reminder = new Date(task.reminderDateTime);

    const difference = reminder - now;

    return difference >= 0 && difference <= 24 * 60 * 60 * 1000;
  };

  const filteredTasks = tasks.filter((task) => {
    const title = task.title || "";
    const description = task.description || "";
    const category = task.category || "General";

    const matchesSearch =
      title.toLowerCase().includes(search.toLowerCase()) ||
      description.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || task.status === statusFilter;

    const matchesPriority =
      priorityFilter === "All" || task.priority === priorityFilter;

    const matchesCategory =
      categoryFilter === "All" || category === categoryFilter;

    const matchesImportant =
      importantFilter === "All" ||
      (importantFilter === "Important" && task.isImportant) ||
      (importantFilter === "Normal" && !task.isImportant);

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority &&
      matchesCategory &&
      matchesImportant
    );
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    const priorityOrder = {
      High: 3,
      Medium: 2,
      Low: 1
    };

    if (sortBy === "Newest") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }

    if (sortBy === "Oldest") {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }

    if (sortBy === "Due Date") {
      return (
        new Date(a.dueDate || "9999-12-31") -
        new Date(b.dueDate || "9999-12-31")
      );
    }

    if (sortBy === "Priority") {
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    }

    if (sortBy === "Important") {
      return Number(b.isImportant) - Number(a.isImportant);
    }

    return 0;
  });

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pendingTasks = tasks.filter((task) => task.status === "Pending").length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const overdueTasks = tasks.filter((task) => isTaskOverdue(task)).length;

  const importantTasks = tasks.filter((task) => task.isImportant).length;

  const upcomingReminderTasks = tasks.filter((task) =>
    isReminderUpcoming(task)
  );

  const progressPercentage =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return (
    <>
      <Navbar />

      <main className="dashboard">
        <section className="dashboard-header">
          <div>
            <h1>Task Dashboard</h1>
            <p>Manage your work, assignments, projects, and daily goals.</p>
          </div>
        </section>

        <AIInsights aiInsights={aiInsights} />

        {upcomingReminderTasks.length > 0 && (
          <section className="reminder-alert-box">
            <h3>Upcoming Reminders</h3>

            {upcomingReminderTasks.map((task) => (
              <div key={task._id} className="reminder-alert-item">
                <strong>{task.title}</strong>
                <span>{new Date(task.reminderDateTime).toLocaleString()}</span>
              </div>
            ))}
          </section>
        )}

        <section className="progress-card">
          <div className="progress-header">
            <div>
              <h3>Overall Progress</h3>
              <p>
                {completedTasks} out of {totalTasks} tasks completed
              </p>
            </div>

            <h2>{progressPercentage}%</h2>
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </section>

        <section className="stats">
          <div className="stat-card">
            <h3>{totalTasks}</h3>
            <p>Total Tasks</p>
          </div>

          <div className="stat-card">
            <h3>{pendingTasks}</h3>
            <p>Pending</p>
          </div>

          <div className="stat-card">
            <h3>{inProgressTasks}</h3>
            <p>In Progress</p>
          </div>

          <div className="stat-card">
            <h3>{completedTasks}</h3>
            <p>Completed</p>
          </div>

          <div className="stat-card overdue-stat">
            <h3>{overdueTasks}</h3>
            <p>Overdue</p>
          </div>

          <div className="stat-card important-stat">
            <h3>{importantTasks}</h3>
            <p>Important</p>
          </div>
        </section>

        {message && <div className="success-msg">{message}</div>}

        <section className="dashboard-grid">
          <div className="left-section">
            <TaskForm
              onSubmit={handleAddOrUpdateTask}
              editingTask={editingTask}
              onCancel={() => setEditingTask(null)}
              onAISuggest={handleAISuggest}
            />
          </div>

          <div className="right-section">
            <div className="filters">
              <input
                type="text"
                placeholder="Search by title or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="All">All Priority</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All">All Categories</option>
                <option value="General">General</option>
                <option value="College">College</option>
                <option value="Personal">Personal</option>
                <option value="Work">Work</option>
                <option value="Project">Project</option>
                <option value="Exam">Exam</option>
              </select>

              <select
                value={importantFilter}
                onChange={(e) => setImportantFilter(e.target.value)}
              >
                <option value="All">All Tasks</option>
                <option value="Important">Important Only</option>
                <option value="Normal">Normal Only</option>
              </select>

              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="Newest">Newest First</option>
                <option value="Oldest">Oldest First</option>
                <option value="Due Date">Due Date</option>
                <option value="Priority">High Priority First</option>
                <option value="Important">Important First</option>
              </select>

              <button onClick={clearFilters} className="clear-filter-btn">
                Clear
              </button>
            </div>

            {loading ? (
              <div className="empty-box">
                <h3>Loading tasks...</h3>
              </div>
            ) : (
              <div className="task-list">
                {sortedTasks.length > 0 ? (
                  sortedTasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onEdit={setEditingTask}
                      onDelete={handleDeleteTask}
                      onComplete={handleCompleteTask}
                      onToggleSubtask={handleToggleSubtask}
                      onToggleImportant={handleToggleImportant}
                    />
                  ))
                ) : (
                  <div className="empty-box">
                    <h3>No tasks found</h3>
                    <p>Add your first task or change the filters.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}

export default Dashboard;