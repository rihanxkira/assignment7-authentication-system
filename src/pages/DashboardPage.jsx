import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  ListTodo,
  PlusCircle,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/Badges';
import { CATEGORIES, PRIORITIES, formatDueDate, isOverdue } from '../utils/dateUtils';

export default function DashboardPage() {
  const { tasks } = useTasks();

  const total = tasks.length;
  const raisedCount = tasks.filter((t) => t.status === 'Raised').length;
  const pendingCount = tasks.filter((t) => t.status === 'Pending').length;
  const closedCount = tasks.filter((t) => t.status === 'Closed').length;
  const highPriorityOpen = tasks.filter(
    (t) => t.priority === 'High' && t.status !== 'Closed'
  ).length;
  const completionRate = total === 0 ? 0 : Math.round((closedCount / total) * 100);

  const activeTasks = [...tasks]
    .filter((t) => t.status !== 'Closed')
    .sort((a, b) => (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31'))
    .slice(0, 5);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Track raised, pending, and closed tasks across academic, personal, and work categories.
          </p>
        </div>
        <div className="header-actions">
          <Link to="/tasks" className="btn btn-secondary">
            <ListTodo size={15} />
            Browse All Tasks
          </Link>
          <Link to="/tasks/new" className="btn btn-primary">
            <PlusCircle size={15} />
            Add Task
          </Link>
        </div>
      </div>

      <section className="stats-grid" aria-label="Task metrics">
        <Link to="/tasks" className="stat-card">
          <div className="stat-top">
            <span>Total Tasks</span>
            <span className="stat-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
              <ListTodo size={16} />
            </span>
          </div>
          <div className="stat-value">{total}</div>
          <div className="stat-caption">{highPriorityOpen} high-priority open</div>
        </Link>

        <Link to="/tasks?status=Raised" className="stat-card">
          <div className="stat-top">
            <span>Raised</span>
            <span className="stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
              <AlertCircle size={16} />
            </span>
          </div>
          <div className="stat-value">{raisedCount}</div>
          <div className="stat-caption">Newly logged tasks</div>
        </Link>

        <Link to="/tasks?status=Pending" className="stat-card">
          <div className="stat-top">
            <span>Pending</span>
            <span className="stat-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
              <Clock size={16} />
            </span>
          </div>
          <div className="stat-value">{pendingCount}</div>
          <div className="stat-caption">Currently in progress</div>
        </Link>

        <Link to="/completed" className="stat-card">
          <div className="stat-top">
            <span>Closed / Completed</span>
            <span className="stat-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
              <CheckCircle2 size={16} />
            </span>
          </div>
          <div className="stat-value">{closedCount}</div>
          <div className="stat-caption">{completionRate}% completion rate</div>
        </Link>
      </section>

      <div className="dashboard-grid">
        <section className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '17px', fontWeight: 700 }}>Upcoming Active Tasks</h2>
              <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                Sorted by nearest due date. Click any task to open its dynamic details route.
              </p>
            </div>
            <Link to="/tasks" className="btn btn-ghost btn-sm">
              View all
              <ArrowRight size={14} />
            </Link>
          </div>

          {activeTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: '28px 16px' }}>
              <CheckCircle2 size={28} color="#059669" />
              <strong>All caught up!</strong>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                No open tasks remaining. Add a new task or review completed ones.
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {activeTasks.map((task) => {
                const overdue = isOverdue(task.dueDate, task.status);
                return (
                  <Link
                    key={task.id}
                    to={`/tasks/${task.id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-canvas)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: '1 1 220px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span className="task-id-chip">{task.id}</span>
                        <span style={{ fontWeight: 600, fontSize: '14px' }}>{task.header}</span>
                      </div>
                      <div
                        className={`task-date-item ${overdue ? 'task-date-overdue' : ''}`}
                        style={{ fontSize: '12px', color: overdue ? 'var(--danger)' : 'var(--text-muted)' }}
                      >
                        <Calendar size={12} />
                        Due {formatDueDate(task.dueDate)}
                        {overdue ? ' • Overdue' : ''}
                      </div>
                    </div>

                    <div className="task-badges">
                      <PriorityBadge priority={task.priority} />
                      <CategoryBadge category={task.category} />
                      <StatusBadge status={task.status} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <section className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 700 }}>Completion Progress</h2>
              <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{completionRate}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${completionRate}%` }} />
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
              {closedCount} of {total} total tasks marked as Closed.
            </p>
          </section>

          <section className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 700 }}>Quick URL Filters</h2>
            <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
              Jump straight to filtered views powered by URL query parameters.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {CATEGORIES.map((category) => {
                const count = tasks.filter((t) => t.category === category).length;
                return (
                  <Link
                    key={category}
                    to={`/tasks?category=${encodeURIComponent(category)}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <CategoryBadge category={category} />
                    <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {count} tasks
                    </span>
                  </Link>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '4px' }}>
              {PRIORITIES.map((priority) => (
                <Link
                  key={priority}
                  to={`/tasks?priority=${encodeURIComponent(priority)}`}
                  className="btn btn-secondary btn-sm"
                >
                  <Flame size={13} />
                  {priority}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
