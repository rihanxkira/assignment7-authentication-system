import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Pencil,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/Badges';
import {
  CATEGORIES,
  PRIORITIES,
  STATUSES,
  formatDateTime,
  formatDueDate,
  isOverdue,
} from '../utils/dateUtils';

export default function TaskDetailsPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { getTaskById, updateTask, completeTask, reopenTask, deleteTask } = useTasks();

  const task = getTaskById(taskId);

  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [formState, setFormState] = useState({
    header: '',
    description: '',
    priority: 'Medium',
    category: 'Academic',
    dueDate: '',
    status: 'Raised',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (task) {
      setFormState({
        header: task.header,
        description: task.description,
        priority: task.priority,
        category: task.category,
        dueDate: task.dueDate,
        status: task.status,
      });
      setIsEditing(false);
      setConfirmDelete(false);
      setError('');
    }
  }, [task?.id]);

  if (!task) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <AlertTriangle size={22} color="#d97706" />
        </div>
        <h1 style={{ fontSize: '20px', fontWeight: 800 }}>Task Not Found</h1>
        <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', maxWidth: '420px' }}>
          No task matched URL parameter <code>{taskId}</code>. It may have been deleted or the URL is incorrect.
        </p>
        <Link to="/tasks" className="btn btn-primary">
          <ArrowLeft size={15} />
          Back to Tasks
        </Link>
      </div>
    );
  }

  const overdue = isOverdue(task.dueDate, task.status);
  const isClosed = task.status === 'Closed';

  function handleSave(e) {
    e.preventDefault();
    if (!formState.header.trim() || !formState.description.trim() || !formState.dueDate) {
      setError('Header, description, and due date cannot be empty.');
      return;
    }
    updateTask(task.id, formState);
    setError('');
    setIsEditing(false);
  }

  function handleDelete() {
    deleteTask(task.id);
    navigate('/tasks', { replace: true });
  }

  return (
    <>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span className="task-id-chip">{task.id}</span>
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            <CategoryBadge category={task.category} />
          </div>
          <h1 className="page-title">{task.header}</h1>
        </div>

        <div className="header-actions">
          <Link to="/tasks" className="btn btn-secondary">
            <ArrowLeft size={15} />
            All Tasks
          </Link>

          {!isClosed ? (
            <button
              type="button"
              className="btn btn-success-soft"
              onClick={() => completeTask(task.id)}
            >
              <CheckCircle2 size={15} />
              Mark Closed
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => reopenTask(task.id, 'Pending')}
            >
              <RotateCcw size={15} />
              Reopen Task
            </button>
          )}

          {!isEditing && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setFormState({
                  header: task.header,
                  description: task.description,
                  priority: task.priority,
                  category: task.category,
                  dueDate: task.dueDate,
                  status: task.status,
                });
                setIsEditing(true);
              }}
            >
              <Pencil size={15} />
              Edit Task
            </button>
          )}
        </div>
      </div>

      <div className="details-layout">
        <section className="card card-padded">
          {!isEditing ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div>
                <h2 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '8px' }}>
                  Task Description
                </h2>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
                  {task.description}
                </p>
              </div>

              <div
                style={{
                  paddingTop: '16px',
                  borderTop: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                    Quick Status Update:
                  </span>
                  {STATUSES.map((statusOption) => (
                    <button
                      key={statusOption}
                      type="button"
                      className={`btn btn-sm ${
                        task.status === statusOption ? 'btn-primary' : 'btn-secondary'
                      }`}
                      onClick={() => updateTask(task.id, { status: statusOption })}
                    >
                      {statusOption}
                    </button>
                  ))}
                </div>

                {!confirmDelete ? (
                  <button
                    type="button"
                    className="btn btn-danger-soft btn-sm"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 size={14} />
                    Delete Task
                  </button>
                ) : (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '12.5px', color: 'var(--danger)', fontWeight: 600 }}>
                      Delete permanently?
                    </span>
                    <button type="button" className="btn btn-danger btn-sm" onClick={handleDelete}>
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setConfirmDelete(false)}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '17px', fontWeight: 700 }}>Update Task</h2>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setIsEditing(false)}
                >
                  <X size={15} />
                  Cancel
                </button>
              </div>

              <div className="form-grid">
                <div className="form-field full-width">
                  <label htmlFor="edit-header" className="form-label">
                    Task Header
                  </label>
                  <input
                    id="edit-header"
                    type="text"
                    className="form-input"
                    value={formState.header}
                    onChange={(e) => setFormState((prev) => ({ ...prev, header: e.target.value }))}
                  />
                </div>

                <div className="form-field full-width">
                  <label htmlFor="edit-description" className="form-label">
                    Task Description
                  </label>
                  <textarea
                    id="edit-description"
                    className="form-textarea"
                    value={formState.description}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, description: e.target.value }))
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="edit-priority" className="form-label">
                    Priority
                  </label>
                  <select
                    id="edit-priority"
                    className="form-select"
                    value={formState.priority}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, priority: e.target.value }))
                    }
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="edit-category" className="form-label">
                    Category
                  </label>
                  <select
                    id="edit-category"
                    className="form-select"
                    value={formState.category}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, category: e.target.value }))
                    }
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="edit-due-date" className="form-label">
                    Due Date
                  </label>
                  <input
                    id="edit-due-date"
                    type="date"
                    className="form-input"
                    value={formState.dueDate}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, dueDate: e.target.value }))
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="edit-status" className="form-label">
                    Status
                  </label>
                  <select
                    id="edit-status"
                    className="form-select"
                    value={formState.status}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, status: e.target.value }))
                    }
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && <div className="form-error">{error}</div>}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <Save size={15} />
                  Save Changes
                </button>
              </div>
            </form>
          )}
        </section>

        <aside className="card card-padded">
          <h2 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px' }}>Task Metadata</h2>
          <div className="meta-list">
            <div className="meta-item">
              <span className="meta-label">Task ID (URL Param)</span>
              <span className="meta-value" style={{ fontFamily: 'monospace' }}>
                {task.id}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Raised Date and Time</span>
              <span className="meta-value" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={14} color="#4f46e5" />
                {formatDateTime(task.raisedAt)}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Due Date</span>
              <span
                className="meta-value"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: overdue ? 'var(--danger)' : 'var(--text-primary)',
                }}
              >
                <Calendar size={14} />
                {formatDueDate(task.dueDate)}
                {overdue ? ' (Overdue)' : ''}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Priority</span>
              <div>
                <PriorityBadge priority={task.priority} />
              </div>
            </div>
            <div className="meta-item">
              <span className="meta-label">Category</span>
              <div>
                <CategoryBadge category={task.category} />
              </div>
            </div>
            <div className="meta-item">
              <span className="meta-label">Status</span>
              <div>
                <StatusBadge status={task.status} />
              </div>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
