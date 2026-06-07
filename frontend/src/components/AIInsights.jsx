function AIInsights({ aiInsights }) {
  if (!aiInsights) {
    return null;
  }

  return (
    <section className="ai-insights-card">
      <div className="ai-insights-top">
        <div>
          <p className="ai-small-title">AI Assistant</p>
          <h3>Productivity Insights</h3>
        </div>

        <div className="ai-score-circle">
          <span>{aiInsights.completionRate}%</span>
          <small>Done</small>
        </div>
      </div>

      <div className="ai-insight-grid">
        <div className="ai-mini-box">
          <h4>{aiInsights.totalTasks}</h4>
          <p>Total Tasks</p>
        </div>

        <div className="ai-mini-box">
          <h4>{aiInsights.completedTasks}</h4>
          <p>Completed</p>
        </div>

        <div className="ai-mini-box">
          <h4>{aiInsights.pendingTasks}</h4>
          <p>Pending</p>
        </div>

        <div className="ai-mini-box">
          <h4>{aiInsights.overdueTasks}</h4>
          <p>Overdue</p>
        </div>
      </div>

      <div className="ai-progress-wrapper">
        <div
          className="ai-progress-fill"
          style={{ width: `${aiInsights.completionRate}%` }}
        ></div>
      </div>

      <div className="ai-advice-box">
        <h4>AI Analysis</h4>
        <p>{aiInsights.productivityMessage}</p>
      </div>

      <div className="ai-next-action-box">
        <h4>Recommended Next Action</h4>
        <p>{aiInsights.nextAction}</p>
      </div>
    </section>
  );
}

export default AIInsights;