function TaskCard({
  task,
  onEdit,
  onDelete,
  onComplete,
  onToggleSubtask,
  onToggleImportant
}) {
  const dueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString()
    : "No due date";

  const reminderDateTime = task.reminderDateTime
    ? new Date(task.reminderDateTime).toLocaleString()
    : null;

  const priorityClass = task.priority.toLowerCase();
  const statusClass = task.status.toLowerCase().replace(" ", "-");

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const taskDueDate = task.dueDate ? new Date(task.dueDate) : null;

  const isOverdue =
    taskDueDate && taskDueDate < today && task.status !== "Completed";

  const subtasks = task.subtasks || [];

  const completedSubtasks = subtasks.filter(
    (subtask) => subtask.completed
  ).length;

  const subtaskProgress =
    subtasks.length === 0
      ? 0
      : Math.round((completedSubtasks / subtasks.length) * 100);

  return (
    <div className={`task-card ${isOverdue ? "overdue-card" : ""}`}>
      <div className="task-header">
        <h3>{task.title}</h3>

        <button
          onClick={() => onToggleImportant(task)}
          className={`star-btn ${task.isImportant ? "star-active" : ""}`}
          title="Mark important"
        >
          ★
        </button>
      </div>

      <div className="task-priority-row">
        <span className={`priority ${priorityClass}`}>{task.priority}</span>
      </div>

      <p>{task.description || "No description added"}</p>

      <div className="task-tags">
        <span className="category-tag">{task.category || "General"}</span>
        <span className={`status ${statusClass}`}>{task.status}</span>

        {task.isImportant && <span className="important-tag">Important</span>}

        {isOverdue && <span className="overdue-tag">Overdue</span>}
      </div>

      <div className="task-info reminder-info">
        <span className="due-date">Due: {dueDate}</span>

        {reminderDateTime && (
          <span className="reminder-date">Reminder: {reminderDateTime}</span>
        )}
      </div>

      {subtasks.length > 0 && (
        <div className="subtask-box">
          <div className="subtask-heading">
            <strong>Checklist</strong>
            <span>
              {completedSubtasks}/{subtasks.length} completed
            </span>
          </div>

          <div className="mini-progress-bar">
            <div
              className="mini-progress-fill"
              style={{ width: `${subtaskProgress}%` }}
            ></div>
          </div>

          <div className="subtask-list">
            {subtasks.map((subtask, index) => (
              <label key={index} className="subtask-item">
                <input
                  type="checkbox"
                  checked={subtask.completed}
                  onChange={() => onToggleSubtask(task, index)}
                />

                <span className={subtask.completed ? "subtask-done" : ""}>
                  {subtask.title}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="task-actions">
        {task.status !== "Completed" && (
          <button onClick={() => onComplete(task)} className="complete-btn">
            Complete
          </button>
        )}

        <button onClick={() => onEdit(task)} className="edit-btn">
          Edit
        </button>

        <button onClick={() => onDelete(task._id)} className="delete-btn">
          Delete
        </button>
      </div>
    </div>
  );
}

export default TaskCard;