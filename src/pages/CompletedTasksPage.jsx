import { Link, useSearchParams } from 'react-router-dom';
import { CheckSquare, ListTodo, Search } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import TaskCard from '../components/TaskCard';
import { CATEGORIES, PRIORITIES } from '../utils/dateUtils';

export default function CompletedTasksPage() {
  const { tasks, reopenTask, deleteTask } = useTasks();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') || '';
  const priorityFilter = searchParams.get('priority') || 'All';
  const categoryFilter = searchParams.get('category') || 'All';

  const completedTasks = tasks.filter((task) => task.status === 'Closed');
  const filtered = completedTasks.filter((task) => {
    if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false;
    if (categoryFilter !== 'All' && task.category !== categoryFilter) return false;
    if (query.trim()) {
      const needle = query.trim().toLowerCase();
      const haystack = `${task.id} ${task.header} ${task.description}`.toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Completed Tasks</h1>
          <p className="page-subtitle">
            All tasks with status <strong>Closed</strong>. Reopen any item to move it back to Pending.
          </p>
        </div>
        <div className="header-actions">
          <Link to="/tasks" className="btn btn-secondary">
            <ListTodo size={15} />
            Active Tasks
          </Link>
        </div>
      </div>

      <section
        className="filter-bar"
        style={{ gridTemplateColumns: '1.5fr repeat(2, minmax(140px, 1fr)) auto' }}
        aria-label="Filter completed tasks"
      >
        <div className="input-wrap">
          <Search size={15} className="input-icon" />
          <input
            type="search"
            className="form-input"
            placeholder="Search completed tasks..."
            value={query}
            onChange={(e) => updateParam('q', e.target.value)}
            aria-label="Search completed tasks"
          />
        </div>

        <select
          className="form-select"
          value={priorityFilter}
          onChange={(e) => updateParam('priority', e.target.value)}
          aria-label="Filter completed tasks by priority"
        >
          <option value="All">All Priorities</option>
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority} Priority
            </option>
          ))}
        </select>

        <select
          className="form-select"
          value={categoryFilter}
          onChange={(e) => updateParam('category', e.target.value)}
          aria-label="Filter completed tasks by category"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setSearchParams({}, { replace: true })}
          disabled={!query && priorityFilter === 'All' && categoryFilter === 'All'}
        >
          Reset
        </button>
      </section>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <CheckSquare size={22} />
          </div>
          <h3 style={{ fontSize: '16px', fontWeight: 700 }}>No completed tasks yet</h3>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', maxWidth: '420px' }}>
            Mark any task as Closed from the Tasks list or Task Details page to see it here.
          </p>
          <Link to="/tasks" className="btn btn-primary">
            Go to Tasks
          </Link>
        </div>
      ) : (
        <div className="task-list">
          {filtered.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onReopen={(id) => reopenTask(id, 'Pending')}
              onDelete={deleteTask}
            />
          ))}
        </div>
      )}
    </>
  );
}
