const STATUS_CONFIG = {
  pending: { label: 'Pending', color: '#f59e0b', icon: '⏳' },
  in_progress: { label: 'In Progress', color: '#3b82f6', icon: '🔄' },
  completed: { label: 'Completed', color: '#10b981', icon: '✅' },
}

const PRIORITY_CONFIG = {
  low: { label: 'Low', color: '#6b7280' },
  medium: { label: 'Medium', color: '#f59e0b' },
  high: { label: 'High', color: '#ef4444' },
}

export default function TaskCard({ task, onEdit, onDelete }) {
  const statusCfg = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending
  const priorityCfg = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium

  const formatDate = (dateStr) => {
    if (!dateStr) return null
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const isOverdue = task.due_date && task.status !== 'completed' && new Date(task.due_date) < new Date()

  return (
    <div className={`task-card ${isOverdue ? 'task-overdue' : ''}`} id={`task-${task.id}`}>
      <div className="task-card-header">
        <h3 className="task-title">{task.title}</h3>
        <div className="task-actions">
          <button onClick={() => onEdit(task)} className="btn-icon" id={`edit-task-${task.id}`} title="Edit task">
            ✏️
          </button>
          <button onClick={() => onDelete(task.id)} className="btn-icon btn-icon-danger" id={`delete-task-${task.id}`} title="Delete task">
            🗑️
          </button>
        </div>
      </div>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      <div className="task-meta">
        <span className="task-status" style={{ '--status-color': statusCfg.color }}>
          {statusCfg.icon} {statusCfg.label}
        </span>
        <span className="task-priority" style={{ '--priority-color': priorityCfg.color }}>
          {priorityCfg.label}
        </span>
        {task.due_date && (
          <span className={`task-due-date ${isOverdue ? 'overdue' : ''}`}>
            📅 {formatDate(task.due_date)}
          </span>
        )}
      </div>
    </div>
  )
}
