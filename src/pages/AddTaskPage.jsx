import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, PlusCircle } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import {
  CATEGORIES,
  PRIORITIES,
  STATUSES,
  formatDateTime,
  formatDueDate,
} from '../utils/dateUtils';

export default function AddTaskPage() {
  const { addTask } = useTasks();
  const navigate = useNavigate();

  const [header, setHeader] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [category, setCategory] = useState('Academic');
  const [dueDate, setDueDate] = useState('2026-08-28');
  const [status, setStatus] = useState('Raised');
  const [liveTimestamp, setLiveTimestamp] = useState(() => new Date().toISOString());
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveTimestamp(new Date().toISOString());
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  function validate() {
    const nextErrors = {};
    if (!header.trim()) {
      nextErrors.header = 'Task header is required.';
    }
    if (!description.trim()) {
      nextErrors.description = 'Task description is required.';
    }
    if (!dueDate) {
      nextErrors.dueDate = 'Due date is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    const created = addTask({
      header,
      description,
      priority,
      category,
      dueDate,
      status,
    });
    navigate(`/tasks/${created.id}`);
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Add Task</h1>
          <p className="page-subtitle">
            Log a new task. Raised Date and Time is captured automatically upon submission.
          </p>
        </div>
        <div className="header-actions">
          <Link to="/tasks" className="btn btn-secondary">
            <ArrowLeft size={15} />
            Back to Tasks
          </Link>
        </div>
      </div>

      <form className="card card-padded" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-field full-width">
            <label htmlFor="task-header" className="form-label">
              Task Header *
            </label>
            <input
              id="task-header"
              type="text"
              className="form-input"
              placeholder="e.g., Finalize Database Normalization Worksheet"
              value={header}
              onChange={(e) => setHeader(e.target.value)}
            />
            {errors.header && <span className="form-error">{errors.header}</span>}
          </div>

          <div className="form-field full-width">
            <label htmlFor="task-description" className="form-label">
              Task Description *
            </label>
            <textarea
              id="task-description"
              className="form-textarea"
              placeholder="Describe the deliverables, notes, or acceptance criteria for this task..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="task-priority" className="form-label">
              Priority
            </label>
            <select
              id="task-priority"
              className="form-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              {PRIORITIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="task-category" className="form-label">
              Category
            </label>
            <select
              id="task-category"
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="task-due-date" className="form-label">
              Due Date *
            </label>
            <input
              id="task-due-date"
              type="date"
              className="form-input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
            <span className="form-hint">
              <Calendar size={12} style={{ verticalAlign: '-2px', marginRight: '4px' }} />
              Preview: <strong>{formatDueDate(dueDate)}</strong>
            </span>
            {errors.dueDate && <span className="form-error">{errors.dueDate}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="task-status" className="form-label">
              Initial Status
            </label>
            <select
              id="task-status"
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field full-width">
            <span className="form-label">Raised Date and Time (Automatic)</span>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 12px',
                borderRadius: '8px',
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
                fontSize: '13px',
              }}
            >
              <Clock size={15} color="#4f46e5" />
              <span>
                Picked automatically on save: <strong>{formatDateTime(liveTimestamp)}</strong>
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            marginTop: '22px',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <Link to="/tasks" className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary">
            <PlusCircle size={15} />
            Create Task
          </button>
        </div>
      </form>
    </>
  );
}
