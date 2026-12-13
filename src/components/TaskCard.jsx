import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { CategoryBadge, PriorityBadge, StatusBadge } from './Badges';
import { formatDateTime, formatDueDate, isOverdue } from '../utils/dateUtils';

export default function TaskCard({ task, onComplete, onReopen, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const overdue = isOverdue(task.dueDate, task.status);
  const isClosed = task.status === 'Closed';

  return (
    <article className="task-card">
      <div className="task-card-top">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
          <div className="task-title-row">
            <span className="task-id-chip">{task.id}</span>
            <Link
              to={`/tasks/${task.id}`}
              className={`task-header-link ${isClosed ? 'is-closed' : ''}`}
            >
              {task.header}
            </Link>
          </div>
          <p className="task-desc">{task.description}</p>
        </div>

        <div className="task-badges">
          <PriorityBadge priority={task.priority} />
          <CategoryBadge category={task.category} />
          <StatusBadge status={task.status} />
        </div>
      </div>

      <div className="task-card-bottom">
        <div className="task-dates">
          <span className="task-date-item" title="Raised Date and Time">
            <Clock size={13} />
            Raised: {formatDateTime(task.raisedAt)}
          </span>
          <span
            className={`task-date-item ${overdue ? 'task-date-overdue' : ''}`}
            title="Due Date"
          >
            <Calendar size={13} />
            Due: {formatDueDate(task.dueDate)}
            {overdue ? ' (Overdue)' : ''}
          </span>
        </div>

        <div className="task-actions">
          {!isClosed && onComplete && (
            <button
              type="button"
              className="btn btn-success-soft btn-sm"
              onClick={() => onComplete(task.id)}
            >
              <CheckCircle2 size={14} />
              Complete
            </button>
          )}

          {isClosed && onReopen && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onReopen(task.id)}
            >
              <RotateCcw size={14} />
              Reopen
            </button>
          )}

          <Link to={`/tasks/${task.id}`} className="btn btn-secondary btn-sm">
            Details
            <ArrowRight size={14} />
          </Link>

          {onDelete && !confirmDelete && (
            <button
              type="button"
              className="btn btn-danger-soft btn-sm"
              onClick={() => setConfirmDelete(true)}
              aria-label={`Delete ${task.header}`}
            >
              <Trash2 size={14} />
              Delete
            </button>
          )}

          {onDelete && confirmDelete && (
            <div style={{ display: 'inline-flex', gap: '6px' }}>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onDelete(task.id)}
              >
                Confirm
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
    </article>
  );
}
