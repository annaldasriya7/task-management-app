import { useEffect, useState } from "react";

function TaskForm({ onSubmit, editingTask, onCancel, onAISuggest }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "General",
    status: "Pending",
    priority: "Medium",
    dueDate: "",
    reminderDateTime: "",
    isImportant: false,
    subtasks: []
  });

  const [subtaskInput, setSubtaskInput] = useState("");
  const [aiMessage, setAiMessage] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (editingTask) {
      setFormData({
        title: editingTask.title || "",
        description: editingTask.description || "",
        category: editingTask.category || "General",
        status: editingTask.status || "Pending",
        priority: editingTask.priority || "Medium",
        dueDate: editingTask.dueDate ? editingTask.dueDate.substring(0, 10) : "",
        reminderDateTime: editingTask.reminderDateTime
          ? editingTask.reminderDateTime.substring(0, 16)
          : "",
        isImportant: editingTask.isImportant || false,
        subtasks: editingTask.subtasks || []
      });
    } else {
      setFormData({
        title: "",
        description: "",
        category: "General",
        status: "Pending",
        priority: "Medium",
        dueDate: "",
        reminderDateTime: "",
        isImportant: false,
        subtasks: []
      });
    }

    setSubtaskInput("");
    setAiMessage("");
  }, [editingTask]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleAISuggest = async () => {
    if (!formData.title.trim() && !formData.description.trim()) {
      alert("Enter task title or description first");
      return;
    }

    setAiLoading(true);
    setAiMessage("");

    try {
      const suggestion = await onAISuggest({
        title: formData.title,
        description: formData.description
      });

      setFormData({
        ...formData,
        category: suggestion.category,
        status: suggestion.status,
        priority: suggestion.priority,
        dueDate: suggestion.dueDate,
        isImportant: suggestion.isImportant,
        subtasks: suggestion.subtasks
      });

      setAiMessage(suggestion.aiMessage);
    } catch (error) {
      setAiMessage("AI suggestion failed. Try again.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddSubtask = () => {
    if (!subtaskInput.trim()) {
      alert("Enter subtask title");
      return;
    }

    setFormData({
      ...formData,
      subtasks: [
        ...formData.subtasks,
        {
          title: subtaskInput.trim(),
          completed: false
        }
      ]
    });

    setSubtaskInput("");
  };

  const handleRemoveSubtask = (index) => {
    const updatedSubtasks = formData.subtasks.filter((_, i) => i !== index);

    setFormData({
      ...formData,
      subtasks: updatedSubtasks
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert("Task title is required");
      return;
    }

    onSubmit(formData);

    if (!editingTask) {
      setFormData({
        title: "",
        description: "",
        category: "General",
        status: "Pending",
        priority: "Medium",
        dueDate: "",
        reminderDateTime: "",
        isImportant: false,
        subtasks: []
      });

      setSubtaskInput("");
      setAiMessage("");
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h3>{editingTask ? "Update Task" : "Add New Task"}</h3>

      <label>Task Title</label>
      <input
        type="text"
        name="title"
        placeholder="Enter task title"
        value={formData.title}
        onChange={handleChange}
      />

      <label>Description</label>
      <textarea
        name="description"
        placeholder="Enter task description"
        value={formData.description}
        onChange={handleChange}
      ></textarea>

      <button
        type="button"
        onClick={handleAISuggest}
        className="ai-suggest-btn"
        disabled={aiLoading}
      >
        {aiLoading ? "AI Thinking..." : "AI Suggest Task Details"}
      </button>

      {aiMessage && <div className="ai-message">{aiMessage}</div>}

      <label>Category</label>
      <select name="category" value={formData.category} onChange={handleChange}>
        <option value="General">General</option>
        <option value="College">College</option>
        <option value="Personal">Personal</option>
        <option value="Work">Work</option>
        <option value="Project">Project</option>
        <option value="Exam">Exam</option>
      </select>

      <div className="form-row">
        <div>
          <label>Status</label>
          <select name="status" value={formData.status} onChange={handleChange}>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div>
          <label>Priority</label>
          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>

      <label>Due Date</label>
      <input
        type="date"
        name="dueDate"
        value={formData.dueDate}
        onChange={handleChange}
      />

      <label>Reminder Date & Time</label>
      <input
        type="datetime-local"
        name="reminderDateTime"
        value={formData.reminderDateTime}
        onChange={handleChange}
      />

      <label className="important-check">
        <input
          type="checkbox"
          name="isImportant"
          checked={formData.isImportant}
          onChange={handleChange}
        />
        Mark as Important
      </label>

      <label>Subtasks</label>
      <div className="subtask-input-row">
        <input
          type="text"
          placeholder="Enter subtask"
          value={subtaskInput}
          onChange={(e) => setSubtaskInput(e.target.value)}
        />

        <button
          type="button"
          onClick={handleAddSubtask}
          className="add-subtask-btn"
        >
          Add
        </button>
      </div>

      {formData.subtasks.length > 0 && (
        <div className="subtask-preview-list">
          {formData.subtasks.map((subtask, index) => (
            <div key={index} className="subtask-preview-item">
              <span>{subtask.title}</span>

              <button
                type="button"
                onClick={() => handleRemoveSubtask(index)}
                className="remove-subtask-btn"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="form-buttons">
        <button type="submit" className="primary-btn">
          {editingTask ? "Update Task" : "Add Task"}
        </button>

        {editingTask && (
          <button type="button" onClick={onCancel} className="secondary-btn">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default TaskForm;