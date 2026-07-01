import { useState, useEffect, useCallback } from 'react'
import client from '../api/client'
import { useAuth } from '../context/AuthContext'
import TaskCard from '../components/TaskCard'
import TaskForm from '../components/TaskForm'

export default function Dashboard() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')

  // Auto-dismiss success messages
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 3000)
      return () => clearTimeout(timer)
    }
  }, [success])

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (statusFilter) params.status = statusFilter
      if (priorityFilter) params.priority = priorityFilter
      const response = await client.get('/tasks', { params })
      setTasks(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch tasks')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, priorityFilter])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const handleCreateTask = async (taskData) => {
    try {
      await client.post('/tasks', taskData)
      setSuccess('Task created successfully! ✨')
      setShowForm(false)
      fetchTasks()
    } catch (err) {
      const detail = err.response?.data?.detail
      if (Array.isArray(detail)) {
        setError(detail.map(d => d.msg).join('. '))
      } else {
        setError(detail || 'Failed to create task')
      }
    }
  }

  const handleUpdateTask = async (taskData) => {
    try {
      await client.put(`/tasks/${editingTask.id}`, taskData)
      setSuccess('Task updated successfully! ✏️')
      setEditingTask(null)
      fetchTasks()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update task')
    }
  }

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return
    try {
      await client.delete(`/tasks/${taskId}`)
      setSuccess('Task deleted successfully! 🗑️')
      fetchTasks()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete task')
    }
  }

  const handleEdit = (task) => {
    setEditingTask(task)
  }

  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  }

  return (
    <div className="dashboard" id="dashboard-page">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p className="dashboard-subtitle">
            Welcome back, <strong>{user?.name}</strong>!
            {user?.role === 'admin' && <span className="admin-badge">Admin View</span>}
          </p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn btn-primary" id="create-task-btn">
          + New Task
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-number">{stats.total}</span>
          <span className="stat-label">Total Tasks</span>
        </div>
        <div className="stat-card stat-pending">
          <span className="stat-number">{stats.pending}</span>
          <span className="stat-label">Pending</span>
        </div>
        <div className="stat-card stat-progress">
          <span className="stat-number">{stats.inProgress}</span>
          <span className="stat-label">In Progress</span>
        </div>
        <div className="stat-card stat-completed">
          <span className="stat-number">{stats.completed}</span>
          <span className="stat-label">Completed</span>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="alert alert-error" id="dashboard-error">
          <span>⚠️</span> {error}
          <button onClick={() => setError('')} className="alert-close">&times;</button>
        </div>
      )}
      {success && (
        <div className="alert alert-success" id="dashboard-success">
          <span>✅</span> {success}
        </div>
      )}

      {/* Filters */}
      <div className="filters" id="task-filters">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="filter-select"
          id="status-filter"
        >
          <option value="">All Statuses</option>
          <option value="pending">⏳ Pending</option>
          <option value="in_progress">🔄 In Progress</option>
          <option value="completed">✅ Completed</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="filter-select"
          id="priority-filter"
        >
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {/* Task List */}
      {loading ? (
        <div className="loading-screen">
          <div className="spinner"></div>
          <p>Loading tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state" id="empty-tasks">
          <span className="empty-icon">📋</span>
          <h2>No tasks yet</h2>
          <p>Create your first task to get started!</p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            + Create Task
          </button>
        </div>
      ) : (
        <div className="task-grid" id="task-list">
          {tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={handleEdit}
              onDelete={handleDeleteTask}
            />
          ))}
        </div>
      )}

      {/* Task Form Modal */}
      {showForm && (
        <TaskForm
          onSubmit={handleCreateTask}
          onCancel={() => setShowForm(false)}
        />
      )}
      {editingTask && (
        <TaskForm
          task={editingTask}
          onSubmit={handleUpdateTask}
          onCancel={() => setEditingTask(null)}
        />
      )}
    </div>
  )
}
